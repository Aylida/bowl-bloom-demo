export default function Logo({ size = 34 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#2e4b37" />
      <path d="M8 21h24a12 12 0 0 1-24 0z" fill="#f6f2ea" />
      <ellipse cx="15.5" cy="15" rx="3.2" ry="5.2" transform="rotate(-28 15.5 15)" fill="#e2644a" />
      <ellipse cx="24.5" cy="15" rx="3.2" ry="5.2" transform="rotate(28 24.5 15)" fill="#f2b84b" />
      <ellipse cx="20" cy="12.5" rx="3.2" ry="5.6" fill="#9cc56f" />
    </svg>
  );
}
