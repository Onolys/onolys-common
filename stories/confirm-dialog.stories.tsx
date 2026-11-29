import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import * as UI from "../src/index";

const meta = { title: "Onolys/ConfirmDialog", parameters: { ownLandmarks: false } } satisfies Meta;
export default meta;
type Story = StoryObj;

function Demo({ busy = false }: { busy?: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <UI.Button type="button" onClick={() => setOpen(true)}>Open dialog</UI.Button>
      <UI.ConfirmDialog
        open={open}
        busy={busy}
        title="Cancel this session?"
        description="Processing stops."
        confirmLabel="Cancel session"
        cancelLabel="Keep processing"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

export const Idle: Story = { render: () => <Demo /> };

export const Busy: Story = { render: () => <Demo busy /> };
