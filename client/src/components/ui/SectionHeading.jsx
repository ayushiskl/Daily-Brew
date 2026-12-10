export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  light = false,
  className = "",
}) {
  const alignClass = align === "center" ? "text-center mx-auto max-w-2xl" : "max-w-2xl";

  return (
    <div className={`${alignClass} ${className}`}>
      {eyebrow && (
        <p
          className={`text-xs font-semibold uppercase tracking-[0.16em] ${
            light ? "text-caramel-200" : "text-caramel-600"
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`mt-2.5 font-serif text-[26px] sm:text-[34px] lg:text-[40px] font-semibold leading-[1.18] tracking-[-0.015em] ${
          light ? "text-cream-50" : "text-espresso-900"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-3 text-[15px] sm:text-base leading-relaxed ${
            light ? "text-cream-100/80" : "text-espresso-muted"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
