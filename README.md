# video.jao.life

A small vanilla video player utility at [video.jao.life](https://video.jao.life). It adds custom controls to a `<video>` tag with no dependencies and no build step.

## Use it

Add the stylesheet and the script to a page, then put `data-player` on any video:

```html
<link rel="stylesheet" href="https://video.jao.life/player.css">
<script src="https://video.jao.life/player.js" defer></script>

<video data-player src="clip.mp4" poster="poster.jpg" playsinline>
  <track kind="captions" src="captions.vtt" srclang="en" label="English" default>
</video>
```

Allow `video.jao.life` in the page's content security policy for styles and scripts. The player makes no other request and sets no cookies.

The demo page snippet embeds `player.css` in a `<style>` tag, so one paste works without a stylesheet link. The Copy snippet button next to the snippet copies the whole snippet, embedded CSS included. A page that embeds the styles needs `style-src 'unsafe-inline'` in its content security policy. The linked stylesheet above also works.

## Size

Set `data-width` and `data-height` on the video to size the player box. Use CSS lengths such as `320px`, `60vw`, `100vw` or `100%`; a plain number is pixels. The plain `width` and `height` attributes also work with pixel numbers.

When you set a height, the player keeps that box and the picture fills it with `object-fit: cover`. It crops the picture instead of adding black bars. This works for a full page cover:

```html
<video data-player data-width="100vw" data-height="100vh" src="clip.mp4" muted loop autoplay playsinline></video>
```

Without a width or height, the player fills its container width and keeps the video aspect ratio.

The demo page has a Preview group under the demo player: Default, 240 × 150, Full page cover, Background video and Glass on bright, plus Width and Height inputs. Pick an option or type any width and height, such as `320`, `60vw` or `100vh`, to preview that size and add the matching `data-width` and `data-height` attributes to the usage snippet. A plain number is pixels. Full page cover fills the screen until you close the preview. Background video shows the video behind the demo page content and adds `data-background` to the snippet. Glass on bright shows the Liquid glass theme on a bright multicolour backdrop, with the demo clip centred in a square box so the frosted controls sit over the bright colour and the blur is easy to see. It sets the theme to `glass`, so the snippet adds `data-theme="glass"`. The demo preview keeps a width that is wider than the page inside the demo shell.

## Background video

Add `data-background` to make the video a fixed full page background behind the page content:

```html
<video data-player data-background src="clip.mp4" poster="poster.jpg" playsinline></video>
```

The script mutes the video, makes it loop, starts playback and hides the controls and the big play button. The layer uses `position: fixed; inset: 0; z-index: -1` and `object-fit: cover`. A dark shade (`--vp-scrim`, default `rgba(0, 0, 0, 0.3)`) sits over the picture; set `--vp-scrim` in your own CSS to change or remove it. When the device asks for reduced motion, the video does not autoplay and holds on the poster. The API also has `setBackground(true)` or `setBackground(false)` to change the mode after attach.

## Themes

Set `data-theme` on the video to change the look:

```html
<video data-player data-theme="neon" src="clip.mp4" poster="poster.jpg" playsinline></video>
```

- `classic` — square corners and black and white controls.
- `neon` — cyan and violet colors with pill buttons and rounded corners.
- `paper` — cream controls with dark text and an amber accent.
- `glass` — an Apple Liquid Glass feel: frosted translucent controls, bright edges, pill buttons and a soft cyan glow.

Without `data-theme`, the player uses the default green glass look. The demo page has a Theme group under the player; each choice previews the skin and adds the matching `data-theme` attribute to the usage snippet.

## What it does

The script finds every `video[data-player]` on the page, wraps it, and builds the controls. It turns off the browser controls and shows its own:

- Play and pause, with a big play button over the poster. Tap the picture to play or pause.
- A timeline with click or drag to seek, a buffered bar and a keyboard step.
- Current time and length, mute and a volume slider.
- A captions button when the video has a `captions` or `subtitles` track. It cycles off, then each track.
- Playback speed: 0.5×, 1×, 1.25×, 1.5× and 2×.
- Picture in picture and fullscreen, when the browser has them.
- Keyboard shortcuts when the player has focus: Space or K to play or pause, arrow left and right to seek 5 seconds, Shift with the arrows for 10 seconds, up and down for volume, M for mute, F for fullscreen, C for captions, P for picture in picture, and 0 to 9 to jump to 0% to 90% of the clip.
- Background video from `data-background`: it fills the page behind the content, loops muted and hides the controls.
- Themes from `data-theme`: `classic`, `neon`, `paper` and `glass`.
- An aspect ratio that follows the video once its size is known, so the layout does not jump. A set `data-height` keeps the box size instead, and the picture fills it with `object-fit: cover`.

The styles in `player.css` are self-contained under `.vp` and do not need the shared stylesheet. Like the shared `kernel.css`, it is a utility-first file: `.vp` holds the tokens and themes, and single-purpose `.vp-*` utility classes style the markup that `player.js` builds. State, container and reduced-motion variants use colon class names such as `vp-hover:bg-hover` and `vp-max-460:hidden`. The rules stay unlayered, so a host page's own CSS does not override the player. They keep a 12 px text floor, fluid sizes and no `clamp()`. On small players the volume slider hides, and on very small players the time hides too, so the controls stay on one row.

The demo page also has a script API:

- `VideoPlayer.attach(video)` adds the player to one video now.
- `VideoPlayer.scan(root)` finds and attaches every `video[data-player]` under `root`, or the whole page by default.
- `VideoPlayer.detach(video)` removes the controls and puts the video back as it was.
- `VideoPlayer.attach(video).setTheme(name)` changes a player's theme after attach, with `classic`, `neon`, `paper`, `glass` or `default`.
- `VideoPlayer.attach(video).setBackground(on)` switches background video mode on or off after attach.

## What this is

The demo page is `index.html`, with `player.js`, `player.css`, `demo.js`, `sw.js`, `register.js` and `manifest.webmanifest`. Its page styles come from the shared stylesheet at [css.jao.life/kernel.css](https://css.jao.life/kernel.css), with the demo page styles (`.page-video`) as utility classes on the page elements. The player files themselves do not use that stylesheet. A service worker keeps the page, the player files, the shared stylesheet and the shared helper script in the browser, so the page opens with no network. There is no build step, no npm, no cookies, no tracking and no API keys.

The tab icon, app icons and share card are in the `media` repo, served at `media.jao.life`, at `video/favicon.svg`, `video/favicon.ico`, `video/icon-192.png`, `video/icon-512.png`, `video/apple-touch-icon.png` and `video/og.png`. The tab icon and app icons show the J ring around a film strip with a play triangle. The SVG tab icon follows the light or dark setting of the device; the app icons stay black on white. The share card shows the mark in a white tile next to the page title.

The demo clip `demo.mp4` is 6 seconds long, 960 × 540, with the captions in `demo.vtt` and the poster in `demo-poster.png`.

The footer has an About this site note, an Updated date, a Share this page button and links to `jao.life`, the Updates page at `updates.jao.life` and the privacy policy at `privacy.jao.life`. The Share button uses the browser share sheet when there is one and copies the link otherwise. The Auto, Light and Dark theme buttons come from the shared helper script `https://js.jao.life/site.js?v=1`; the page allows `https://js.jao.life` in `script-src`. The choice is stored in this browser only, under `jao-theme` in local storage, and is never sent anywhere. With no script the page follows the device theme. `404.html` is the shared not-found page.

## Share card

<img src="https://media.jao.life/video/og.png" width="520" alt="The share card for the page">

This is `video/og.png` in the `media` repo, 1200 × 630. It is the image that other sites show when a link to video.jao.life is shared.

## Files

- `index.html` — the demo page and the usage notes.
- `player.js` — the player utility.
- `player.css` — the player utility-first styles, self-contained under `.vp`.
- `demo.js` — the preview options, Background video, Theme buttons and Width and Height inputs on the demo page: they change the demo player and update the usage snippet. It reads `player.css`, embeds the styles inline in the snippet, and wires the Copy snippet button.
- `register.js` — registers the service worker.
- `sw.js` — keeps the page, the player files, the shared stylesheet and `site.js` for offline use. The page shows the work in progress notice under the header and in the footer. The cache is named `video-v22`; change that name when the page changes in a way the old copy must not keep. The service worker fetches the page files with `cache: "no-cache"`, so a returning browser checks for new copies instead of keeping the 10 minute cache from GitHub Pages. The demo page links the player files with a `?v=1.3.5` query for the same reason.
- `manifest.webmanifest` — the name, colours and icons used when the page is added to a home screen.
- `demo.mp4`, `demo-poster.png`, `demo.vtt` — the demo clip, its poster and its captions.
- `404.html` — the shared not-found page, from the `css` repo.
- `CNAME` — the subdomain name for GitHub Pages.

The sites have no build step and no npm.
