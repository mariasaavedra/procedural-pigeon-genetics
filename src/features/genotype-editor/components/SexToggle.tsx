import type { Sex } from '../../../types/genetics';

const OPTIONS: readonly { value: Sex; label: string; title: string }[] = [
  { value: 'ZZ', label: '♂ ZZ', title: 'Male · ZZ' },
  { value: 'ZW', label: '♀ ZW', title: 'Female · ZW' },
];

interface SexToggleProps {
  value: Sex;
  onChange: (sex: Sex) => void;
}

/** Two-button segmented control for the bird's sex. */
export function SexToggle({ value, onChange }: SexToggleProps) {
  return (
    <div className="segmented" role="group" aria-label="Sex">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          aria-label={option.title}
          title={option.title}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
