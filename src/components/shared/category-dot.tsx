export function CategoryDot({ color }: { color?: string | null }) {
  return (
    <span
      aria-hidden
      className="inline-block size-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: color ?? "#64748b" }}
    />
  );
}
