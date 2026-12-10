import heroColdBrew from "./images/hero-cold-brew.jpg";
import classicColdBrew from "./images/product-classic-cold-brew.jpg";
import hazelnutColdBrew from "./images/product-hazelnut-cold-brew.jpg";
import arabicaBeans from "./images/product-arabica-beans.jpg";
import instantCoffee from "./images/product-instant-coffee.jpg";
import brandStoryRoastery from "./images/brand-story-roastery.jpg";
import brewingExperience from "./images/brewing-experience.jpg";

export const COFFEE_IMAGES = {
  heroColdBrew,
  classicColdBrew,
  hazelnutColdBrew,
  arabicaBeans,
  instantCoffee,
  brandStoryRoastery,
  brewingExperience,
};

export const COFFEE_FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" fill="none">
      <rect width="400" height="500" fill="#F3E9DC"/>
      <circle cx="200" cy="220" r="56" fill="#E6D8C7"/>
      <path d="M200 184c-20 26-28 42-28 54a28 28 0 0 0 56 0c0-12-8-28-28-54z" fill="#4A2F20"/>
      <text x="200" y="316" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#1E120C">Daily Brew</text>
    </svg>`
  );

export function resolveCoffeeImage(imageKeyOrUrl) {
  if (!imageKeyOrUrl) return COFFEE_FALLBACK_SVG;
  if (COFFEE_IMAGES[imageKeyOrUrl]) return COFFEE_IMAGES[imageKeyOrUrl];
  return imageKeyOrUrl;
}
