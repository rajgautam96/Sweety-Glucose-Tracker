import { Activity } from "lucide-react";
import { today } from "../utils/dates";
export function Logo() {
  return (
    <strong className="logo">
      <Activity />
      Sweety
    </strong>
  );
}
export function Load({ state, children }) {
  if (state.error)
    return (
      <div role="alert">
        {state.error} <button onClick={state.retry}>Retry</button>
      </div>
    );
  return state.data ? children(state.data) : <p role="status">Loading…</p>;
}
export function DateField({ value, onChange, optional = false }) {
  return (
    <input
      type="date"
      aria-label="Reading date"
      min="1000-01-01"
      max={today()}
      value={value}
      onChange={(e) => {
        if (e.target.validity.valid && (optional || e.target.value))
          onChange(e.target.value);
      }}
    />
  );
}
