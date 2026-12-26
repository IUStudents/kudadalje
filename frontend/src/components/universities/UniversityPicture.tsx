import type { ResolvedUniversityMedia } from "../../lib/universityMedia";

type UniversityPictureProps = {
	media: ResolvedUniversityMedia;
	alt?: string;
	loading: "eager" | "lazy";
	decoding?: "async" | "sync" | "auto";
	pictureClassName?: string;
	imgClassName?: string;
	onError?: () => void;
};

export default function UniversityPicture({
	media,
	alt = "",
	loading,
	decoding = "async",
	pictureClassName,
	imgClassName,
	onError,
}: UniversityPictureProps) {
	return (
		<picture className={pictureClassName}>
			{media.sources.map((source) => (
				<source key={source.type} srcSet={source.srcSet} type={source.type} />
			))}
			<img
				src={media.fallbackSrc}
				alt={alt}
				loading={loading}
				decoding={decoding}
				onError={onError}
				className={imgClassName}
			/>
		</picture>
	);
}
