import type { ReactNode } from "react";

type BaseLayoutProps = {
	children: ReactNode;
};

/**
 * Page wrapper. Document titles are set declaratively per route via
 * `Route.head` so they are rendered during SSR.
 */
export default function BaseLayout({ children }: BaseLayoutProps) {
	return <>{children}</>;
}
