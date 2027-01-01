# john0ogletree.github.io/video

A small video player tool at [john0ogletree.github.io/video](https://john0ogletree.github.io/video).

## In plain words

This adds easy-to-use controls to a normal video on a web page.
It uses no extra libraries and no build step. Put two files on a page, then add `data-player` to any video.
The site also has a demo page (a sample page) that shows the player at work.

## Words used here

- **HTML:** the text language that tells a browser what is on a web page. A `<video>` tag puts a video on the page.
- **Style sheet / CSS:** a file that tells a page how to look. CSS is the language used to write it.
- **Script:** a set of instructions for the browser.
- **Pixel (px):** a tiny dot on a screen.
- **Aspect ratio:** the shape of a picture, shown as its width compared with its height.
- **Fullscreen:** the video fills the whole screen.
- **Picture in picture:** a small floating video window that stays on screen while you use other pages or programs.
- **Web manifest:** a small setup file. It gives a site a name, colours, and icons, and lets a visitor add the site to a phone home screen.
- **Service worker:** a small helper that saves copies of a page and its files in the browser for offline use.
- **Local storage (`localStorage`):** a small storage box inside the browser. It keeps data on this device only, not on a server.
- **Cookie:** a small file a website can ask your browser to store so it can remember you later. **Tracking:** tools that follow what you do across sites.
- **Saved copy (cache):** the copy of files a service worker keeps for offline use.
- **Tab icon:** the small picture in a browser tab. **Home-screen icons:** the pictures on a phone's main screen. **Share card:** the picture shown when a link is shared.
- **PNG:** a common picture file type.
- **Script API:** a set of commands that another script can call.
- **API key:** a secret password that lets a page use an online service.
- **GitHub Pages:** the service that keeps the page files online.

## How to use it

Add the style sheet and the script to a page, then put `data-player` on any video:

```html
<link rel="stylesheet" href="https://john0ogletree.github.io/css/player.css">
<script src="https://john0ogletree.github.io/video/player.js" defer></script>

<video data-player src="clip.mp4" poster="poster.jpg" playsinline>
  <track kind="captions" src="captions.vtt" srclang="en" label="English" default>
</video>
```

Allow `john0ogletree.github.io/css` in the page's content security policy for styles and `john0ogletree.github.io/video` for scripts. The content security policy is a safety rule that says which sites a page may load files from.
The player makes no other request and sets no cookies.

The short code sample on the demo page links the style sheet at `https://john0ogletree.github.io/css/player.css`. The **Copy snippet** button next to the sample copies the whole sample.

## Set the size

Set `data-width` and `data-height` on the video to size the player box.
Use size values such as `320px`, `60vw`, `100vw`, or `100%`. A plain number means pixels. The plain `width` and `height` attributes also work with pixel numbers.

When you set a height, the player keeps that box and the picture fills it. The picture is cropped to fit instead of adding black bars (the style setting is `object-fit: cover`). This works for a full page cover:

```html
<video data-player data-width="100vw" data-height="100vh" src="clip.mp4" muted loop autoplay playsinline></video>
```

Without a width or height, the player fills its container width and keeps the video's shape.

The demo page has a **Preview** group under the demo player: Default, 240 × 150, Full page cover, Background video, and Glass on bright, plus Width and Height inputs.
Pick an option or type any width and height, such as `320`, `60vw`, or `100vh`, to preview that size and add the matching `data-width` and `data-height` settings to the usage sample. A plain number means pixels.
**Full page cover** fills the screen until you close the preview.
**Background video** shows the video behind the demo page content and adds `data-background` to the sample.
**Glass on bright** shows the Liquid glass theme on a bright multicolour backdrop. The demo clip sits in a square box so the frosted controls sit over the bright colour and the blur is easy to see. It sets the theme to `glass`, so the sample adds `data-theme="glass"`.
If the preview is wider than the page, it stays inside its box on the demo page.

## Background video

Add `data-background` to make the video a fixed full page background behind the page content:

```html
<video data-player data-background src="clip.mp4" poster="poster.jpg" playsinline></video>
```

The script turns off the sound, makes the video repeat, starts it playing, and hides the controls and the big play button.
The video stays fixed behind the content. The style settings are `position: fixed; inset: 0; z-index: -1` and `object-fit: cover`.
A dark shade (`--vp-scrim`, default `rgba(0, 0, 0, 0.3)`) sits over the picture. Set `--vp-scrim` in your own CSS to change or remove it.
When the device is set to reduce motion, the video does not start by itself and holds on the poster.
The player also has `setBackground(true)` or `setBackground(false)` to change the mode after it is added to a video.

## Themes

Set `data-theme` on the video to change the look:

```html
<video data-player data-theme="neon" src="clip.mp4" poster="poster.jpg" playsinline></video>
```

- `classic` — square corners and black and white controls.
- `neon` — cyan and violet colours, pill buttons, and rounded corners.
- `paper` — cream controls with dark text and an amber accent.
- `glass` — an Apple Liquid Glass feel: see-through blurred controls, bright edges, pill buttons, and a soft cyan glow.

Without `data-theme`, the player uses the default green glass look. The demo page has a **Theme** group under the player. Each choice shows the look and adds the matching `data-theme` setting to the usage sample.

## What the player does

The script finds every `video[data-player]` on the page, wraps it, and builds the controls. It turns off the browser controls and shows its own:

- Play and pause, with a big play button over the poster. Tap the picture to play or pause.
- A timeline with click or drag to jump to a point, a bar that shows the part already loaded, and keyboard control.
- Current time and length, mute, and a volume slider.
- A captions button when the video has a `captions` or `subtitles` track. It cycles off, then each track.
- Playback speed: 0.5×, 1×, 1.25×, 1.5×, and 2×.
- Picture in picture and fullscreen, when the browser has them.
- Keyboard shortcuts when the player has focus: Space or K to play or pause, left and right arrows to seek 5 seconds, Shift with the arrows for 10 seconds, up and down for volume, M for mute, F for fullscreen, C for captions, P for picture in picture, and 0 to 9 to jump to 0% to 90% of the clip.
- Background video from `data-background`: it fills the page behind the content, loops muted, and hides the controls.
- Themes from `data-theme`: `classic`, `neon`, `paper`, and `glass`.
- The shape (aspect ratio) follows the video once its size is known, so the layout does not jump. A set `data-height` keeps the box size instead, and the picture is cropped to fill it (`object-fit: cover`).

The styles in `player.css`, served from `john0ogletree.github.io/css/player.css`, are self-contained under `.vp` and do not need the shared style sheet.
Like the shared `kernel.css`, it is built from component class names: `.vp` holds the settings and themes, and `.vp-*` classes such as `.vp-controls`, `.vp-button`, or `.vp-time` style the parts that `player.js` builds.
There are no utility classes or colon-prefixed variant classes. Hover and screen-size changes use normal `:hover` and `@media` rules.
The rules stay unlayered (outside style layers), so a page's own CSS does not override the player. Text stays at 12 px or larger, and sizes scale smoothly with the player.
On small players the volume slider hides, and on very small players the time hides too, so the controls stay on one row.

The demo page also lets other scripts control the player. These commands are a script API:

- `VideoPlayer.attach(video)` adds the player to one video now.
- `VideoPlayer.scan(root)` finds and adds the player to every `video[data-player]` under `root`, or on the whole page by default.
- `VideoPlayer.detach(video)` removes the controls and puts the video back as it was.
- `VideoPlayer.attach(video).setTheme(name)` changes a player's theme after it is added to a video, with `classic`, `neon`, `paper`, `glass`, or `default`.
- `VideoPlayer.attach(video).setBackground(on)` switches background video mode on or off after it is added to a video.

## What this site is

The demo page is `index.html`, with `player.js`, `demo.js`, `sw.js`, `register.js`, and `manifest.webmanifest`.
Its page styles come from [john0ogletree.github.io/css/kernel.css](https://john0ogletree.github.io/css/kernel.css), [john0ogletree.github.io/css/video.css](https://john0ogletree.github.io/css/video.css), and [john0ogletree.github.io/css/player.css](https://john0ogletree.github.io/css/player.css). The player files themselves do not use `kernel.css` or `video.css`.
A service worker keeps the page, the player files, the shared style sheets, and the shared helper script in the browser, so the page opens with no network.
There is no build step, no ready-made code packages, no cookies, no tracking, and no API keys.

The tab icon and home-screen icons are in the `icon` repo at `john0ogletree.github.io/icon/video/`. The share card is in the `video-og` repo at `john0ogletree.github.io/video-og/og.png`.
The tab icon and home-screen icons show the J ring around a film strip with a play triangle. The tab icon follows the light or dark setting of the device. The home-screen icons stay black on white. The share card shows the mark in a white tile next to the page title.

The demo clip `demo.mp4` is 6 seconds long, 960 × 540, with captions in `demo.vtt` and the poster in `demo-poster.png`.

The footer has an About this site note, an Updated date, a **Share this page** button, and links to `john0ogletree.github.io/Link-in-bio`, the Updates page at `john0ogletree.github.io/updates`, and the privacy policy at `john0ogletree.github.io/privacy`.
The Share button uses the browser share sheet when there is one and copies the link otherwise.
The **Auto**, **Light**, and **Dark** theme buttons come from the shared helper script `https://john0ogletree.github.io/js/site.js?v=1`. The page allows `https://john0ogletree.github.io/js` in `script-src`.
The choice is stored in this browser only, in local storage under `jao-theme`, and is never sent anywhere. With no script, the page follows the device theme.
The page also loads the shared search box from `john0ogletree.github.io/search/search.embed.js`. The search box highlights matching words on the page and keeps nothing.
`404.html` is the shared not-found page.

## Share card

<img src="https://john0ogletree.github.io/video-og/og.png" width="520" alt="The share card for the page">

This is `og.png` in the `video-og` repo, 1200 × 630. It is the picture that other sites show when a link to john0ogletree.github.io/video is shared.

## Files

- `index.html` — the demo page and the usage notes.
- `player.js` — the player tool.
- `demo.js` — the preview options, Background video, Theme buttons, and Width and Height inputs on the demo page. They change the demo player and update the usage sample. It connects the **Copy snippet** button.
- `register.js` — starts the service worker.
- `sw.js` — keeps the page, the player files, the shared style sheets, and `site.js` for offline use. The page shows the work-in-progress notice under the header and in the footer. The saved copy is named `video-v33`. Change that name when the page changes in a way the old copy must not keep. The service worker asks the network for a new copy of each page file every time (`cache: "no-cache"`), so a returning browser checks for new copies instead of keeping the 10-minute saved copy from GitHub Pages. The demo page loads the player files with a version number (`?v=1.3.5`) for the same reason.
- `manifest.webmanifest` — the web manifest. It gives the site its name, colours, and icons for the home screen.
- `demo.mp4`, `demo-poster.png`, `demo.vtt` — the demo clip, its poster picture (a PNG image file), and its captions.
- `404.html` — the shared not-found page, from the `css` repo.

The page style sheet `video.css` and the player style sheet `player.css` live in the `css` repo at `john0ogletree.github.io/css/video.css` and `john0ogletree.github.io/css/player.css`.
The site has no build step and no ready-made code packages.
