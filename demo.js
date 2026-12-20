// Demo page preview options. Each option resizes the demo player and adds
// the matching data-width and data-height attributes to the usage snippet.

(() => {
  "use strict";

  const BASE = '<link rel="stylesheet" href="https://video.jao.life/player.css">\n' +
    '<script src="https://video.jao.life/player.js" defer><\/script>\n\n';

  const SIZES = {
    default: { width: "", height: "", cover: false },
    box: { width: "240", height: "150", cover: false },
    cover: { width: "100vw", height: "100vh", cover: true }
  };

  function cssSize(value) {
    return /^\d+(?:\.\d+)?$/.test(value) ? value + "px" : value;
  }

  function snippetFor(size) {
    let attrs = "";
    if (size.width) attrs += ' data-width="' + size.width + '"';
    if (size.height) attrs += ' data-height="' + size.height + '"';
    if (size.cover) {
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
    const buttons = Array.from(document.querySelectorAll("[data-size]"));
    if (!video || !code || !closeBtn || !buttons.length) return;

    const controller = video.__vp || (window.VideoPlayer && window.VideoPlayer.attach(video));
    if (!controller || !controller.el) return;
    const wrapper = controller.el;

    closeBtn.style.position = "fixed";
    closeBtn.style.top = "max(12px, env(safe-area-inset-top))";
    closeBtn.style.right = "max(12px, env(safe-area-inset-right))";
    closeBtn.style.zIndex = "41";

    let selected = "default";
    let overlay = false;

    function restoreAspect() {
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        wrapper.style.aspectRatio = video.videoWidth + " / " + video.videoHeight;
      } else {
        wrapper.style.removeProperty("aspect-ratio");
      }
    }

    function render() {
      const size = SIZES[selected] || SIZES.default;
      const coverOpen = size.cover && overlay;

      wrapper.style.removeProperty("--vp-width");
      wrapper.style.removeProperty("--vp-height");
      wrapper.classList.remove("vp-fill");

      if (coverOpen) {
        wrapper.style.setProperty("--vp-width", cssSize(size.width));
        wrapper.style.setProperty("--vp-height", cssSize(size.height));
        wrapper.classList.add("vp-fill");
        wrapper.style.removeProperty("aspect-ratio");
      } else if (!size.cover && size.width) {
        wrapper.style.setProperty("--vp-width", cssSize(size.width));
        if (size.height) {
          wrapper.style.setProperty("--vp-height", cssSize(size.height));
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
        button.setAttribute("aria-pressed", button.dataset.size === selected ? "true" : "false");
      }
      code.textContent = snippetFor(size);
    }

    function closeCover() {
      if (selected !== "cover" || !overlay) return;
      overlay = false;
      render();
      const coverBtn = buttons.find((button) => button.dataset.size === "cover");
      if (coverBtn) coverBtn.focus();
    }

    for (const button of buttons) {
      button.addEventListener("click", () => {
        const key = button.dataset.size;
        if (!SIZES[key]) return;
        selected = key;
        overlay = key === "cover";
        render();
        if (overlay) closeBtn.focus();
      });
    }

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
