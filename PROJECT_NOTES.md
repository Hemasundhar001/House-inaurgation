# Alyana Family Griha Pravesh Invitation

## Event details

- Family: Alyana Gyanu Kumar, Alyana Bhagyashree, and Alyana Purvika
- Occasion: Griha Pravesh / house inauguration
- Date: Thursday, 11 February 2027
- Event time: To be confirmed
- Home label used on the site: The Alyana Family Home
- Location clue currently available: Plus Code Q3CQ+WCF
- Full address and Google Maps link: Awaiting the family's Maps link

## Design direction

The invitation opens by default in the **Midnight Temple & Molten Gold** night theme, with a coordinated **Royal Ivory, Sacred Emerald & Champagne Gold** day theme toggle (persisted in `localStorage`). Typography pairs `Cormorant Garamond` for editorial display headings and quotes, `Allura` for the calligraphic Alyana wordmark and accents, and `Plus Jakarta Sans` for crisp UI and schedules.

The opening cover features sliding double temple doors with brass handles, a scalloped SVG mango-leaf & marigold toran, a rotating lotus mandala behind Lord Ganesha (`media/Open_Page/Ganesh1.jpg`), and a DPR-scaled petal, gold-spark, and heart burst when opened. Inside the page you'll find a scroll progress hairline, scroll-spy active navigation, an arched hero portrait with gentle parallax, an interactive brass diya lamp blessing band, an animated countdown, category-filtered room gallery with arched coming-soon placeholders and swipeable lightbox, a before/after slider (hidden automatically until photos are added), an heirloom family wall, a Google Maps venue card with `.ics` calendar export, an XSS-safe `localStorage` blessings wall with character counter, and a WhatsApp RSVP sanctuary. All animations respect `prefers-reduced-motion`.

The site is mobile-first and uses plain HTML, CSS, and JavaScript. There is no build step or framework.

## Main files

- `index.html`: invitation sections, inline SVG art (toran, mandala, brass diya), page metadata, map embed, forms, and media references
- `style.css`: design tokens, day/night themes, responsive layouts (including floating mobile bottom nav dock), and animations
- `script.js`: theme switch, ambient canvas & burst animation, interactive diya, countdown, gallery + lightbox, calendar download, guestbook, RSVP, scroll progress, and toast notifications
- `favicon.svg`: emerald & gold monogram crest
- `media/README.txt`: photo names for the home and family wall
- `media/rooms/README.txt`: photo names for the room tour

## Family photo

The supplied original is `media/Family_Pics/Family_pic.jpg` (4000 × 3000, about 8.6 MB). A web-sized copy at `media/family-main.jpg` (1600 × 1200, about 353 KB) is used on the family wall and as the hero fallback until `home-day.jpg` / `home-night.jpg` are uploaded. Keep the original as the archive copy.

## Replace these placeholders before sharing

1. Add the event time in the hero, schedule, countdown (`EVENT.date` in `script.js`), and calendar behavior.
2. Replace the sample phone number `919876543210` in `index.html` and `script.js` with the real WhatsApp and call number, digits only with country code.
3. Send the full Google Maps link. The short Plus Code alone may not identify a unique address; update the embed, directions link, and displayed venue address in `index.html` and `script.js`.
4. Upload home-day and home-night photos as `media/home-day.jpg` and `media/home-night.jpg`.
5. Add before/after photos (`media/before.jpg`, `media/after.jpg`) and any remaining family and room photos using the filenames in the media README files.
6. The Open Graph preview uses `/media/family-main.jpg` on the current Workers site. Update the domain in `index.html` if the site address changes.

## Contact and privacy behavior

The RSVP form opens WhatsApp with a URL-encoded message. The call action uses a `tel:` link. Blessings and the theme preference are stored in the visitor's browser using `localStorage`; there is no server-side guestbook. Guest-provided text is inserted as text (`textContent`), never interpreted as HTML.

## Publishing

The files in the workspace do not automatically update the public Cloudflare Workers site. Publish or redeploy the project after changes, then check the live page on a phone and desktop.
