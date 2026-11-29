import type { Meta, StoryObj } from "@storybook/react-vite";
import { DataTable, type Column } from "../src/index";

const meta = { title: "Onolys/DataTable", parameters: { ownLandmarks: false } } satisfies Meta;
export default meta;
type Story = StoryObj;
const rows = [{ item: "Giving information", a: 3, b: 4, c: 3, d: 2 }, { item: "Question", a: 5, b: 6, c: 4, d: 5 }];
const columns: Column<typeof rows[number]>[] = [
  { key: "item", header: "Item", value: r => r.item },
  { key: "a", header: "Model A", value: r => r.a },
  { key: "b", header: "Model B", value: r => r.b, priority: "low" },
  { key: "c", header: "Model C", value: r => r.c, priority: "low" },
  { key: "d", header: "Model D", value: r => r.d, priority: "low" },
];
export const FourColumns: Story = { render: () => <DataTable rows={rows} columns={columns} rowKey={r => r.item} ariaLabel="Ratings" searchThreshold={0} /> };
