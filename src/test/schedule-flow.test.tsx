import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { component: () => ReactNode }) => ({ options, useSearch: () => ({ service: "deep", frequency: "weekly", bedrooms: 3, bathrooms: 2, extras: ["oven", "fridge"] }) }),
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));
import { Route } from "@/routes/schedule";

afterEach(cleanup);
function openSchedule() {
  const Component = Route.options.component;
  if (!Component) throw new Error("Missing scheduling component");
  render(<Component />);
}
function fillDetails() {
  for (const [label, value] of [["Name", "Demo Guest"], ["Phone", "(403) 555-0142"], ["Address", "123 Example Street"], ["Postal code", "T2P 1J9"]]) {
    if (label && value) fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } });
  }
}
describe("temporary scheduling details", () => {
  it("carries the quote selections and total", () => {
    openSchedule();
    expect(screen.getByRole("radio", { name: "Deep clean" })).toBeChecked();
    expect(screen.getByTestId("quote-total")).toHaveTextContent("$388.12");
  });
  it("clears all details on reset", () => {
    openSchedule();
    fillDetails();
    fireEvent.click(screen.getByRole("button", { name: "Reset demo" }));
    for (const label of ["Name", "Phone", "Address", "Postal code"]) expect(screen.getByLabelText(label, { exact: true })).toHaveValue("");
  });
  it("confirms only in-browser and clears details after confirmation", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const localSpy = vi.spyOn(Storage.prototype, "setItem");
    openSchedule();
    fillDetails();
    const day = document.querySelector<HTMLInputElement>('input[name="date"]');
    if (!day) throw new Error("No demo date available");
    fireEvent.click(day);
    fireEvent.click(screen.getByRole("radio", { name: "10:30 AM" }));
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Confirm demo visit" }));
    expect(screen.getByTestId("confirmation-total")).toHaveTextContent("$388.12 CAD");
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(localSpy).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Start another demo" }));
    for (const label of ["Name", "Phone", "Address", "Postal code"]) expect(screen.getByLabelText(label, { exact: true })).toHaveValue("");
    fetchSpy.mockRestore();
    localSpy.mockRestore();
  });
});