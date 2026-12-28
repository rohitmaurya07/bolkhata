import React from 'react';

export default function BigButton({
  children,
  onClick,
  icon: Icon,
  variant = 'primary', // 'primary', 'secondary', 'success', 'expense', 'income', 'outline', 'danger'
  size = 'lg',
  className = '',
  disabled = false,
  type = 'button',
  ariaLabel,
}) {
  const baseStyles =
    'relative flex items-center justify-center gap-2.5 font-bold rounded-2xl transition-all duration-150 select-none cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

  const sizeStyles = {
    md: 'py-3 px-4 text-sm min-h-[48px]',
    lg: 'py-3.5 px-5 text-base min-h-[54px]',
    xl: 'py-4 px-6 text-lg min-h-[60px]',
  };

  const variantStyles = {
    primary: 'bg-primary-500 hover:bg-primary-600 text-white border border-primary-600 shadow-card',
    secondary: 'bg-secondary-500 hover:bg-secondary-600 text-white border border-secondary-600 shadow-card',
    success: 'bg-success-600 hover:bg-success-700 text-white border border-success-700 shadow-card',
    expense: 'bg-danger-50 hover:bg-danger-100 text-danger-700 border border-danger-200',
    income: 'bg-success-50 hover:bg-success-100 text-success-700 border border-success-200',
    outline: 'bg-surface-card hover:bg-surface-subtle text-ink-primary border border-surface-border shadow-card',
    danger: 'bg-danger-600 hover:bg-danger-700 text-white border border-danger-700 shadow-card',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.lg} ${variantStyles[variant] || variantStyles.primary} ${className}`}
    >
      {Icon && <Icon size={22} strokeWidth={2.2} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
