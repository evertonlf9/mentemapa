import type { ChangeEvent } from "react";

type DemoFailureToggleProps = {
  checked: boolean;
  disabled: boolean;
  label: string;
  onChange: (checked: boolean) => void;
};

export function DemoFailureToggle({
  checked,
  disabled,
  label,
  onChange,
}: DemoFailureToggleProps) {
  if (!import.meta.env.DEV) return null;

  return (
    <label className="demo-failure">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          onChange(event.target.checked)
        }
      />
      {label}
    </label>
  );
}
