import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  title: string;
  variant?: "primary" | "secondary";
}

const Button = ({
  title,
  type = "button",
  variant = "primary",
  className = "",
  disabled,
  ...props
}: ButtonProps) => {
  const variantClasses =
    variant === "secondary"
      ? "bg-white text-black border border-2 border-black"
      : "bg-black text-white";

  return (
    <button
      type={type}
      disabled={disabled}
      className={`rounded-md px-4 py-2.5 text-sm font-medium 
          transition disabled:cursor-not-allowed disabled:opacity-50 
          ${variantClasses} ${className}`}
      {...props}
    >
      {title}
    </button>
  );
};

export default Button;
