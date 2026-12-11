import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Reusable, performance-safe cinematic background video component.
 * - Lazy-loads videos outside the hero via IntersectionObserver
 * - Serves lighter mobile MP4 on <768px viewports
 * - Respects prefers-reduced-motion (falls back to high-res local poster)
 * - Auto-pauses off-screen to preserve CPU & battery
 * - Zero layout shift: poster fills the container until video can play
 */
export function CinematicVideo({
  src,
  mobileSrc,
  poster,
  alt = "",
  eager = false,
  paused = false,
  className = "",
  posterClassName = "",
}) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [shouldLoad, setShouldLoad] = useState(eager);
  const [inView, setInView] = useState(eager);
  const [canPlay, setCanPlay] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setInView(visible);
        if (visible) {
          setShouldLoad(true);
        }
      },
      { rootMargin: "200px 0px", threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || hasError) return;

    if (paused || !inView) {
      video.pause();
    } else if (shouldLoad) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Autoplay blocked by browser policy — poster stays cleanly visible
        });
      }
    }
  }, [paused, inView, shouldLoad, prefersReducedMotion, hasError]);

  const activeSrc = isMobile && mobileSrc ? mobileSrc : src;

  return (
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      {/* Instant poster image prevents layout shift or dark flash */}
      {poster && (
        <img
          src={poster}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          fetchpriority={eager ? "high" : undefined}
          className={`absolute inset-0 h-full w-full object-cover object-center ${posterClassName}`}
        />
      )}

      {/* Autoplaying muted looping video */}
      {!prefersReducedMotion && shouldLoad && !hasError && activeSrc && (
        <video
          ref={videoRef}
          key={activeSrc}
          src={activeSrc}
          poster={poster}
          autoPlay={!paused}
          muted
          loop
          playsInline
          preload={eager ? "auto" : "metadata"}
          aria-hidden="true"
          onCanPlay={() => setCanPlay(true)}
          onError={() => setHasError(true)}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            canPlay ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
