type SocialIconProps = {
  platform: string;
  className?: string;
};

export function SocialIcon({ platform, className = "size-5" }: SocialIconProps) {
  const name = platform.toLowerCase();

  if (name.includes("instagram")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="5" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
        <circle cx="17" cy="7" r="1.25" fill="currentColor" />
      </svg>
    );
  }

  if (name.includes("youtube")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M21 8.1a3 3 0 0 0-2.1-2.1C17 5.5 12 5.5 12 5.5s-5 0-6.9.5A3 3 0 0 0 3 8.1 31 31 0 0 0 2.5 12a31 31 0 0 0 .5 3.9A3 3 0 0 0 5.1 18c1.9.5 6.9.5 6.9.5s5 0 6.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-3.9 31 31 0 0 0-.5-3.9Z"
          fill="currentColor"
        />
        <path d="m10.4 14.9 4.7-2.9-4.7-2.9v5.8Z" fill="var(--card)" />
      </svg>
    );
  }

  if (name.includes("tiktok")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M14.2 3v9.7a4.7 4.7 0 1 1-4.7-4.7c.4 0 .8.1 1.2.2v3.3a1.7 1.7 0 1 0 1.2 1.6V3h2.3Zm0 0c.4 2.3 2 4 4.3 4.3v3.2a8 8 0 0 1-4.3-1.4"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M8 12h8M12 8v8" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}
