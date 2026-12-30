// Demo page preview options. Each preset, or a typed width and height, resizes
// the demo player. Background video makes it a page background. Each choice
// updates the usage snippet. The copy button copies the full snippet, embedded
// CSS included.

(() => {
  "use strict";

  const SCRIPT = '<script src="https://video.jao.life/player.js" defer><\/script>';
  let cssText = "";

  // Embed player.css in a style tag so one paste works with no stylesheet link.
  function base() {
    const style = cssText
      ? "<style>\n" + cssText + "\n</style>\n"
      : '<link rel="stylesheet" href="https://css.jao.life/player.css">\n';
    return style + SCRIPT + "\n\n";
  }

  const PRESETS = {
    default: { width: "", height: "" },
    box: { width: "240", height: "150" },
    cover: { width: "100vw", height: "100vh" }
  };

  // Bright backdrop for the Glass on bright preview; the frosted controls blur it.
  const BRIGHT_BG = "radial-gradient(circle at 12% 18%, #fff2a8 0%, transparent 42%), " +
    "radial-gradient(circle at 88% 16%, #7fd8ff 0%, transparent 46%), " +
    "radial-gradient(circle at 14% 86%, #ff9fc7 0%, transparent 48%), " +
    "radial-gradient(circle at 86% 84%, #ffbe73 0%, transparent 50%), " +
    "linear-gradient(135deg, #c7f0ff, #ffe4ec 55%, #e6d4ff)";

  const THEMES = {
    default: "",
    classic: "classic",
    neon: "neon",
    paper: "paper",
    glass: "glass"
  };

  function cssSize(value) {
    return /^\d+(?:\.\d+)?$/.test(value) ? value + "px" : value;
  }

  function validSize(value) {
    if (!value) return "";
    if (window.CSS && CSS.supports) {
      try {
        return CSS.supports("width", cssSize(value)) ? value : "";
      } catch (error) {
        return value;
      }
    }
    return value;
  }

  function presetKey(width, height) {
    for (const key of Object.keys(PRESETS)) {
      const preset = PRESETS[key];
      if (preset.width === width && preset.height === height) return key;
    }
    return "";
  }

  function snippetFor(width, height, fullPage, theme, background) {
    if (background) {
      let attrs = " data-background";
      if (theme) attrs += ' data-theme="' + theme + '"';
      return base() + '<video data-player' + attrs + ' src="clip.mp4" muted loop autoplay playsinline></video>';
    }
    let attrs = "";
    if (width) attrs += ' data-width="' + width + '"';
    if (height) attrs += ' data-height="' + height + '"';
    if (theme) attrs += ' data-theme="' + theme + '"';
    if (fullPage) {
      return base() + '<video data-player' + attrs + ' src="clip.mp4" muted loop autoplay playsinline></video>';
    }
    return base() + '<video data-player' + attrs + ' src="clip.mp4" poster="poster.jpg" playsinline>\n' +
      '  <track kind="captions" src="captions.vtt" srclang="en" label="English" default>\n' +
      '</video>';
  }

  function init() {
    const video = document.querySelector(".demo video[data-player]");
    const code = document.getElementById("use-snippet");
    const closeBtn = document.getElementById("cover-close");
    const copyBtn = document.getElementById("copy-snippet");
    const copyStatus = document.getElementById("copy-status");
    const widthInput = document.getElementById("preview-width");
    const heightInput = document.getElementById("preview-height");
    const buttons = Array.from(document.querySelectorAll("[data-size]"));
    const themeButtons = Array.from(document.querySelectorAll("button[data-theme]"));
    const shell = video ? video.closest(".player-shell") : null;
    if (!video || !code || !closeBtn || !copyBtn || !copyStatus || !widthInput || !heightInput || !buttons.length || !themeButtons.length) return;

    const controller = video.__vp || (window.VideoPlayer && window.VideoPlayer.attach(video));
    if (!controller || !controller.el) return;
    const wrapper = controller.el;
    const lightQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;

    // Keep a typed size that is wider than the page inside the demo shell.
    wrapper.style.maxWidth = "100%";
    closeBtn.style.position = "fixed";
    closeBtn.style.top = "max(12px, env(safe-area-inset-top))";
    closeBtn.style.right = "max(12px, env(safe-area-inset-right))";
    closeBtn.style.zIndex = "41";

    let overlay = false;
    let background = false;
    let bright = false;
    let theme = "";

    function restoreAspect() {
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        wrapper.style.aspectRatio = video.videoWidth + " / " + video.videoHeight;
      } else {
        wrapper.style.removeProperty("aspect-ratio");
      }
    }

    function render() {
      const rawWidth = widthInput.value.trim();
      const rawHeight = heightInput.value.trim();
      const width = validSize(rawWidth);
      const height = validSize(rawHeight);
      const key = presetKey(rawWidth, rawHeight);
      const fullPage = !background && key === "cover";
      const coverOpen = fullPage && overlay;

      widthInput.disabled = background;
      heightInput.disabled = background;
      widthInput.setAttribute("aria-invalid", rawWidth && !width ? "true" : "false");
      heightInput.setAttribute("aria-invalid", rawHeight && !height ? "true" : "false");

      if (controller.setBackground) controller.setBackground(background);

      wrapper.style.removeProperty("--vp-width");
      wrapper.style.removeProperty("--vp-height");
      wrapper.classList.remove("vp-fill");
      if (!bright) wrapper.style.removeProperty("--vp-canvas");

      if (background) {
        wrapper.style.removeProperty("aspect-ratio");
      } else if (bright) {
        wrapper.style.aspectRatio = "1 / 1";
        wrapper.style.setProperty("--vp-canvas", BRIGHT_BG);
      } else if (coverOpen) {
        wrapper.style.setProperty("--vp-width", cssSize(width));
        wrapper.style.setProperty("--vp-height", cssSize(height));
        wrapper.classList.add("vp-fill");
        wrapper.style.removeProperty("aspect-ratio");
      } else if (!fullPage && (width || height)) {
        if (width) wrapper.style.setProperty("--vp-width", cssSize(width));
        if (height) {
          wrapper.style.setProperty("--vp-height", cssSize(height));
          wrapper.classList.add("vp-fill");
          wrapper.style.removeProperty("aspect-ratio");
        } else {
          restoreAspect();
        }
      } else {
        restoreAspect();
      }

      if (coverOpen) {
        wrapper.style.position = "fixed";
        wrapper.style.inset = "0";
        wrapper.style.zIndex = "40";
        wrapper.style.borderRadius = "0";
        document.body.style.overflow = "hidden";
      } else {
        wrapper.style.removeProperty("position");
        wrapper.style.removeProperty("inset");
        wrapper.style.removeProperty("z-index");
        wrapper.style.removeProperty("border-radius");
        document.body.style.overflow = "";
      }

      // On a light page, veil the video lightly so dark page text stays easy to read.
      if (background) {
        const light = !lightQuery || lightQuery.matches;
        wrapper.style.setProperty("--vp-scrim", light ? "rgba(243, 246, 240, 0.8)" : "rgba(11, 13, 12, 0.64)");
      } else {
        wrapper.style.removeProperty("--vp-scrim");
      }

      // Keep the background layer rendered while removing the empty shell box.
      // On the bright preview, the shell shows the bright backdrop around the player.
      if (shell) {
        shell.style.display = background ? "contents" : "";
        shell.style.background = bright ? BRIGHT_BG : "";
      }

      const open = coverOpen || background;
      closeBtn.hidden = !open;
      closeBtn.textContent = background ? "Close background preview" : "Close full page preview";

      for (const button of buttons) {
        const active = bright
          ? button.dataset.size === "glass"
          : background ? button.dataset.size === "background" : button.dataset.size === key;
        button.setAttribute("aria-pressed", active ? "true" : "false");
      }
      for (const button of themeButtons) {
        button.setAttribute("aria-pressed", button.dataset.theme === (theme || "default") ? "true" : "false");
      }
      code.textContent = snippetFor(width, height, fullPage, theme, background);
    }

    function closePreview() {
      if (background) {
        background = false;
        render();
        const btn = buttons.find((button) => button.dataset.size === "background");
        if (btn) btn.focus();
        return;
      }
      if (!overlay) return;
      overlay = false;
      render();
      const coverBtn = buttons.find((button) => button.dataset.size === "cover");
      if (coverBtn) coverBtn.focus();
    }

    for (const button of buttons) {
      button.addEventListener("click", () => {
        const key = button.dataset.size;
        if (key === "background") {
          bright = false;
          background = true;
          overlay = false;
          render();
          return;
        }
        if (key === "glass") {
          bright = true;
          background = false;
          overlay = false;
          widthInput.value = "";
          heightInput.value = "";
          theme = THEMES.glass;
          if (controller.setTheme) controller.setTheme(theme);
          render();
          return;
        }
        const preset = PRESETS[key];
        if (!preset) return;
        bright = false;
        background = false;
        widthInput.value = preset.width;
        heightInput.value = preset.height;
        overlay = key === "cover";
        render();
        if (overlay) closeBtn.focus();
      });
    }

    function onInput() {
      bright = false;
      background = false;
      const wasOpen = overlay;
      const key = presetKey(widthInput.value.trim(), heightInput.value.trim());
      overlay = key === "cover";
      render();
      if (overlay && !wasOpen) closeBtn.focus();
    }

    for (const button of themeButtons) {
      button.addEventListener("click", () => {
        const key = button.dataset.theme;
        if (!(key in THEMES)) return;
        if (bright && key !== "glass") bright = false;
        theme = THEMES[key];
        if (controller.setTheme) controller.setTheme(theme);
        render();
      });
    }

    widthInput.addEventListener("input", onInput);
    heightInput.addEventListener("input", onInput);

    closeBtn.addEventListener("click", closePreview);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closePreview();
    });

    let copyTimer = 0;

    function legacyCopy() {
      const selection = window.getSelection();
      if (!selection) return false;
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (error) {}
      selection.removeAllRanges();
      return ok;
    }

    function copyDone(ok) {
      clearTimeout(copyTimer);
      copyBtn.textContent = ok ? "Copied" : "Could not copy";
      copyStatus.textContent = ok ? "Snippet copied" : "Could not copy. Select the snippet and copy it.";
      copyTimer = setTimeout(() => {
        copyBtn.textContent = "Copy snippet";
        copyStatus.textContent = "";
      }, 2000);
    }

    copyBtn.addEventListener("click", () => {
      const text = code.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
          .then(() => copyDone(true))
          .catch(() => copyDone(legacyCopy()));
      } else {
        copyDone(legacyCopy());
      }
    });

    render();

    fetch("https://css.jao.life/player.css", { cache: "no-cache" })
      .then((response) => (response.ok ? response.text() : ""))
      .then((text) => {
        if (!text.trim()) return;
        cssText = text.trim();
        render();
      })
      .catch(() => {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
