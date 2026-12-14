import { useState } from "react";
import { defaultLocale, getTranslations } from "../../lib/i18n";

export default function ShareResults({
	text,
	className,
	label,
}: {
	text: string;
	className: string;
	label: string;
}) {
	const t = getTranslations(defaultLocale).profile;
	const [status, setStatus] = useState<"copied" | "manual">();
	async function share() {
		setStatus(undefined);
		if (navigator.share) {
			try {
				await navigator.share({ title: t.results, text });
				return;
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError")
					return;
			}
		}
		try {
			await navigator.clipboard.writeText(text);
			setStatus("copied");
		} catch {
			setStatus("manual");
		}
	}
	return (
		<>
			<button type="button" onClick={share} className={className}>
				{label}
			</button>
			{status && (
				<div className="order-last mt-3 basis-full text-muted" role="status">
					{status === "copied" ? (
						t.copied
					) : (
						<label>
							{t.copyManually}
							<textarea
								readOnly
								rows={5}
								value={text}
								onFocus={(e) => e.target.select()}
								className="mt-2 w-full rounded-leaf border border-sage bg-bg p-3"
							/>
						</label>
					)}
				</div>
			)}
		</>
	);
}
