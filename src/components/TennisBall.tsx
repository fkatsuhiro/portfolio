// lucide has no tennis icon, so this one follows its drawing style.
export default function TennisBall({
  size = 24,
  strokeWidth = 2,
}: {
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M5 5c4 4 4 10 0 14" />
      <path d="M19 5c-4 4-4 10 0 14" />
    </svg>
  );
}
