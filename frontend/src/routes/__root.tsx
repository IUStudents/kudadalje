import { createRootRoute, Outlet } from "@tanstack/react-router";
import Footer from "../components/footer/Footer";
import Header from "../components/header/Header";
import { defaultLocale } from "../lib/i18n";

export const Route = createRootRoute({ component: Root });

function Root() {
	return (
		<>
			<Header locale={defaultLocale} />
			<main className="min-h-dvh has-[#about-title]:min-h-0 pt-16 lg:pt-18">
				<Outlet />
			</main>
			<Footer locale={defaultLocale} />
		</>
	);
}
