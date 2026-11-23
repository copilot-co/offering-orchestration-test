import type { Phone } from "../types";

interface StorageSelectorProps {
  name: string;
  options: Phone[];
  value: string;
  onChange: (sku: string) => void;
}

// Native radio inputs in a fieldset: one tab stop, and arrow keys move the selection.
export function StorageSelector({ name, options, value, onChange }: StorageSelectorProps) {
  return (
    <fieldset className="storage">
      <legend>Storage</legend>
      {options.map((option) => (
        <label key={option.sku} className="storage-option">
          <input
            type="radio"
            name={name}
            value={option.sku}
            checked={option.sku === value}
            disabled={option.inStock === 0}
            onChange={() => onChange(option.sku)}
          />
          {option.storageGb} GB
        </label>
      ))}
    </fieldset>
  );
}
