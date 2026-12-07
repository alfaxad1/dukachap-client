import type { ButtonHTMLAttributes } from 'react';
export function Button({ className = '', variant = 'public', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'public' | 'shop' }) {
  return <button className={`${variant === 'shop' ? 'dc-shop-button' : 'dc-button'} ${className}`} {...props} />;
}