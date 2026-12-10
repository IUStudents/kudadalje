import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { type SubmitEvent, useRef, useState } from "react";
import Footer from "../components/footer/Footer";
import Header from "../components/header/Header";
import Container from "../components/ui/Container";
import {
	card,
	ErrorSlot,
	fieldBase,
	fieldIdle,
	submitButton,
	useFieldValidation,
} from "../components/ui/FormField";
import BaseLayout from "../layouts/BaseLayout";
import { defaultLocale, getTranslations } from "../lib/i18n";
import useRouteHeadingFocus from "../lib/useRouteHeadingFocus";

export const Route = createFileRoute("/survey")({
	component: Survey,
	head: () => ({
		meta: [
			{
				title: `${getTranslations(defaultLocale).survey.title} · KudaDalje.info`,
			},
		],
	}),
});

type FieldName = "rating" | "comment" | "email";
const stars = [1, 2, 3, 4, 5] as const;

function Survey() {
	const t = getTranslations(defaultLocale).survey;
	const heading = useRouteHeadingFocus();
	const hydrated = useHydrated();
	const firstStar = useRef<HTMLInputElement>(null);
	const comment = useRef<HTMLTextAreaElement>(null);
	const email = useRef<HTMLInputElement>(null);
	const [rating, setRating] = useState(0);
	const [ready, setReady] = useState(false);

	function validate() {
		const issues: Partial<Record<FieldName, string>> = {};
		if (firstStar.current?.validity.valueMissing) issues.rating = t.ratingError;
		if (!comment.current?.value.trim()) issues.comment = t.commentError;
		if (email.current?.validity.typeMismatch) issues.email = t.emailError;
		return issues;
	}
	const v = useFieldValidation(validate);

	function checkResponse(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const issues = validate();
		v.showAllErrors(issues);
		setReady(Object.keys(issues).length === 0);
		if (issues.rating) firstStar.current?.focus();
		else if (issues.comment) comment.current?.focus();
		else if (issues.email) email.current?.focus();
	}

	return (
		<BaseLayout>
			<Header locale={defaultLocale} />
			<section
				aria-labelledby="survey-title"
				className="flex min-h-dvh items-center pt-16 text-text lg:pt-18"
			>
				<Container className="py-2 sm:py-5">
					<div className="mx-auto max-w-2xl">
						<h1
							id="survey-title"
							ref={heading}
							tabIndex={-1}
							className="font-display text-4xl leading-tight font-semibold lg:text-[56px]"
						>
							{t.title}
						</h1>
						<p
							id="survey-preview"
							className="mt-1 text-sm text-muted sm:text-base"
						>
							{t.preview}
						</p>
						<form
							method="post"
							aria-labelledby="survey-title"
							aria-describedby="survey-preview"
							noValidate
							onSubmit={checkResponse}
							onChange={() => setReady(false)}
							className={`${card} mt-3 grid gap-3 max-sm:gap-2 max-sm:p-3 [&_[role=alert]:empty]:sr-only`}
						>
							<fieldset>
								<legend className="font-bold">
									{t.rating}{" "}
									<span className="text-sm font-normal text-muted">
										({t.required})
									</span>
								</legend>
								<div className="mt-2 flex">
									{stars.map((star) => (
										<label
											key={star}
											className="relative inline-flex size-11 cursor-pointer items-center justify-center"
										>
											<input
												ref={star === 1 ? firstStar : undefined}
												type="radio"
												name="rating"
												value={star}
												required
												aria-label={t.starLabel.replace(
													"{rating}",
													String(star),
												)}
												aria-invalid={!!v.errors.rating || undefined}
												aria-describedby={
													v.errors.rating ? "rating-error" : undefined
												}
												checked={rating === star}
												onChange={() => {
													setRating(star);
													v.validateOnChange("rating");
												}}
												className="peer sr-only"
											/>
											<span
												aria-hidden="true"
												className="flex size-full items-center justify-center rounded-lg text-4xl peer-focus-visible:outline-2 peer-focus-visible:outline-text"
											>
												{star <= rating ? "★" : "☆"}
											</span>
										</label>
									))}
								</div>
								<ErrorSlot id="rating-error">{v.errors.rating}</ErrorSlot>
							</fieldset>
							<div>
								<label htmlFor="survey-comment" className="font-bold">
									{t.comment}{" "}
									<span className="text-sm font-normal text-muted">
										({t.required})
									</span>
								</label>
								<textarea
									id="survey-comment"
									name="comment"
									ref={comment}
									required
									rows={3}
									aria-invalid={!!v.errors.comment || undefined}
									aria-describedby={
										v.errors.comment ? "comment-error" : undefined
									}
									onChange={() => v.validateOnChange("comment")}
									onAnimationEnd={() => v.stopShake("comment")}
									className={v.fieldClass(
										"comment",
										"mt-2 resize-y p-3 max-sm:h-16",
									)}
								/>
								<ErrorSlot id="comment-error">{v.errors.comment}</ErrorSlot>
							</div>
							<div className="grid gap-3 sm:grid-cols-2 [@media(max-height:740px)_and_(min-width:360px)]:grid-cols-2">
								<div>
									<label htmlFor="survey-name" className="text-sm font-bold">
										{t.name}
									</label>
									<input
										id="survey-name"
										name="displayName"
										autoComplete="nickname"
										className={`${fieldBase} ${fieldIdle} mt-1 h-11 px-3 sm:h-12`}
									/>
								</div>
								<div>
									<label htmlFor="survey-email" className="text-sm font-bold">
										{t.email}
									</label>
									<input
										id="survey-email"
										ref={email}
										type="email"
										name="email"
										autoComplete="email"
										aria-invalid={!!v.errors.email || undefined}
										aria-describedby={
											v.errors.email ? "email-error" : undefined
										}
										onBlur={(event) =>
											v.validateOnBlur("email", event.currentTarget.value)
										}
										onChange={() => v.validateOnChange("email")}
										onAnimationEnd={() => v.stopShake("email")}
										className={v.fieldClass("email", "mt-1 h-11 px-3 sm:h-12")}
									/>
									<ErrorSlot id="email-error">{v.errors.email}</ErrorSlot>
								</div>
							</div>
							<button
								type="submit"
								disabled={!hydrated}
								className={`${submitButton} max-sm:min-h-11`}
							>
								{t.check}
							</button>
							<p role="status" className="text-sm font-semibold empty:hidden">
								{ready ? t.ready : ""}
							</p>
						</form>
					</div>
				</Container>
			</section>
			<Footer locale={defaultLocale} />
		</BaseLayout>
	);
}
