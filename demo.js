// Demo page preview options. Each preset, or a typed width and height, resizes
// the demo player and adds the matching data-width and data-height attributes
// to the usage snippet.

(() => {
  "use strict";

  const BASE = '<link rel="stylesheet" href="https://video.jao.life/player.css">\n' +
    '<script src="https://video.jao.life/player.js" defer><\/script>\n\n';

  const PRESETS = {
    default: { width: "", height: "" },
    box: { width: "240", height: "150" },
    cover: { width: "100vw", height: "100vh" }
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

  function snippetFor(width, height, fullPage) {
    let attrs = "";
    if (width) attrs += ' data-width="' + width + '"';
    if (height) attrs += ' data-height="' + height + '"';
    if (fullPage) {
      return BASE + '<video data-player' + attrs + ' src="clip.mp4" muted loop autoplay playsinline></video>';
    }
    return BASE + '<video data-player' + attrs + ' src="clip.mp4" poster="poster.jpg" playsinline>\n' +
      '  <track kind="captions" src="captions.vtt" srclang="en" label="English" default>\n' +
      '</video>';
  }

  function init() {
    const video = document.querySelector(".demo video[data-player]");
    const code = document.getElementById("use-snippet");
    const closeBtn = document.getElementById("cover-close");
    const widthInput = document.getElementById("preview-width");
    const heightInput = document.getElementById("preview-height");
    const buttons = Array.from(document.querySelectorAll("[data-size]"));
    if (!video || !code || !closeBtn || !widthInput || !heightInput || !buttons.length) return;

    const controller = video.__vp || (window.VideoPlayer && window.VideoPlayer.attach(video));
    if (!controller || !controller.el) return;
    const wrapper = controller.el;

    // Keep a typed size that is wider than the page inside the demo shell.
    wrapper.style.maxWidth = "100%";
    closeBtn.style.position = "fixed";
    closeBtn.style.top = "max(12px, env(safe-area-inset-top))";
    closeBtn.style.right = "max(12px, env(safe-area-inset-right))";
    closeBtn.style.zIndex = "41";

    let overlay = false;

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
      const fullPage = key === "cover";
      const coverOpen = fullPage && overlay;

      widthInput.setAttribute("aria-invalid", rawWidth && !width ? "true" : "false");
      heightInput.setAttribute("aria-invalid", rawHeight && !height ? "true" : "false");

      wrapper.style.removeProperty("--vp-width");
      wrapper.style.removeProperty("--vp-height");
      wrapper.classList.remove("vp-fill");

      if (coverOpen) {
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
        closeBtn.hidden = false;
      } else {
        wrapper.style.removeProperty("position");
        wrapper.style.removeProperty("inset");
        wrapper.style.removeProperty("z-index");
        wrapper.style.removeProperty("border-radius");
        document.body.style.overflow = "";
        closeBtn.hidden = true;
      }

      for (const button of buttons) {
        button.setAttribute("aria-pressed", button.dataset.size === key ? "true" : "false");
      }
      code.textContent = snippetFor(width, height, fullPage);
    }

    function closeCover() {
      if (!overlay) return;
      overlay = false;
      render();
      const coverBtn = buttons.find((button) => button.dataset.size === "cover");
      if (coverBtn) coverBtn.focus();
    }

    for (const button of buttons) {
      button.addEventListener("click", () => {
        const key = button.dataset.size;
        const preset = PRESETS[key];
        if (!preset) return;
        widthInput.value = preset.width;
        heightInput.value = preset.height;
        overlay = key === "cover";
        render();
        if (overlay) closeBtn.focus();
      });
    }

    function onInput() {
      const wasOpen = overlay;
      const key = presetKey(widthInput.value.trim(), heightInput.value.trim());
      overlay = key === "cover";
      render();
      if (overlay && !wasOpen) closeBtn.focus();
    }

    widthInput.addEventListener("input", onInput);
    heightInput.addEventListener("input", onInput);

    closeBtn.addEventListener("click", closeCover);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeCover();
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
