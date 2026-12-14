import type { ReactNode, SubmitEvent } from "react";
import Button from "./button";

interface FormProps {
  title?: string;
  description?: string;
  error?: string | null;
  submitLabel?: string;
  isSubmitting?: boolean;
  onSubmit: (event: SubmitEvent) => void | Promise<void>;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

const Form = ({
  title,
  description,
  error,
  submitLabel = "Submit",
  isSubmitting = false,
  onSubmit,
  footer,
  children,
  className = "",
}: FormProps) => {
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onSubmit(event);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex w-full max-w-md flex-col gap-4 rounded-2xl border border-black  p-6  ${className}`}
    >
      {title || description ? (
        <div className="flex flex-col gap-1">
          {title ? <h1 className="text-xl font-semibold ">{title}</h1> : null}
          {description ? <p className="text-sm ">{description}</p> : null}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-400"
        >
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-4">{children}</div>

      <Button
        type="submit"
        title={isSubmitting ? "Loading..." : submitLabel}
        disabled={isSubmitting}
        className="mt-1 w-full"
      />

      {footer ? (
        <div className="text-center text-sm text-slate-600">{footer}</div>
      ) : null}
    </form>
  );
};

export default Form;
