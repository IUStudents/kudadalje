const focusRing =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

export const primaryButtonClass = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf border-2 border-btn-primary-border bg-btn-primary-bg px-5 font-sans text-[16px] font-bold text-btn-primary-text transition-[filter,transform] hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const secondaryButtonClass = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf border-2 border-btn-secondary-border bg-btn-secondary-bg px-5 font-sans text-[16px] font-bold text-btn-secondary-text transition-[filter,transform] hover:brightness-95 active:scale-[0.99] ${focusRing}`;

/** Visually a chip; the native input inside stays focusable for keyboards. */
export const choiceClass =
	"flex min-h-11 cursor-pointer items-center gap-3 rounded-leaf border-2 border-text/30 bg-surface px-4 py-2 font-sans text-base text-text transition-transform hover:scale-105 duration-200 ease-in-out active:scale-100 active:duration-75 has-[:checked]:border-text has-[:checked]:bg-sage has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-text";

export const stepHeadingClass =
	"font-display text-2xl font-semibold text-text focus:outline-none";
