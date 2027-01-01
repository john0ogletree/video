# Changelog

Notable changes to video.jao.life. Dates and times are Eastern Time (Augusta, Georgia), newest first.

## 2027-01-01

### 17:30 ET

- Add the shared search box from `search.embed.js`. It highlights matching words on the page. Bump the page cache to `video-v33`.

## 2026-12-31

### 15:17 ET

- Make the video page fill the screen width by dropping the 820 px width cap in `video.css`, update the README, and bump the cache to `video-v32`.

## 2026-12-30

### 16:31 ET

- Move the share card into the `video-og` repo, update links and README, and bump the page cache to `video-v31`.

### 14:38 ET

- Update the remaining jao.life labels and description text to use the GitHub Pages addresses, and bump the saved copy to `video-v30`.

### 13:51 ET

- Move the page to `https://john0ogletree.github.io/video/`, remove the custom domain and CNAME file, update manifest links, and bump the saved copy to `video-v29`.

### 12:47 ET

- Load icons from `icon.jao.life`, allow `icon.jao.life` in the content security policy image list, and bump the saved copy to `video-v28`.
### 12:18 ET

- Replace utility classes in the video demo page, player script, and player styles with semantic component names, and bump the saved copy to `video-v27`.

### 11:18 ET

- Remove `'unsafe-inline'` from `style-src` and `https://css.jao.life` from `connect-src` in the content security policy. Move the two inline style attributes on the Use it sample and copy status into `video.css`, and bump the saved copy to `video-v26`.

### 10:53 ET

- Make the Use it snippet link `https://css.jao.life/player.css` instead of embedding the styles, and bump the saved copy to `video-v25`.

### 10:01 ET

- Load the page style sheet `video.css` from `css.jao.life` after `kernel.css`, keep it in the service worker, and bump the saved copy to `video-v24`.

### 09:36 ET

- Load `player.css` from `css.jao.life` instead of the repo copy, update the demo snippet, copy action, service worker, content security policy, and README.

### 09:03 ET

- Restore the regular page markup, class names and cache name used with the regular style sheet, and drop the utility-only conversion fixes.

## 2026-12-29

### 23:11 ET

- Keep the badge letter spacing at 0.01em.

### 18:09 ET

- Convert the page from shared and page class names to utility classes. Update the footer, work-in-progress notice, badge, buttons, demo controls and 404 page. Bump the cache to `video-v23`, update `site.js` to `v=2` and update the README.

## 2026-12-27

### 09:50 ET

- Add the work in progress notice under the header and in the footer, bump the cache to `video-v22` and update the README.

## 2026-12-26

### 17:15 ET

- Keep the keyboard shortcut list in two columns on phones. Remove the `max-w-480:grid-template-columns-1fr` class, bump the cache to `video-v21` and update the README.

## 2026-12-24

### 18:20 ET

- Load the shared helper script from `js.jao.life` as `https://js.jao.life/site.js?v=1`, allow `https://js.jao.life` in the content security policy, bump the cache to `video-v20` and update the README.

## 2026-12-22

### 01:12 ET

- Point the Updates link in the footer and `404.html` at `updates.jao.life`, and update the Updated date to December 22, 2026.
- Bump the page cache to `video-v19`.

## 2026-12-20

### 22:05 ET

- Add the shared footer to the Video page: an About this site note, an Updated December 20, 2026 date, a Share this page button (browser share sheet, or copy the link), and links to jao.life, the Updates page and the privacy policy.
- Load the shared helper script `https://css.jao.life/site.js` and allow it in the CSP `script-src`. Its Auto, Light and Dark buttons let visitors pick a theme; the choice is saved in this browser only (`jao-theme` in local storage). Note the script, the footer and the 404 page in the README.
- Add the shared `404.html` not-found page.
- Cache `site.js` beside the shared stylesheet and bump the cache to `video-v18`.

### 06:00 ET

- New icons and share card for Video. The tab icon and app icons now show the J ring around a film strip with a play triangle, in place of the phone frame. Redraw `video/favicon.svg`, `video/favicon.ico`, `video/icon-192.png`, `video/icon-512.png`, `video/apple-touch-icon.png` and `video/og.png` in the `media` repo. The share card shows the mark in a white tile next to the title. Update the icon notes in both READMEs.

### 05:50 ET

- Add the Glass on bright preview option to the demo Preview group. It sets the Liquid glass theme, paints a bright multicolour backdrop in the player shell and player canvas, and shows the demo clip centred in a square box. The glass controls sit over the bright colour, so the frosted blur is easy to see. It adds `data-theme="glass"` to the usage snippet. Darken the glass control and button tint a little so the white icons stay easy to read on the bright backdrop. Bump the cache to `video-v17` and the demo asset queries to `?v=1.3.5`.

### 05:40 ET

- Add the `glass` theme, an Apple Liquid Glass feel. It uses frosted translucent controls with `backdrop-filter`, bright borders, pill buttons, glossy shadows, rounded corners and a soft cyan glow. Add the Liquid glass button to the demo Theme group, refresh the theme docs, bump the cache to `video-v16` and bump the demo asset queries to `?v=1.3.4`.

