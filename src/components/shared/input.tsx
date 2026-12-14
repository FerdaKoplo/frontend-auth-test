import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const Input = ({ label, error, className = "", ...props }: InputProps) => {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-black">{label}</span>
      <input
        className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 
          transition placeholder:text-gray-400 focus:ring-2 ${
            error ? "border-red-800" : "border-black"
          } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-800">{error}</p>}
    </label>
  );
};

export default Input;
