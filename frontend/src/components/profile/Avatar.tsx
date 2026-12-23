import { useState } from "react";
import type { PublicProfile } from "../../data/profiles";
import type { AuthUser, SettingsRole } from "../../lib/api";
import { Icon } from "../ui/Icon";

const roleBadges = {
	highSchool: null,
	university: "student-v2",
	alumni: "alumni-v2",
	expert: "eif-v1",
} as const;

type AvatarProfile = {
	firstName: string;
	lastName: string;
	role: PublicProfile["role"] | SettingsRole;
	avatarUrl?: string | null;
	photo?: string;
};

export function RoleBadge({
	role,
	large = false,
	className = "",
}: {
	role: PublicProfile["role"];
	large?: boolean;
	className?: string;
}) {
	const badge = roleBadges[role];
	if (!badge) return null;
	return (
		<span
			aria-hidden="true"
			className={`flex shrink-0 items-center justify-center rounded-full bg-btn-primary-bg text-btn-primary-text ring-2 ring-surface ${large ? "size-8" : "size-5"} ${className}`}
		>
			<Icon name={badge} className={large ? "size-5" : "size-3.5"} />
		</span>
	);
}

export default function Avatar({
	profile,
	large = false,
	showBadge = true,
}: {
	profile: PublicProfile | AuthUser | AvatarProfile;
	large?: boolean;
	showBadge?: boolean;
}) {
	const [loadedPhoto, setLoadedPhoto] = useState<string>();
	const { firstName, lastName } = profile;
	const photo = "avatarUrl" in profile ? profile.avatarUrl : profile.photo;
	const role =
		profile.role === "student"
			? "university"
			: profile.role === "eif"
				? "expert"
				: profile.role === "user" ||
						profile.role === "moderator" ||
						profile.role === "admin"
					? "highSchool"
					: profile.role;
	const showPhoto = photo && photo === loadedPhoto;

	return (
		<span
			aria-hidden="true"
			className={`relative flex shrink-0 items-center justify-center rounded-full bg-alt font-display font-semibold text-text ${large ? "size-26 text-4xl" : "size-10 text-lg"}`}
		>
			{!showPhoto && `${firstName.charAt(0)}${lastName.charAt(0)}`}
			{photo && (
				<img
					alt=""
					src={photo}
					ref={(image) => {
						// A server-rendered image can finish before hydration.
						if (image?.complete && image.naturalWidth && !showPhoto)
							setLoadedPhoto(photo);
					}}
					onLoad={() => setLoadedPhoto(photo)}
					className={`absolute inset-0 size-full rounded-full object-cover ${showPhoto ? "" : "invisible"}`}
				/>
			)}
			{showBadge &&
				(role === "university" || role === "alumni" || role === "expert") && (
					<RoleBadge
						role={role}
						large={large}
						className="absolute right-0 bottom-0"
					/>
				)}
		</span>
	);
}
