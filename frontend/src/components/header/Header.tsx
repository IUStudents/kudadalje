import Logo from './Logo';
import ThemeSwitcher from './ThemeSwitcher';
import MenuButton from './MenuButton';

type HeaderProps = {
  onMenuClick?: () => void;
  className?: string;
};

export default function Header({ onMenuClick = () => {}, className = '' }: HeaderProps) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-16 w-full border-b-2 border-text bg-bg shadow-[0_2px_15px_rgba(0,0,0,0.20)] ${className}`}
    >
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-5">
        <Logo href="/" />
        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <MenuButton onMenuClick={onMenuClick} />
        </div>
      </div>
    </header>
  );
}
