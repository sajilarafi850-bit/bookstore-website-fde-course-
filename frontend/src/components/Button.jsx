import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-[#E4572E] text-white hover:bg-[#cf4922] shadow-sm hover:shadow-md focus:ring-[#E4572E]",
  secondary:
    "bg-transparent text-[#F7F1E8] border border-[#F7F1E8]/30 hover:border-[#F7F1E8] hover:bg-white/5 focus:ring-[#D9A441]",
  secondaryLight:
    "bg-white text-[#14110F] border border-slate-300 hover:bg-slate-50 hover:border-slate-400 focus:ring-slate-400",
  danger:
    "bg-red-600 text-white hover:bg-red-700 shadow-sm hover:shadow focus:ring-red-500",
};

export default function Button({
  children,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:scale-100 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
