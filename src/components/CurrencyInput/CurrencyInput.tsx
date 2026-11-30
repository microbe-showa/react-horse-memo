import type { ChangeEvent } from "react";
import { useState } from "react";

type Props = {
  value: number | "";
  onChange: (value: number | "") => void;
  placeholder?: string;
  disabled?: boolean;
};

export function CurrencyInput({
  value,
  onChange,
  placeholder,
  disabled,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const displayValue =
    value === ""
      ? ""
      : isEditing
        ? String(value)
        : Number(value).toLocaleString("ja-JP");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/, /g, "");
    if (!/^\d*$/.test(raw)) {
      return;
    }
    onChange(raw === "" ? "" : Number(raw));
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={displayValue}
      onFocus={() => setIsEditing(true)}
      onChange={handleChange}
      onBlur={() => setIsEditing(false)}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
}
