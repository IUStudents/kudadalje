import IconButton from '../ui/IconButton';
import IconMenu from '../icons/IconMenu';

type MenuButtonProps = {
  onMenuClick?: () => void;
};

export default function MenuButton({ onMenuClick }: MenuButtonProps) {
  return (
    <IconButton aria-label="Open menu" onClick={onMenuClick} variant="alt">
      <IconMenu className="size-6" />
    </IconButton>
  );
}
