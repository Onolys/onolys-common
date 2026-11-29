import type { Meta, StoryObj } from "@storybook/react-vite";
import { Disclosure } from "../src/index";

const meta = { title: "Onolys/Disclosure", parameters: { ownLandmarks: false } } satisfies Meta;
export default meta;
type Story = StoryObj;
export const Closed: Story = { render: () => <Disclosure label="Show data"><p>Additional details appear here.</p></Disclosure> };
export const Open: Story = { render: () => <Disclosure label="Show data" defaultOpen><p>Additional details appear here.</p></Disclosure> };
