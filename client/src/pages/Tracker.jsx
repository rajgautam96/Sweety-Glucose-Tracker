import Report from "../components/Report";
import { useState } from "react";
import { api } from "../api";
import { DateField, Load } from "../components/Common";
import { useData } from "../hooks/useData";
import { format, slots, today } from "../utils/dates";

function Editor({ reading, busy, cancel, save }) {
  return (
    <form
      className="card flex flex-wrap items-end gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const { date, slot, value } = Object.fromEntries(
          new FormData(event.currentTarget),
        );
        save({ date, slot, value: Number(value) });
      }}
    >
      <label>
        Date
        <input
          name="date"
          type="date"
          required
          min="1000-01-01"
          max={today()}
          defaultValue={reading.date}
        />
      </label>
      <label>
        Time slot
        <select name="slot" defaultValue={reading.slot}>
          {Object.entries(slots).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Glucose (mg/dL)
        <input
          type="number"
          required
          name="value"
          min="40"
          max="600"
          defaultValue={reading.value}
        />
      </label>
      <button className="primary" disabled={busy}>
        {reading.id ? "Save changes" : "Save reading"}
      </button>
      <button type="button" disabled={busy} onClick={cancel}>
        Cancel
      </button>
    </form>
  );
}

export default function Tracker({ page }) {
  const history = page === "readings",
    reports = page === "reports";
  const [date, setDate] = useState(history ? "" : today),
    [period, setPeriod] = useState("mtd"),
    [number, setNumber] = useState(1);
  const [editing, edit] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [start, setStart] = useState(() => today().slice(0, 8) + "01");
  const custom = reports && period === "range";
  const invalid =
    custom &&
    (!start ||
      start > date ||
      Date.parse(date) - Date.parse(start) > 365 * 86400000);
  const state = useData(
    invalid
      ? null
      : history
        ? "/readings?page=" + number + (date ? "&date=" + date : "")
        : "/reports/" +
          (reports ? period : "daily") +
          "?date=" +
          date +
          (custom ? "&start=" + start : ""),
  );
  async function change(body, removeId) {
    setBusy(true);
    setError("");
    try {
      if (removeId) {
        await api.delete("/readings/" + removeId);
        if (history && state.data.rows.length === 1 && number > 1)
          setNumber(number - 1);
      } else {
        if (editing.id) await api.put("/readings/" + editing.id, body);
        else await api.post("/readings", body);
        setDate(history && !date ? "" : body.date);
        setNumber(1);
      }
      edit(null);
      state.retry();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <h1>
          {history ? "Glucose readings" : reports ? "Reports" : "Dashboard"}
        </h1>
        {!reports && !editing && (
          <button
            disabled={busy}
            className="primary"
            onClick={() => {
              setError("");
              edit({ date: date || today() });
            }}
          >
            + Add reading
          </button>
        )}
      </header>
      {editing ? (
        <Editor
          reading={editing}
          busy={busy}
          cancel={() => {
            edit(null);
            setError("");
          }}
          save={change}
        />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {reports && (
            <select
              aria-label="Report period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="range">Custom range</option>
              <option value="daily">Daily</option>
              <option value="mtd">Month to date</option>
              <option value="monthly">Previous month</option>
            </select>
          )}
          {custom && (
            <label>
              From
              <input
                type="date"
                min="1000-01-01"
                max={date}
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
          )}
          <label>
            {custom
              ? "Through"
              : history
                ? "Filter by date"
                : reports
                  ? "Reference date"
                  : "Viewing"}
            <DateField
              optional={history}
              value={date}
              onChange={(value) => {
                setDate(value);
                setNumber(1);
              }}
            />
          </label>
          {history && date && (
            <button onClick={() => setDate("")}>All dates</button>
          )}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {invalid ? (
        <p role="alert">
          Choose a start date on or before the end date, up to 366 days
          inclusive.
        </p>
      ) : (
        <Load state={state}>
          {(data) => (
            <>
              {!history && (
                <>
                  <p>
                    {format(data.start)}
                    {data.start !== data.end && " – " + format(data.end)} ·
                    mg/dL
                  </p>
                  <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {["count", "average", "lowest", "highest"].map((key) => (
                      <div className="card capitalize" key={key}>
                        {key === "count" ? "Readings" : key}
                        <strong className="block text-3xl mt-2">
                          {data[key] ?? "—"}
                        </strong>
                      </div>
                    ))}
                  </section>
                  {data.rows.length > 0 && (
                    <Report data={data} detailed={reports} />
                  )}
                </>
              )}
              <section className="card overflow-auto">
                {data.rows.length ? (
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Time slot</th>
                        <th>mg/dL</th>
                        {!reports && <th>Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {data.rows.map((row) => (
                        <tr key={row.id}>
                          <td>{format(row.date)}</td>
                          <td>{slots[row.slot]}</td>
                          <td>
                            <strong>{row.value}</strong>
                          </td>
                          {!reports && (
                            <td>
                              <button
                                disabled={busy || !!editing}
                                onClick={() => {
                                  setError("");
                                  edit(row);
                                  window.scrollTo(0, 0);
                                }}
                              >
                                Edit
                              </button>
                              <button
                                className="danger"
                                disabled={busy || !!editing}
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      "Delete " +
                                        row.value +
                                        " mg/dL for " +
                                        format(row.date) +
                                        " (" +
                                        slots[row.slot] +
                                        ")?",
                                    )
                                  )
                                    change(null, row.id);
                                }}
                              >
                                Delete
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>No readings recorded for this selection.</p>
                )}
              </section>
              {history && data.pages > 1 && (
                <footer>
                  <button
                    disabled={busy || !!editing || number === 1}
                    onClick={() => setNumber(number - 1)}
                  >
                    Previous
                  </button>
                  Page {number} of {data.pages}
                  <button
                    disabled={busy || !!editing || number >= data.pages}
                    onClick={() => setNumber(number + 1)}
                  >
                    Next
                  </button>
                </footer>
              )}
            </>
          )}
        </Load>
      )}
    </>
  );
}
