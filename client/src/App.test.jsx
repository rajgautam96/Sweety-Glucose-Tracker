import { test, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import { api } from "./api";
import { today } from "./utils/dates";

test("sign in, log a reading, check history and reports, then sign out", async () => {
  const date = today();
  const rows = [];
  const post = vi
    .spyOn(api, "post")
    .mockResolvedValueOnce({ token: "test", user: { name: "Sam" } })
    .mockImplementation(async (_, body) => rows.push({ ...body, id: 1 }));
  const get = vi.spyOn(api, "get").mockImplementation(async () => ({
    start: date,
    end: date,
    count: rows.length,
    rows: [...rows],
  }));
  try {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    const change = (label, value) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    const click = async (label) =>
      fireEvent.click(await screen.findByText(label));
    change("Email address", "sam@example.org");
    change("Password", "example123");
    await click("Sign in");
    await click("+ Add reading");
    await click("Save reading");
    expect(screen.getByRole("alert").textContent).toMatch(
      /enter a glucose value/i,
    );
    for (const value of ["39", "600.1", "99.5"]) {
      change("Glucose (mg/dL)", value);
      await click("Save reading");
      expect(screen.getByRole("alert").textContent).toMatch(/whole number/);
    }
    expect(post).toHaveBeenCalledTimes(1);
    change("Glucose (mg/dL)", "105");
    await click("Save reading");
    await screen.findByRole("cell", { name: "105" });
    expect(post).toHaveBeenLastCalledWith("/readings", {
      date,
      value: 105,
      slot: "MORNING_FASTING",
    });
    await click("Glucose readings");
    await screen.findByRole("cell", { name: "105" });
    expect(get).toHaveBeenLastCalledWith("/readings?page=1");
    await click("Reports");
    await screen.findByRole("cell", { name: "105" });
    expect(get).toHaveBeenLastCalledWith("/reports/mtd?date=" + date);
    fireEvent.click(screen.getByLabelText("Log out"));
    await screen.findByText("Sign in");
    expect(api.defaults.headers.common.Authorization).toBeUndefined();
  } finally {
    cleanup();
    vi.restoreAllMocks();
  }
});
