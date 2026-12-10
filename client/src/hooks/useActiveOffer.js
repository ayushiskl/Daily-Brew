import { useEffect, useState } from "react";
import { fetchActiveOffer } from "../api/offersApi";
import { getActiveOffer, isOfferActive } from "../utils/offerDateUtils";

/**
 * Fetches the active offer from the Express /api/offers/active endpoint
 * (never hardcoding dates in React). Also supports direct `offers` prop
 * injection for isolated unit tests and deterministic date-boundary checks.
 */
export function useActiveOffer({ offersOverride, now } = {}) {
  const [offer, setOffer] = useState(() =>
    Array.isArray(offersOverride) ? getActiveOffer(offersOverride, now) : null
  );
  const [loading, setLoading] = useState(!Array.isArray(offersOverride));

  useEffect(() => {
    if (Array.isArray(offersOverride)) {
      setOffer(getActiveOffer(offersOverride, now));
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);

    const params = now
      ? { asOf: now instanceof Date ? now.toISOString() : String(now) }
      : {};

    fetchActiveOffer(params)
      .then((state) => {
        if (!active) return;
        const candidate = state?.offer || null;
        // Double-verify client-side with timezone-safe check so expired offers never render
        const evalTime = now || (state?.evaluatedAt ? new Date(state.evaluatedAt) : new Date());
        setOffer(candidate && isOfferActive(candidate, evalTime) ? candidate : null);
      })
      .catch(() => {
        if (active) setOffer(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [offersOverride, now]);

  return { offer, loading };
}
