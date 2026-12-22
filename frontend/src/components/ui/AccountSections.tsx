import { type ReactNode, useId, useState } from "react";
export default function AccountSections<T extends string>({
	initial,
	tabs,
	label,
	labels,
	children,
}: {
	initial: T;
	tabs: readonly T[];
	label: string;
	labels: Record<T, string>;
	/** Every panel stays mounted; `active` lets a panel defer its own loading. */
	children: (tab: T, active: boolean) => ReactNode;
}) {
	const [active, setActive] = useState<T>(initial);
	const id = useId();

	return (
		<section aria-label={label} className="mt-6 lg:mt-8">
			<div className="relative lg:hidden">
				<select
					aria-label={label}
					value={active}
					onChange={(event) =>
						setActive(tabs[event.target.selectedIndex] ?? initial)
					}
					className="h-11 w-full appearance-none rounded-leaf border-2 border-sage bg-surface px-4 pr-10 font-sans text-sm font-bold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
				>
					{tabs.map((tab) => (
						<option key={tab} value={tab}>
							{labels[tab]}
						</option>
					))}
				</select>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 size-2.5 border-r-2 border-b-2 border-text rotate-45"
				/>
			</div>
			<div role="tablist" aria-label={label} className="hidden gap-2 lg:flex">
				{tabs.map((tab, index) => (
					<button
						type="button"
						key={tab}
						role="tab"
						id={`${id}-${tab}`}
						aria-controls={`${id}-panel-${tab}`}
						aria-selected={tab === active}
						tabIndex={tab === active ? 0 : -1}
						onClick={() => setActive(tab)}
						onKeyDown={(event) => {
							if (
								!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)
							)
								return;
							const next = {
								ArrowRight: tabs[(index + 1) % tabs.length],
								ArrowLeft: tabs[(index + tabs.length - 1) % tabs.length],
								Home: tabs[0],
								End: tabs.at(-1),
							}[event.key];
							if (!next) return;
							event.preventDefault();
							setActive(next);
							document.getElementById(`${id}-${next}`)?.focus();
						}}
						className={`inline-flex min-h-11 cursor-pointer flex-1 items-center justify-center rounded-leaf px-4 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text ${tab === active ? "bg-btn-primary-bg text-btn-primary-text border-2 border-btn-primary-border" : "bg-surface text-muted border-[1.5px] border-sage hover:text-text"}`}
					>
						{labels[tab]}
					</button>
				))}
			</div>
			{tabs.map((tab) => (
				<div
					key={tab}
					role="tabpanel"
					id={`${id}-panel-${tab}`}
					aria-labelledby={`${id}-${tab}`}
					hidden={tab !== active}
					className="mt-5 lg:mt-6"
				>
					{children(tab, tab === active)}
				</div>
			))}
		</section>
	);
}
