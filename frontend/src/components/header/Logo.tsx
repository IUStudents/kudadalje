type LogoProps = {
  href?: string;
  className?: string;
};

export default function Logo({ href = '/', className = '' }: LogoProps) {
  return (
    <a
      href={href}
      className={`inline-flex items-baseline gap-0.5 whitespace-nowrap no-underline hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text ${className}`}
    >
      <span
        className="font-display text-[22px] leading-normal font-semibold text-text"
        style={{ fontVariationSettings: "'SOFT' 0, 'WONK' 1" }}
      >
        KudaDalje
      </span>
      <span
        className="font-sans text-sm leading-normal font-normal text-muted"
        style={{ fontVariationSettings: "'opsz' 14" }}
      >
        .info
      </span>
    </a>
  );
}
