import { Icon } from "../ui/Icon";
import IconButton from "../ui/IconButton";

type MenuButtonProps = {
	onMenuClick?: () => void;
};

export default function MenuButton({ onMenuClick }: MenuButtonProps) {
	return (
		<IconButton aria-label="Open menu" onClick={onMenuClick} variant="alt">
			<Icon name="mobile-menu" className="size-6" />
		</IconButton>
	);
}
