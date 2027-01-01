import { lazy, Suspense } from "react";
import { useState } from "react";
import { api } from "../api";
import { DateField, Load } from "../components/Common";
import { useData } from "../hooks/useData";
import { format, slots, today } from "../utils/dates";

const Report = lazy(() => import("../components/Report"));
function Editor({ reading, busy, cancel, save }) {
  const [message, warn] = useState("");
  return (
    <form
      noValidate
      className="card flex flex-wrap items-end gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const { date, slot, value } = Object.fromEntries(
          new FormData(event.currentTarget),
        );
        if (!date || date < "1000-01-01")
          return warn("Please select a valid date.");
        if (date > today()) return warn("Date cannot be in the future.");
        if (!value) return warn("Please enter a glucose value.");
        if (
          !Number.isInteger(Number(value)) ||
          Number(value) < 40 ||
          Number(value) > 600
        )
          return warn("Enter a whole number between 40 and 600 mg/dL.");
        warn("");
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
      {message && (
        <p className="w-full" role="alert">
          {message}
        </p>
      )}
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
  const state = useData(
    history
      ? "/readings?page=" + number + (date ? "&date=" + date : "")
      : "/reports/" + (reports ? period : "daily") + "?date=" + date,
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
              <option value="daily">Daily</option>
              <option value="mtd">Month to date</option>
              <option value="monthly">Monthly (previous month)</option>
            </select>
          )}
          <DateField
            optional={history}
            value={date}
            onChange={(value) => {
              setDate(value);
              setNumber(1);
            }}
          />
          {history && date && (
            <button onClick={() => setDate("")}>All dates</button>
          )}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      <Load state={state}>
        {(data) => (
          <>
            {!history && (
              <>
                <p>
                  {format(data.start)}
                  {data.start !== data.end && " – " + format(data.end)} · mg/dL
                </p>
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {["count", "average", "lowest", "highest"].map((key) => (
                    <div className="card capitalize" key={key}>
                      {key === "count" ? "Readings" : key}
                      <strong className="block text-3xl mt-2">
                        {key === "average" && data.average != null
                          ? data.average.toFixed(1)
                          : (data[key] ?? "—")}
                      </strong>
                    </div>
                  ))}
                </section>
                {reports && period !== "daily" && data.rows.length > 0 && (
                  <Suspense fallback={<p>Loading chart…</p>}>
                    <Report rows={data.rows} />
                  </Suspense>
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
    </>
  );
}
