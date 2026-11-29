import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { DataTable, Disclosure, Table, ToggleChipGroup, type Column } from "../../index";

beforeAll(() => { execFileSync(process.execPath, ["scripts/copy-styles.mjs"]); });

const rows = [{ id: "b", name: "Beta", score: 20 }, { id: "a", name: "Alpha", score: 3 }, { id: "n", name: "Missing", score: null }];
const columns: Column<typeof rows[number]>[] = [
  { key: "name", header: "Item", value: r => r.name },
  ...["A", "B", "C", "D"].map((header, i) => ({ key: header, header, value: (r: typeof rows[number]) => r.score, ...(i ? { priority: "low" as const } : {}) })),
  { key: "notes", header: "Notes", value: () => "Reason", priority: "low", sortable: false },
];
const table = () => render(<DataTable rows={rows} columns={columns} rowKey={r => r.id} searchThreshold={0} ariaLabel="Ratings" />);
const names = () => within(screen.getByRole("table")).getAllByRole("row").slice(1).map(row => within(row).getAllByRole("cell")[0].textContent);

describe("ToggleChipGroup", () => {
  it("labels its group, exposes toggle state, slots children and disables individual chips", () => {
    const change = vi.fn();
    function Picker() {
      const [selected, setSelected] = useState(["a"]);
      return <ToggleChipGroup label="Combinations" value={selected} onValueChange={next => { setSelected(next); change(next); }} items={[
        { value: "a", children: <span>Combo A</span> },
        { value: "b", children: "Combo B" },
        { value: "c", children: "Failed combo", disabled: true },
      ]} />;
    }
    render(<Picker />);
    const group = screen.getByRole("group", { name: "Combinations" });
    const a = within(group).getByRole("button", { name: "Combo A" });
    expect(a).toHaveAttribute("aria-pressed", "true");
    const b = within(group).getByRole("button", { name: "Combo B" });
    expect(b).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(b);
    expect(b).toHaveAttribute("aria-pressed", "true");
    expect(change).toHaveBeenLastCalledWith(["a", "b"]);
    fireEvent.click(a);
    expect(a).toHaveAttribute("aria-pressed", "false");
    expect(change).toHaveBeenLastCalledWith(["b"]);
    const disabled = within(group).getByRole("button", { name: "Failed combo" });
    expect(disabled).toBeDisabled();
    fireEvent.click(disabled);
    expect(change).toHaveBeenCalledTimes(2);
  });
});

it("Disclosure supports initially expanded content", () => {
  render(<Disclosure label="Show legend" defaultOpen><p>Legend</p></Disclosure>);
  expect(screen.getByRole("button", { name: "Show legend" })).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Legend")).toBeInTheDocument();
});

it("Disclosure mounts content only when expanded and connects its button", () => {
  render(<Disclosure label="Show data"><p>Details</p></Disclosure>);
  const button = screen.getByRole("button", { name: "Show data" });
  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Details")).not.toBeInTheDocument();
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(document.getElementById(button.getAttribute("aria-controls")!)).toHaveTextContent("Details");
  fireEvent.click(button);
  expect(screen.queryByText("Details")).not.toBeInTheDocument();
});

it("DataTable sorts numerically in both directions, keeps missing last, resets and searches", () => {
  table();
  const header = screen.getByRole("columnheader", { name: "A" });
  fireEvent.click(header);
  expect(header).toHaveAttribute("aria-sort", "ascending");
  expect(names()).toEqual(["Alpha", "Beta", "Missing"]);
  fireEvent.keyDown(header, { key: "Enter" });
  expect(header).toHaveAttribute("aria-sort", "descending");
  expect(names()).toEqual(["Beta", "Alpha", "Missing"]);
  fireEvent.keyDown(header, { key: " " });
  expect(header).toHaveAttribute("aria-sort", "none");
  expect(names()).toEqual(["Beta", "Alpha", "Missing"]);
  expect(screen.getAllByText("20")[0]).toHaveAttribute("data-slot", "badge");
  fireEvent.change(screen.getByRole("searchbox", { name: "Search" }), { target: { value: "ALPHA" } });
  expect(names()).toEqual(["Alpha"]);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "absent" } });
  expect(screen.getByText("No matching rows.")).toBeInTheDocument();
});

it("DataTable supports custom renderers and filters without changing raw search values", () => {
  render(<DataTable rows={rows} columns={[{ key: "name", header: "Name", value: r => r.name, render: r => <strong>{r.name} rendered</strong> }]} rowKey={r => r.id} searchThreshold={0}
    filters={({ setFilter }) => <button onClick={() => setFilter(r => r.id === "a")}>Only Alpha</button>} />);
  fireEvent.click(screen.getByRole("button", { name: "Only Alpha" }));
  expect(screen.queryByText("Beta rendered")).not.toBeInTheDocument();
  expect(screen.getByText("Alpha rendered").closest("td")).toHaveAttribute("title", "Alpha");
});

it("four combo columns mark only the extra combos and notes as low priority and label every cell", () => {
  table();
  for (const label of ["Item", "A"]) expect(screen.getByRole("columnheader", { name: label })).not.toHaveClass("ui-col-low");
  for (const label of ["B", "C", "D", "Notes"]) {
    expect(screen.getByRole("columnheader", { name: label })).toHaveClass("ui-col-low");
    for (const cell of document.querySelectorAll(`td[data-label="${label}"]`)) expect(cell).toHaveClass("ui-col-low");
  }
  expect(document.querySelectorAll("td[data-label]")).toHaveLength(rows.length * columns.length);
});

it("ships priority hiding at 1000px and cards showing all columns at 760px", () => {
  const css = readFileSync("dist/base.css", "utf8");
  expect(css).toMatch(/@media\s*\(max-width:\s*1000px\)\s*\{\s*\.ui-table \.ui-col-low\s*\{\s*display:\s*none/);
  const cards = css.slice(css.indexOf("@media (max-width: 760px)"));
  expect(cards).toContain(".ui-table td.ui-col-low { display: grid; }");
  expect(cards).toMatch(/\.ui-table, \.ui-table tbody, \.ui-table tr, \.ui-table td\s*\{\s*display:\s*block/);
  expect(cards).toContain("content: attr(data-label)");
});

it("DataTable renders common Table with no scroll container and contains no overflow escape hatch", () => {
  const { container } = table();
  expect(screen.getByRole("table", { name: "Ratings" })).toHaveAttribute("data-slot", "table");
  expect(container.querySelector('[data-slot="table-container"]')).toBeNull();
  expect(container.innerHTML).not.toMatch(/overflow-x|overflow(?:\s*:\s*|\s*[-=]\s*)(?:auto|scroll)/);
  const source = readFileSync("src/components/onolys/data-table.tsx", "utf8");
  expect(source).not.toMatch(/overflow-x|overflow\s*:\s*(?:auto|scroll)/);
  const css = readFileSync("dist/base.css", "utf8");
  const tableRules = css.slice(css.indexOf("/* DataTable:"));
  expect(tableRules).not.toMatch(/overflow-x|overflow\s*:\s*(?:auto|scroll)/);
});

it("Table retains its default scroll container for existing callers", () => {
  const { container } = render(<Table><tbody><tr><td>Cell</td></tr></tbody></Table>);
  expect(container.querySelector('[data-slot="table-container"]')).toHaveClass("overflow-x-auto");
});
