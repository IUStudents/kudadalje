import IconSearch from '../icons/IconSearch';

type SearchPillProps = {
  placeholder: string;
  className?: string;
};

export default function SearchPill({ placeholder, className = '' }: SearchPillProps) {
  return (
    <form
      role="search"
      onSubmit={(event) => event.preventDefault()}
      className={`flex h-[52px] w-full items-center gap-3 rounded-[18px] border-[1.5px] border-muted bg-surface px-5 shadow-[inset_0_4px_8px_rgba(0,0,0,0.20)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-text ${className}`}
    >
      <IconSearch className="size-6 shrink-0 text-muted" />
      <input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full bg-transparent font-sans text-[15px] text-muted outline-none placeholder:text-muted"
      />
    </form>
  );
}
