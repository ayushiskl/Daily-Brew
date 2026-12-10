import { useEffect, useRef, useState } from "react";
import { COFFEE_FALLBACK_SVG } from "../../assets/images";

export function CoffeeImage({
  src,
  alt,
  className = "",
  containerClassName = "",
  priority = false,
}) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState(src || COFFEE_FALLBACK_SVG);

  useEffect(() => {
    setImgSrc(src || COFFEE_FALLBACK_SVG);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-cream-100 ${containerClassName}`}>
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-cream-100 via-beige-200/70 to-cream-100"
          aria-hidden="true"
        />
      )}
      <img
        ref={imgRef}
        src={imgSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchpriority={priority ? "high" : "auto"}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setImgSrc(COFFEE_FALLBACK_SVG);
          setLoaded(true);
        }}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        } ${className}`}
      />
    </div>
  );
}
