# Kairos Cast Receiver

Static Google Cast custom receiver page for **Kairos**, the personal desk
assistant built in the private `acts/friday-desk` project.

This repository exists only to host the receiver page over HTTPS (GitHub
Pages) so it can be registered as a Custom Receiver in the Google Cast
Developer Console and loaded by Chromecast / Google TV devices.

## What it does

- Renders the Kairos dashboard (orb, clock, weather, calendar, info cards)
  on a TV or Chromecast.
- Receives dashboard state from the Kairos phone app over the Cast custom
  message namespace. The phone bridges data from the home backend; this
  page never connects to the backend directly.

## Privacy

- No data, no secrets, no tokens, no credentials in this repo or page.
- The page makes no network calls of its own besides loading the Cast
  receiver SDK. All content arrives from the paired phone during a Cast
  session and disappears when the session ends.

## Files

- `index.html` — receiver page shell
- `receiver.js` — Cast receiver SDK wiring
- `render.js` — dashboard rendering (shared with the browser dashboard)
- `styles.css` — dashboard styling
- `vercel.json` — alternate hosting config

Source of truth is `cast-receiver/` in the private friday-desk repo; this
repo is a published copy for hosting.
