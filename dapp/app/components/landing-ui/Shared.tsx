'use client';

import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

export const PrimaryButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, className = "", size = "md", ...props }, ref) => {
    const sizeClasses = {
      sm: "px-4 py-2 text-sm",
      md: "px-6 py-3 text-base",
      lg: "px-8 py-4 text-lg"
    };

    return (
      <button
        ref={ref}
        className={`bg-primary text-white font-semibold rounded-full pinterest-button hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);


PrimaryButton.displayName = 'PrimaryButton';
export const SecondaryButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, className = "", size = "md", ...props }, ref) => {
    const sizeClasses = {
      sm: "px-4 py-2 text-sm",
      md: "px-6 py-3 text-base", 
      lg: "px-8 py-4 text-lg"
    };

    return (
      <button
        ref={ref}
        className={`bg-white text-black border-2 border-gray-300 font-semibold rounded-full pinterest-button hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);
SecondaryButton.displayName = 'SecondaryButton';

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`text-primary text-sm font-semibold uppercase tracking-wider font-playful ${className}`}>
      {children}
    </span>
  );
}

export function SectionTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={`text-3xl md:text-4xl lg:text-5xl font-bold text-black mb-6 ${className}`}>
      {children}
    </h2>
  );
}

export function SectionSubtext({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-lg text-gray-600 leading-relaxed font-modern ${className}`}>
      {children}
    </p>
  );
}
