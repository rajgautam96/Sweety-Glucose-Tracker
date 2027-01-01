import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { slots, format } from "../utils/dates";

export default function Report({ rows }) {
  const days = new Map();
  for (const { date, value, slot } of rows) {
    if (!days.has(date)) days.set(date, { date });
    days.get(date)[slot] = value;
  }
  const colors = ["#097568", "#d07019", "#5654c5", "#bf3866"];
  return (
    <section className="card">
      <h2>Glucose readings by day · mg/dL</h2>
      <ResponsiveContainer width="100%" height={270}>
        <LineChart data={[...days.values()]} margin={{ top: 20, right: 16 }}>
          <CartesianGrid stroke="#e4eeee" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(date) => date.slice(-2)}
            minTickGap={10}
          />
          <YAxis width={40} />
          <Tooltip labelFormatter={format} />
          <Legend />
          {Object.entries(slots).map(([slot, label], i) => (
            <Line
              key={slot}
              dataKey={slot}
              name={label}
              stroke={colors[i]}
              strokeWidth={2}
              dot={{ r: 2 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </section>
  );
}