### 05:30 ET

- Rewrite `player.css` in the same utility-first style as `kernel.css`. `.vp` holds the tokens and the three themes. Single-purpose `.vp-*` utility classes style the markup that `player.js` builds. State, container and reduced-motion variants use colon class names such as `vp-hover:bg-hover`, `vp-max-460:hidden` and `vp-playing:opacity-0`. The rules stay unlayered, so a host page's own CSS does not override the player. Add `data-vp-theme` classic underline on `.is-on` buttons as a theme variant. Bump the cache to `video-v15` and the demo asset queries to `?v=1.3.3`.

### 05:05 ET

- Add a Copy snippet button beside the usage snippet. One tap copies the full snippet, embedded CSS included, and the button says "Copied" for two seconds. A screen reader status text reports the copy, and a fallback copy method runs when the clipboard API is not available. Update the README and bump the cache to `video-v14`.

### 05:00 ET

- Embed `player.css` in the demo usage snippet. The demo page reads the stylesheet and puts it in a `<style>` tag, so a visitor can paste the snippet into a page and go without a stylesheet link. Keep the `<link>` form when the read fails, cap the snippet height with a scroll, update the README, and bump the cache to `video-v13`.

### 03:00 ET

- Add background video mode with `data-background`. The player becomes a fixed full page layer behind the page content, fills the screen with `object-fit: cover`, loops muted with no controls, and holds on the poster when the device asks for reduced motion. Add `setBackground` to the script API, a Background video preview option on the demo page that updates the snippet and shows the video behind the page content, update the README, and bump the cache to `video-v12`.

### 02:50 ET

- Make the service worker fetch page files with `cache: "no-cache"`, and add a `?v=1.2.0` query to the demo page player files. A browser with a cached old `demo.js` or `player.css` now loads the new theme files, and the service worker cache keeps the new copies. Bump the cache to `video-v11`.

### 02:40 ET

- Add three themes from `data-theme`: `classic`, `neon` and `paper`. Move the player colors into CSS variables so each theme can change colors, corners and button shapes. Add a Theme group to the demo page that previews each skin and adds `data-theme` to the usage snippet. Add `setTheme` to the script API, update the README, and bump the cache to `video-v10`.

### 00:55 ET

- Add Width and Height inputs to the demo Preview group. Type any number or CSS length, such as `320`, `60vw` or `100vh`, to preview that size and add the matching `data-width` and `data-height` attributes to the usage snippet. The preset buttons fill the inputs, and typing `100vw` and `100vh` opens the full screen cover preview. Update the README and bump the cache to `video-v9`.

### 00:46 ET

- Add preview options under the demo player: Default, 240 × 150 and Full page cover. Each choice resizes the preview and adds the matching `data-width` and `data-height` attributes to the usage snippet. Full page cover opens a full screen preview with a close button and an Escape key shortcut. Add `demo.js`, update the README, and bump the cache to `video-v8`.

### 00:31 ET

- Let the video tag set the player size with `data-width` and `data-height`, or the plain `width` and `height` attributes. Values are CSS lengths such as `100vw` and `100vh`, or plain numbers in pixels. A set height keeps the box and fills it with `object-fit: cover`, so the video works as a full page cover. Update the demo page and README, and bump the cache to `video-v7`.

## 2026-12-19

### 23:48 ET

- Use colon responsive class names on the demo page, such as `max-w-480:grid-template-columns-1fr`. The page looks the same. Bump the cache to `video-v6`.

### 23:05 ET

- Share more duplicate utility classes in `css.jao.life/kernel.css`, so the demo page uses fewer class names and the shared stylesheet is smaller. The page looks the same. Bump the cache to `video-v5`.

### 22:08 ET

- Share duplicate utility classes in `css.jao.life/kernel.css`, so the demo page uses fewer class names and the shared stylesheet is smaller. The page looks the same. Bump the cache to `video-v4`.

### 21:49 ET

- Go back to one global utility-first stylesheet for the demo page. Remove the local `page.css` file, put the demo page styles in `css.jao.life/kernel.css` as utility classes, and keep only `player.css` as the local stylesheet. Remove `page.css` from the service worker cache and bump the cache to `video-v3`.

### 20:47 ET

- Move the demo page styles (`.page-video`) into a local `page.css` file loaded after `kernel.css`. Allow the page's own stylesheet in the content security policy and keep it in the service worker cache. Bump the cache to `video-v2`. The page looks the same.

### 20:15 ET

- Publish the vanilla video player utility at video.jao.life: `player.js` adds custom controls to any `video[data-player]` tag, and `player.css` holds the self-contained styles under `.vp`.
- Add play and pause, a big center play button, a timeline with drag and keyboard seek, time and length, mute and volume, captions, playback speed, picture in picture and fullscreen, plus keyboard shortcuts and a small script API.
- Add the demo page with a 6-second clip, its captions and poster, the usage notes and the keyboard list.
- Add the web manifest, service worker (`video-v1`), `CNAME`, README and this changelog.
- Load the tab icon, app icons and share card from `media.jao.life/video/`.
