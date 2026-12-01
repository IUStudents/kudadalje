type IconSunProps = {
  className?: string;
};

// Q2: sun icon requested for dark mode, but no sun SVG was supplied in Figma node 90:1056
// and downloads are now prohibited. This is a placeholder component only —
// replace its path with the approved sun asset when it is provided, do not invent a final design here.
export default function IconSun({ className }: IconSunProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M12 2V4M12 20V22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M2 12H4M20 12H22M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
