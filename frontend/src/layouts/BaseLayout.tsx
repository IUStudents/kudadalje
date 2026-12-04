import type { ReactNode } from "react";
import { useEffect } from "react";

type BaseLayoutProps = {
	title?: string;
	children: ReactNode;
};

export default function BaseLayout({
	title = "KudaDalje.info",
	children,
}: BaseLayoutProps) {
	useEffect(() => {
		document.title = title;
	}, [title]);

	return <>{children}</>;
}
