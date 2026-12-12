import { useState } from "react";
import type { PublicProfile } from "../../data/profiles";
import { Icon } from "../ui/Icon";

const roleBadges = {
	highSchool: null,
	university: "student-v2",
	alumni: "alumni-v2",
	expert: "eif-v1",
} as const;

export default function Avatar({
	profile,
	large = false,
}: {
	profile: PublicProfile;
	large?: boolean;
}) {
	const [loadedPhoto, setLoadedPhoto] = useState<string>();
	const badge = roleBadges[profile.role];
	const { photo, firstName, lastName } = profile;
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
			{badge && (
				<span
					className={`absolute right-0 bottom-0 flex items-center justify-center rounded-full bg-btn-primary-bg text-btn-primary-text ring-2 ring-surface ${large ? "size-8" : "size-5"}`}
				>
					<Icon name={badge} className={large ? "size-5" : "size-3.5"} />
				</span>
			)}
		</span>
	);
}
