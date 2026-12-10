const focusRing =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text";

export const primaryButtonClass = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf border-2 border-btn-primary-border bg-btn-primary-bg px-5 py-2 font-sans text-base font-bold text-btn-primary-text transition-[filter,transform] hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-20 ${focusRing}`;

export const primaryButtonClassInverse = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf-inverse border-2 border-btn-primary-border bg-btn-primary-bg px-5 py-2 font-sans text-base font-bold text-btn-primary-text transition-[filter,transform] hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-20 ${focusRing}`;

export const secondaryButtonClass = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf lg:rounded-leaf-inverse border-2 border-btn-secondary-border bg-btn-secondary-bg px-5 py-2 font-sans text-base font-bold text-btn-secondary-text transition-[filter,transform] hover:brightness-95 active:scale-[0.99] ${focusRing}`;

export const secondaryButtonClassInverse = `inline-flex min-h-11 cursor-pointer items-center justify-center rounded-leaf border-2 border-btn-secondary-border bg-btn-secondary-bg px-5 py-2 font-sans text-base font-bold text-btn-secondary-text transition-[filter,transform] hover:brightness-95 active:scale-[0.99] ${focusRing}`;

/** Visually a chip; the native input inside stays focusable for keyboards. */
export const choiceClass =
	"flex min-h-11 cursor-pointer items-center gap-3 rounded-leaf border-2 border-text/30 bg-surface px-4 py-2 font-sans text-base text-text transition-transform hover:scale-105 duration-200 ease-in-out active:scale-100 active:duration-75 has-[:checked]:border-text has-[:checked]:bg-sage has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-text";

export const stepHeadingClass =
	"font-display text-2xl font-semibold text-text focus:outline-none";

/** Range input styled with the quiz palette: sage track, text-coloured thumb. */
export const budgetSliderClass =
	"h-11 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-sage [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface [&::-webkit-slider-thumb]:bg-text [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:shadow-black/30 [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-sage [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface [&::-moz-range-thumb]:bg-text";
