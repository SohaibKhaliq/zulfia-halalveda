# Halalveda — static exact clone

Custom static rebuild (plain HTML/CSS/JS, no build step) of the Halalveda storefront,
captured 2026-12-11. Works from `file://` and any static subpath (all asset paths relative).

- Pages mirror the original URL structure as folders with `index.html`.
- All media (images, videos, Archivo 700 + Questrial 400 fonts, logo, favicon) is local
  under `assets/`. No Shopify/app/tracking/checkout code; interactions are in
  `assets/js/site.js` (cart drawer + local cart, pack selector, story steps, FAQ,
  announcement rotation, sticky bar, video tap-for-sound, search, review popup).
- Checkout: no payment backend — "Check out" opens WhatsApp (0333 5361729) with the
  cart as a cash-on-delivery order message. Accounts page is informational.
- Videos were re-encoded to max 720p (hero kept original) to keep the repo size sane;
  originals totalled ~423 MB.
