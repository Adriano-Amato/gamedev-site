interface ThumbIconProps {
  down?: boolean;
}

/* A chunky Vault-Boy-ish thumb used by the morale notifications and the
   satisfaction survey. Flipping it 180° turns approval into disapproval. */
export function ThumbIcon({ down = false }: ThumbIconProps) {
  return (
    <svg
      className={`egg-thumb-icon${down ? " egg-thumb-icon--down" : ""}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7.5 10.2V21H4.2a1.2 1.2 0 0 1-1.2-1.2v-8.4A1.2 1.2 0 0 1 4.2 10.2h3.3Zm3.1 0 3.6-6.9A1.5 1.5 0 0 1 15.7 2h.4A1.9 1.9 0 0 1 18 3.9v5.1h3.1a2 2 0 0 1 2 2.4l-1.3 6.8a2.4 2.4 0 0 1-2.3 1.9h-8.9V10.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}
