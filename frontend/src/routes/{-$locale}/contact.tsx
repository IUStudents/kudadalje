import { createFileRoute } from "@tanstack/react-router";
import { type SubmitEvent, useRef } from "react";
import Footer from "../../components/footer/Footer.tsx";
import Header from "../../components/header/Header.tsx";
import Container from "../../components/ui/Container.tsx";
import {
	ErrorSlot,
	useFieldValidation,
} from "../../components/ui/FormField.tsx";
import BaseLayout from "../../layouts/BaseLayout.tsx";
import { getTranslations } from "../../lib/locale.ts";
import useRouteHeadingFocus from "../../lib/useRouteHeadingFocus.ts";

export const Route = createFileRoute("/{-$locale}/contact")({
	component: Contact,
	loader: async ({ context }) => ({
		locale: context.locale,
		t: await getTranslations(context.locale, ["contact"]),
	}),
	head: ({ loaderData }) => ({
		meta: loaderData
			? [{ title: `${loaderData.t.contact.title} · KudaDalje.info` }]
			: [],
	}),
});

const recipient = "info@kudadalje.info";
/** Contact-specific sizing layered on top of the shared `fieldBase`. */
const fieldExtra = "mt-1 px-3.5";

type FieldName = "email" | "question";

function Contact() {
	const { locale, t } = Route.useLoaderData();
	const copy = t.contact;
	const heading = useRouteHeadingFocus();
	const email = useRef<HTMLInputElement>(null);
	const question = useRef<HTMLTextAreaElement>(null);

	function validate(): Partial<Record<FieldName, string>> {
		const issues: Partial<Record<FieldName, string>> = {};
		if (!email.current?.validity.valid) issues.email = copy.emailError;
		if (!question.current?.value.trim()) issues.question = copy.questionError;
		return issues;
	}

	const v = useFieldValidation<FieldName>(validate);
	const { errors } = v;

	function openDraft(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const emailField = email.current;
		const questionField = question.current;
		if (!emailField || !questionField) return;
		const issues = validate();
		v.showAllErrors(issues);
		const first = Object.keys(issues)[0] as FieldName | undefined;
		if (first) {
			(first === "email" ? emailField : questionField).focus();
			return;
		}

		const message = questionField.value.trim();
		const body =
			`${message}\n\n${copy.replyAddress}: ${emailField.value.trim()}`.replace(
				/\r?\n/g,
				"\r\n",
			);
		const params = new URLSearchParams({ subject: copy.subject, body });
		const query = params.toString().replace(/\+/g, "%20");
		window.location.assign(`mailto:${recipient}?${query}`);
	}

	return (
		<BaseLayout>
			<Header locale={locale} />
			<section
				aria-labelledby="contact-title"
				className="academic-pattern-page flex min-h-dvh flex-col justify-center pt-16 lg:pt-18"
			>
				<Container className="grid w-full gap-7.5 py-8.5 text-center lg:grid-cols-[1fr_45.333%] lg:items-start lg:gap-12 lg:py-13 lg:text-left">
					<div className="lg:pt-14.75">
						<h1
							ref={heading}
							id="contact-title"
							tabIndex={-1}
							className="font-display text-[40px] leading-[1.17] font-semibold text-text lg:text-[64px]"
						>
							{copy.title}
						</h1>
						<p className="mt-3.5 text-base leading-[1.55] text-muted lg:mt-4.75 lg:text-lg">
							<span className="lg:hidden">{copy.intro}</span>
							<span className="hidden lg:inline">{copy.desktopIntro}</span>
						</p>
					</div>
					<form
						aria-labelledby="question-heading"
						noValidate
						onSubmit={openDraft}
						className="min-w-0 rounded-[8px_24px] border-[1.5px] border-sage bg-surface px-[18.5px] pt-5.5 pb-6 text-left lg:px-[34.5px]"
					>
						<h2
							id="question-heading"
							className="font-display text-[28px] leading-[1.2] font-semibold text-text"
						>
							{copy.formTitle}
						</h2>
						<div className="mt-7">
							<label
								htmlFor="contact-email"
								className="block text-sm leading-5.5 font-bold"
							>
								{copy.email}
							</label>
							<input
								ref={email}
								id="contact-email"
								name="email"
								type="email"
								autoComplete="email"
								required
								placeholder={copy.emailPlaceholder}
								aria-invalid={!!errors.email || undefined}
								aria-describedby={errors.email ? "email-error" : undefined}
								onBlur={() =>
									v.validateOnBlur("email", email.current?.value ?? "")
								}
								onChange={() => v.validateOnChange("email")}
								onAnimationEnd={() => v.stopShake("email")}
								className={`${fieldExtra} h-12 ${v.fieldClass("email")}`}
							/>
							<ErrorSlot id="email-error">{errors.email}</ErrorSlot>
						</div>
						<div className="mt-6">
							<label
								htmlFor="contact-question"
								className="block text-sm leading-5.5 font-bold"
							>
								{copy.question}
							</label>
							<textarea
								ref={question}
								id="contact-question"
								name="question"
								required
								placeholder={copy.questionPlaceholder}
								aria-invalid={!!errors.question || undefined}
								aria-describedby={
									errors.question ? "question-error" : undefined
								}
								onBlur={() =>
									v.validateOnBlur("question", question.current?.value ?? "")
								}
								onChange={() => v.validateOnChange("question")}
								onAnimationEnd={() => v.stopShake("question")}
								className={`${fieldExtra} min-h-24.75 resize-y py-2.5 ${v.fieldClass("question")}`}
							/>
							<ErrorSlot id="question-error">{errors.question}</ErrorSlot>
						</div>
						<button
							type="submit"
							aria-describedby="draft-hint"
							className="mt-6.5 min-h-12 w-full cursor-pointer rounded-leaf bg-btn-primary-bg px-4 font-bold text-btn-primary-text hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
						>
							{copy.openDraft}
						</button>
						<p id="draft-hint" className="mt-2 text-sm leading-snug text-muted">
							{copy.hint}
						</p>
					</form>
				</Container>
			</section>
			<Footer locale={locale} />
		</BaseLayout>
	);
}
