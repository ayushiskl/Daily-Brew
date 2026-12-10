import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-espresso-900 text-cream-50 hover:bg-espresso-700 active:scale-[0.99] shadow-sm",
  caramel:
    "bg-caramel-500 text-espresso-950 font-semibold hover:bg-caramel-600 hover:text-cream-50 active:scale-[0.99] shadow-sm",
  outline:
    "border border-espresso-900 text-espresso-900 bg-transparent hover:bg-espresso-900 hover:text-cream-50",
  outlineLight:
    "border border-cream-100/70 text-cream-50 bg-espresso-950/25 backdrop-blur-sm hover:bg-cream-50 hover:text-espresso-950",
  ghost: "text-espresso-700 bg-transparent hover:bg-cream-100",
};

const SIZE_CLASSES = {
  sm: "min-h-[40px] px-4 py-2 text-sm rounded-[10px]",
  md: "min-h-[44px] px-6 py-2.5 text-sm sm:text-[15px] rounded-[10px]",
  lg: "min-h-[50px] px-7 py-3 text-[15px] rounded-full",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
