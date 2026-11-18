interface ChipListProps {
  items: string[];
  label: string;
}

/** A wrapping row of pill-shaped labels. */
export function ChipList({ items, label }: ChipListProps) {
  return (
    <div className="traits" aria-label={label}>
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}
