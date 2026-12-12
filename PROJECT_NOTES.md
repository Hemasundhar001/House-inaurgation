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

The invitation uses a coordinated midnight blue, ivory, and champagne gold palette, with a calligraphic Alyana wordmark, a gold A seal, Om and rangoli details, a diya, and a light toran accent. The welcome curtain opens on tap and includes the family portrait, a short heart and confetti animation, and a welcome message. Motion is reduced when the visitor has reduced motion enabled.

The site is mobile-first and uses plain HTML, CSS, and JavaScript. There is no build step or framework.

## Main files

- `index.html`: invitation sections, page metadata, map embed, forms, and media references
- `style.css`: theme variables, responsive layouts, and visual design
- `script.js`: theme switch, countdown, photo tour, calendar download, guestbook, entrance animation, and contact links
- `favicon.svg`: browser tab mark
- `media/README.txt`: photo names for the home and family wall
- `media/rooms/README.txt`: photo names for the room tour

## Family photo

The supplied original is `media/Family_Pics/Family_pic.jpg` (4000 × 3000, about 8.6 MB). A web-sized copy at `media/family-main.jpg` (1600 × 1200, about 353 KB) is used on the welcome screen and family wall. Keep the original as the archive copy.

## Replace these placeholders before sharing

1. Add the event time in the hero, schedule, countdown, and calendar behavior.
2. Replace the sample phone number `919876543210` in `script.js` with the real WhatsApp and call number, digits only with country code.
3. Send the full Google Maps link. The short Plus Code alone may not identify a unique address; update the embed, directions link, and displayed venue address in `index.html` and `script.js`.
4. Upload home-day and home-night photos as `media/home-day.jpg` and `media/home-night.jpg`.
5. Add before/after photos and any remaining family and room photos using the filenames in the media README files.
6. The Open Graph preview now uses `/media/family-main.jpg` on the current Workers site. Update the domain in `index.html` if the site address changes.

## Contact and privacy behavior

The RSVP form opens WhatsApp with a URL-encoded message. The call action uses a `tel:` link. Blessings are stored in that visitor's browser using localStorage; there is no server-side guestbook. Guest-provided text is inserted as text, not interpreted as HTML.

## Publishing

The files in the workspace do not automatically update the public Cloudflare Workers site. Publish or redeploy the project after changes, then check the live page on a phone and desktop.

