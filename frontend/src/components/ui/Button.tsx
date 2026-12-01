import type { ReactNode } from 'react';

type ButtonProps = {
  variant: 'primary-dark' | 'sage';
  href: string;
  children: ReactNode;
  className?: string;
};

export default function Button({ variant, href, children, className = '' }: ButtonProps) {
  const variantClass =
    variant === 'primary-dark'
      ? 'bg-muted text-alt shadow-[0_4px_10px_rgba(0,0,0,0.20)]'
      : 'bg-sage text-text shadow-[0_4px_10px_rgba(0,0,0,0.10)]';

  return (
    <a
      href={href}
      className={`flex h-[52px] w-full cursor-pointer items-center justify-center rounded-xl px-5 text-center font-sans text-[16px] font-medium transition-[filter,transform] hover:brightness-95 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text ${variantClass} ${className}`}
    >
      {children}
    </a>
  );
}
