/** A pin button: on, the field's value carries over (card form: to the next new card; Deal sheet: to the next deal). */
export function PinToggle({
  on,
  label,
  onToggle,
  title,
}: {
  on: boolean;
  label: string;
  onToggle: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      className={`ghost pin${on ? ' on' : ''}`}
      aria-pressed={on}
      aria-label={`Pin ${label}`}
      title={title ?? (on ? `${label} carries over to the next new card` : `Keep ${label} for the next new card`)}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          d="M9 3h6l-1 6 4 4v2h-5v6l-1 1-1-1v-6H6v-2l4-4z"
          fill={on ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
