interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 96, className }: LogoProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="512" height="512" rx="96" fill="var(--ink)" />
      <rect x="96" y="128" width="320" height="272" rx="28" fill="var(--paper)" />
      <rect x="96" y="128" width="320" height="72" rx="28" fill="var(--accent)" />
      <rect x="96" y="172" width="320" height="28" fill="var(--accent)" />
      <circle cx="176" cy="112" r="18" fill="var(--accent)" />
      <circle cx="336" cy="112" r="18" fill="var(--accent)" />
      <rect x="166" y="80" width="20" height="64" rx="10" fill="var(--accent)" />
      <rect x="326" y="80" width="20" height="64" rx="10" fill="var(--accent)" />
      <g fill="var(--accent-2)" className="logo-dots">
        <circle cx="146" cy="248" r="14" />
        <circle cx="204" cy="248" r="14" />
        <circle cx="262" cy="248" r="14" />
        <circle cx="320" cy="248" r="14" />
        <circle cx="378" cy="248" r="14" />
        <circle cx="146" cy="304" r="14" />
        <circle cx="204" cy="304" r="14" />
      </g>
      <circle className="logo-today" cx="262" cy="304" r="22" fill="none" stroke="var(--accent)" strokeWidth="10" />
      <g fill="var(--accent-2)" className="logo-dots">
        <circle cx="320" cy="304" r="14" />
        <circle cx="378" cy="304" r="14" />
        <circle cx="146" cy="360" r="14" />
        <circle cx="204" cy="360" r="14" />
        <circle cx="262" cy="360" r="14" />
        <circle cx="320" cy="360" r="14" />
        <circle cx="378" cy="360" r="14" />
      </g>
    </svg>
  );
}
