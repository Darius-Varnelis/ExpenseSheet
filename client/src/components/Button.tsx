import type { ButtonHTMLAttributes } from "react";

const baseClasses =
  "text-md text-white font-sans border border-gray-100/70 bg-gray-900 transition-colors duration-200 hover:bg-purple-800/50 cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95";

const variantClasses = {
  primary: "font-extrabold rounded-lg",
  secondary: "rounded-lg",
  icon: "rounded-full w-8 h-8",
};
const sizeClasses = {
  md: "px-3 py-3",
  sm: "px-1 py-1",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "icon";
  size?: "sm" | "md";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
