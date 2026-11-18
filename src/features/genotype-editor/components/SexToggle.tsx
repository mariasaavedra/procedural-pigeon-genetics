import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Sex } from '../../../types/genetics';

const OPTIONS: readonly { value: Sex; label: string; title: string }[] = [
  { value: 'ZZ', label: '♂ ZZ', title: 'Male · ZZ' },
  { value: 'ZW', label: '♀ ZW', title: 'Female · ZW' },
];

interface SexToggleProps {
  value: Sex;
  onChange: (sex: Sex) => void;
}

/** Two-segment control for the bird's sex. */
export function SexToggle({ value, onChange }: SexToggleProps) {
  return (
    <ToggleGroup
      type="single"
      aria-label="Sex"
      value={value}
      // Radix sends "" when the active item is clicked again; keep the current sex.
      onValueChange={(next) => next && onChange(next as Sex)}
    >
      {OPTIONS.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          size="xs"
          className="px-2.5"
          aria-label={option.title}
          title={option.title}
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
