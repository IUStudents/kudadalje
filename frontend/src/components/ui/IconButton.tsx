import type { ReactNode } from 'react';

type IconButtonProps = {
  'aria-label': string;
  onClick?: () => void;
  variant?: 'plain' | 'alt';
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
  className?: string;
};

export default function IconButton({
  'aria-label': ariaLabel,
  onClick,
  variant = 'plain',
  type = 'button',
  children,
  className = '',
}: IconButtonProps) {
  const variantClass = variant === 'alt' ? 'bg-alt hover:brightness-95' : 'bg-transparent hover:brightness-95';

  return (
    <button
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl text-icon cursor-pointer transition-[filter,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text disabled:opacity-50 ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
}
