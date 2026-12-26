import { createServerFn } from "@tanstack/react-start";

export type CampusMapsConfig =
	{ enabled: false } | { enabled: true; browserKey: string; mapId: string };

export const DISABLED_CAMPUS_MAPS_CONFIG: CampusMapsConfig = {
	enabled: false,
};

function readServerEnv(name: string): string | undefined {
	const runtime = globalThis as {
		process?: { env?: Record<string, string | undefined> };
	};
	const value = runtime.process?.env?.[name]?.trim();
	return value ? value : undefined;
}

export function readCampusMapsConfig(): CampusMapsConfig {
	const enabled =
		(readServerEnv("CAMPUS_MAPS_ENABLED") ??
			readServerEnv("VITE_CAMPUS_MAPS_ENABLED") ??
			import.meta.env?.VITE_CAMPUS_MAPS_ENABLED?.trim()) === "true";
	const browserKey =
		readServerEnv("GOOGLE_MAPS_BROWSER_KEY") ??
		readServerEnv("VITE_GOOGLE_MAPS_BROWSER_KEY") ??
		import.meta.env?.VITE_GOOGLE_MAPS_BROWSER_KEY?.trim() ??
		"";
	const mapId =
		readServerEnv("GOOGLE_MAPS_MAP_ID") ??
		readServerEnv("VITE_GOOGLE_MAPS_MAP_ID") ??
		import.meta.env?.VITE_GOOGLE_MAPS_MAP_ID?.trim() ??
		"";
	if (!enabled || !browserKey || !mapId) {
		return DISABLED_CAMPUS_MAPS_CONFIG;
	}
	return { enabled: true, browserKey, mapId };
}

const getCampusMapsConfigServer = createServerFn({ method: "GET" }).handler(
	() => readCampusMapsConfig(),
);

let cachedClientConfig: CampusMapsConfig | undefined;

export function primeCampusMapsConfig(config: CampusMapsConfig): void {
	if (typeof window !== "undefined") {
		cachedClientConfig = config;
	}
}

export async function fetchCampusMapsConfig(): Promise<CampusMapsConfig> {
	if (typeof window === "undefined") {
		return readCampusMapsConfig();
	}
	if (cachedClientConfig) {
		return cachedClientConfig;
	}
	try {
		const config = await getCampusMapsConfigServer();
		cachedClientConfig = config;
		return config;
	} catch {
		return DISABLED_CAMPUS_MAPS_CONFIG;
	}
}
