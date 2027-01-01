import { slots, format } from "../utils/dates";

export function csv(rows) {
  return [
    "Date,Time slot,Glucose (mg/dL)",
    ...rows.map((r) => [r.date, slots[r.slot], r.value].join(",")),
  ].join("\r\n");
}
function download({ rows, start, end }) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "sweety-" + start + "-" + end + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function average(rows) {
  return (
    Math.round(
      (rows.reduce((sum, row) => sum + row.value, 0) * 10) / rows.length,
    ) / 10
  );
}

export default function Report({ data, detailed }) {
  const { rows } = data;
  const groups = Object.entries(slots)
    .map(([key, label]) => ({
      label,
      items: rows.filter((row) => row.slot === key),
    }))
    .filter((group) => group.items.length);
  const daily = data.start === data.end;
  const points = daily
    ? rows.map((row) => ({ label: slots[row.slot], value: row.value }))
    : Object.entries(Object.groupBy(rows, (row) => row.date)).map(
        ([date, items]) => ({ label: format(date), value: average(items) }),
      );
  const peak = Math.max(...points.map((p) => p.value));
  return (
    <section className="card trend">
      <header>
        <h2>{daily ? "Readings by time slot" : "Daily averages"} · mg/dL</h2>
        {detailed && (
          <div className="tools">
            <button onClick={() => download(data)}>Download CSV</button>
            <button onClick={() => window.print()}>Print report</button>
          </div>
        )}
      </header>
      {!daily && <p>Only days with recorded readings are shown.</p>}
      <div className="bars">
        {points.map(({ label, value }) => (
          <div key={label} className="bar">
            <span>{label}</span>
            <div>
              <i style={{ width: (value / peak) * 100 + "%" }} />
            </div>
            <b>{value}</b>
          </div>
        ))}
      </div>
      {detailed && !daily && (
        <>
          <h2>Average by time slot</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {groups.map(({ label, items }) => (
              <div className="slot" key={label}>
                {label}
                <strong className="block">{average(items)} mg/dL</strong>
                {items.length} recorded
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
