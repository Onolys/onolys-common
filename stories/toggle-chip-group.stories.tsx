import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToggleChipGroup } from "../src/index";

const meta = { title: "Onolys/ToggleChipGroup", parameters: { ownLandmarks: false } } satisfies Meta;
export default meta;
type Story = StoryObj;

function Picker() {
  const [value, setValue] = useState(["a"]);
  return <ToggleChipGroup label="Combinations" value={value} onValueChange={setValue} items={[
    { value: "a", children: <strong>Model A</strong> },
    { value: "b", children: "Model B" },
    { value: "c", children: "Model C (failed)", disabled: true },
  ]} />;
}
export const Selection: Story = { render: () => <Picker /> };
