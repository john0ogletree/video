// Vanilla video player. Adds custom controls to any <video data-player>.
// No dependencies. Public API: window.VideoPlayer.attach(video), .scan(), .detach(video).

(() => {
  "use strict";

  const ICONS = {
    play: '<svg class="vp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    pause: '<svg class="vp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    volume: '<svg class="vp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    muted: '<svg class="vp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    pip: '<svg class="vp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="12" y="11" width="7" height="5" rx="1" fill="currentColor"/></svg>',
    fullscreen: '<svg class="vp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    exitFullscreen: '<svg class="vp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bigPlay: '<svg class="vp-big-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6.5v11l9-5.5z" fill="currentColor"/></svg>'
  };

  const SPEEDS = [0.5, 1, 1.25, 1.5, 2];
  const THEMES = ["classic", "neon", "paper", "glass"];

  function readTheme(video) {
    const raw = (video.getAttribute("data-theme") || "").trim().toLowerCase();
    return THEMES.indexOf(raw) !== -1 ? raw : "";
  }

  function applyTheme(wrapper, name) {
    if (name) wrapper.setAttribute("data-vp-theme", name);
    else wrapper.removeAttribute("data-vp-theme");
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) seconds = 0;
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = h > 0 && m < 10 ? "0" + m : String(m);
    const ss = s < 10 ? "0" + s : String(s);
    return h > 0 ? h + ":" + mm + ":" + ss : mm + ":" + ss;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // A plain number is pixels. Any other value stays as a CSS length.
  function readSize(video, dataName, attrName) {
    const raw = (video.getAttribute(dataName) || video.getAttribute(attrName) || "").trim();
    if (!raw) return "";
    return /^\d+(?:\.\d+)?$/.test(raw) ? raw + "px" : raw;
  }

  function seekableEnd(video) {
    const d = video.duration;
    return isFinite(d) && d > 0 ? d : 0;
  }

  function captionTracks(video) {
    return Array.from(video.textTracks || []).filter(
      (t) => t.kind === "captions" || t.kind === "subtitles"
    );
  }

  const VIDEO_CLASSES = ["vp-video"];

  function button(className, label, inner) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "vp-btn " + className;
    el.setAttribute("aria-label", label);
    el.title = label;
    el.innerHTML = inner;
    return el;
  }

  function attach(video) {
    if (!video || video.__vp) return video && video.__vp;
    if (video.tagName !== "VIDEO") return null;

    const background = video.hasAttribute("data-background");

    const wrapper = document.createElement("div");
    wrapper.className = "vp";
    let theme = readTheme(video);
    applyTheme(wrapper, theme);
    wrapper.tabIndex = 0;
    wrapper.setAttribute("role", "region");
    wrapper.setAttribute("aria-label", video.getAttribute("aria-label") || "Video player");

    // Size from data-width and data-height, or plain width and height attributes.
    const width = readSize(video, "data-width", "width");
    const height = readSize(video, "data-height", "height");
    if (width) wrapper.style.setProperty("--vp-width", width);
    if (height) {
      wrapper.style.setProperty("--vp-height", height);
      wrapper.classList.add("vp-fill");
    }

    video.parentNode.insertBefore(wrapper, video);
    wrapper.appendChild(video);

    video.controls = false;
    video.removeAttribute("controls");
    if (!video.hasAttribute("playsinline")) video.setAttribute("playsinline", "");
    if (!video.hasAttribute("preload")) video.setAttribute("preload", "metadata");
    video.classList.add(...VIDEO_CLASSES);

    // Big center play button, shown while the video is paused.
    const bigPlay = document.createElement("button");
    bigPlay.type = "button";
    bigPlay.className = "vp-big";
    bigPlay.setAttribute("aria-label", "Play");
    bigPlay.innerHTML = ICONS.bigPlay;
    wrapper.appendChild(bigPlay);

    // Bottom control bar.
    const controls = document.createElement("div");
    controls.className = "vp-controls";

    const progress = document.createElement("div");
    progress.className = "vp-progress";
    progress.setAttribute("role", "slider");
    progress.setAttribute("tabindex", "0");
    progress.setAttribute("aria-label", "Seek");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    progress.setAttribute("aria-valuenow", "0");
    progress.setAttribute("aria-valuetext", "0:00 of 0:00");
    progress.innerHTML =
      '<div class="vp-track">' +
      '<div class="vp-buffer"></div>' +
      '<div class="vp-played">' +
      '<span class="vp-thumb"></span></div></div>';
    const bufferEl = progress.querySelector(".vp-buffer");
    const playedEl = progress.querySelector(".vp-played");

    const bar = document.createElement("div");
    bar.className = "vp-bar";

    const playBtn = button("vp-play", "Play", ICONS.play);
    const timeEl = document.createElement("span");
    timeEl.className = "vp-time";
    timeEl.setAttribute("aria-live", "off");
    timeEl.innerHTML = '<span class="vp-cur">0:00</span> / <span class="vp-dur">0:00</span>';
    const curEl = timeEl.querySelector(".vp-cur");
    const durEl = timeEl.querySelector(".vp-dur");

    const volumeGroup = document.createElement("div");
    volumeGroup.className = "vp-volume";
    const muteBtn = button("vp-mute", "Mute", ICONS.volume);
    const volumeInput = document.createElement("input");
    volumeInput.type = "range";
    volumeInput.className = "vp-volume-range";
    volumeInput.min = "0";
    volumeInput.max = "1";
    volumeInput.step = "0.05";
    volumeInput.value = "1";
    volumeInput.setAttribute("aria-label", "Volume");
    volumeGroup.appendChild(muteBtn);
    volumeGroup.appendChild(volumeInput);

    const spacer = document.createElement("span");
    spacer.className = "vp-spacer";

    const ccBtn = button("vp-cc", "Captions", "CC");
    ccBtn.setAttribute("aria-pressed", "false");
    ccBtn.hidden = true;

    const speedBtn = button("vp-speed", "Playback speed", "1×");

    const pipBtn = button("vp-pip", "Picture in picture", ICONS.pip);
    if (!document.pictureInPictureEnabled || video.disablePictureInPicture) pipBtn.hidden = true;

    const fsBtn = button("vp-fs", "Fullscreen", ICONS.fullscreen);

    bar.appendChild(playBtn);
    bar.appendChild(timeEl);
    bar.appendChild(volumeGroup);
    bar.appendChild(spacer);
    bar.appendChild(ccBtn);
    bar.appendChild(speedBtn);
    bar.appendChild(pipBtn);
    bar.appendChild(fsBtn);

    controls.appendChild(progress);
    controls.appendChild(bar);
    wrapper.appendChild(controls);

    let lastVolume = video.volume > 0 ? video.volume : 1;
    let dragging = false;
    let wasPlaying = false;
    let backgroundOn = false;
    let backgroundSaved = null;

    // Background mode: fixed full page video behind content, muted, looped and
    // without controls. Respect reduced motion by holding on the poster.
    function setBackground(on) {
      on = Boolean(on);
      if (on === backgroundOn) return backgroundOn;
      backgroundOn = on;
      if (on) {
        backgroundSaved = {
          muted: video.muted,
          loop: video.loop,
          autoplay: video.autoplay,
          playing: !video.paused && !video.ended
        };
        wrapper.classList.add("vp-background");
        wrapper.removeAttribute("role");
        wrapper.removeAttribute("aria-label");
        wrapper.setAttribute("aria-hidden", "true");
        wrapper.tabIndex = -1;
        video.muted = true;
        video.loop = true;
        video.setAttribute("playsinline", "");
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) {
          video.autoplay = false;
          video.pause();
        } else {
          video.autoplay = true;
          const p = video.play();
          if (p && p.catch) p.catch(() => {});
        }
      } else {
        wrapper.classList.remove("vp-background");
        wrapper.setAttribute("role", "region");
        wrapper.setAttribute("aria-label", video.getAttribute("aria-label") || "Video player");
        wrapper.removeAttribute("aria-hidden");
        wrapper.tabIndex = 0;
        const saved = backgroundSaved;
        backgroundSaved = null;
        if (saved) {
          video.muted = saved.muted;
          video.loop = saved.loop;
          video.autoplay = saved.autoplay;
          if (saved.playing) {
            const p = video.play();
            if (p && p.catch) p.catch(() => {});
          } else {
            video.pause();
          }
        }
      }
      syncAll();
      return backgroundOn;
    }

    // --- state sync ---

    function updatePlayState() {
      const paused = video.paused || video.ended;
      wrapper.classList.toggle("is-playing", !paused);
      wrapper.classList.toggle("is-paused", paused);
      wrapper.classList.toggle("is-ended", video.ended);
      playBtn.innerHTML = paused ? ICONS.play : ICONS.pause;
      playBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
      playBtn.title = paused ? "Play" : "Pause";
      bigPlay.setAttribute("aria-label", paused ? "Play" : "Pause");
    }

    function updateTime() {
      const dur = seekableEnd(video);
      curEl.textContent = formatTime(video.currentTime);
      durEl.textContent = formatTime(dur);
      const ratio = dur > 0 ? clamp(video.currentTime / dur, 0, 1) : 0;
      playedEl.style.width = (ratio * 100).toFixed(3) + "%";
      progress.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      progress.setAttribute("aria-valuetext", formatTime(video.currentTime) + " of " + formatTime(dur));
    }

    function updateBuffer() {
      const dur = seekableEnd(video);
      let end = 0;
      const ranges = video.buffered;
      if (dur > 0 && ranges && ranges.length) {
        for (let i = 0; i < ranges.length; i++) {
          if (ranges.start(i) <= video.currentTime + 0.5) end = Math.max(end, ranges.end(i));
        }
      }
      bufferEl.style.width = (dur > 0 ? clamp(end / dur, 0, 1) * 100 : 0).toFixed(3) + "%";
    }

    function updateVolume() {
      const muted = video.muted || video.volume === 0;
      wrapper.classList.toggle("is-muted", muted);
      muteBtn.innerHTML = muted ? ICONS.muted : ICONS.volume;
      muteBtn.setAttribute("aria-label", muted ? "Unmute" : "Mute");
      muteBtn.title = muted ? "Unmute" : "Mute";
      volumeInput.value = String(video.muted ? 0 : video.volume);
      volumeInput.style.setProperty("--vp-vol", (video.muted ? 0 : video.volume) * 100 + "%");
      volumeInput.setAttribute("aria-valuetext", Math.round((video.muted ? 0 : video.volume) * 100) + "%");
    }

    function updateCaptions() {
      const tracks = captionTracks(video);
      ccBtn.hidden = tracks.length === 0;
      const showing = tracks.some((t) => t.mode === "showing");
      ccBtn.classList.toggle("is-on", showing);
      ccBtn.setAttribute("aria-pressed", showing ? "true" : "false");
    }

    function updateSpeed() {
      const rate = video.playbackRate;
      const label = (Number.isInteger(rate) ? String(rate) : String(rate)) + "×";
      speedBtn.textContent = label;
      speedBtn.setAttribute("aria-label", "Playback speed " + label);
      speedBtn.title = "Playback speed " + label;
      speedBtn.classList.toggle("is-on", rate !== 1);
    }

    function updatePip() {
      const active = document.pictureInPictureElement === video;
      pipBtn.classList.toggle("is-on", active);
      pipBtn.setAttribute("aria-label", active ? "Exit picture in picture" : "Picture in picture");
      pipBtn.title = active ? "Exit picture in picture" : "Picture in picture";
    }

    function isFullscreen() {
      return document.fullscreenElement === wrapper || document.webkitFullscreenElement === wrapper;
    }

    function updateFullscreen() {
      const active = isFullscreen() || video.webkitDisplayingFullscreen;
      fsBtn.innerHTML = active ? ICONS.exitFullscreen : ICONS.fullscreen;
      fsBtn.setAttribute("aria-label", active ? "Exit fullscreen" : "Fullscreen");
      fsBtn.title = active ? "Exit fullscreen" : "Fullscreen";
      wrapper.classList.toggle("is-fullscreen", Boolean(active));
    }

    function syncAspect() {
      if (height) return;
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        wrapper.style.aspectRatio = video.videoWidth + " / " + video.videoHeight;
      }
    }

    function syncAll() {
      updatePlayState();
      updateTime();
      updateBuffer();
      updateVolume();
      updateCaptions();
      updateSpeed();
      updatePip();
      updateFullscreen();
    }

    // --- actions ---

    function togglePlay() {
      if (video.paused || video.ended) {
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        video.pause();
      }
    }

    function toggleMute() {
      if (video.muted || video.volume === 0) {
        video.muted = false;
        if (video.volume === 0) video.volume = lastVolume || 1;
      } else {
        lastVolume = video.volume;
        video.muted = true;
      }
    }

    function cycleCaptions() {
      const tracks = captionTracks(video);
      if (!tracks.length) return;
      const showing = tracks.findIndex((t) => t.mode === "showing");
      const next = showing + 1;
      tracks.forEach((track, i) => {
        track.mode = i === next ? "showing" : "disabled";
      });
      updateCaptions();
    }

    function cycleSpeed() {
      const idx = SPEEDS.indexOf(video.playbackRate);
      const next = SPEEDS[(idx + 1) % SPEEDS.length];
      video.playbackRate = next;
      updateSpeed();
    }

    function togglePip() {
      if (!document.pictureInPictureEnabled || video.disablePictureInPicture) return;
      if (document.pictureInPictureElement === video) {
        document.exitPictureInPicture().catch(() => {});
      } else {
        video.requestPictureInPicture().catch(() => {});
      }
    }

    function toggleFullscreen() {
      if (isFullscreen()) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else if (wrapper.requestFullscreen) {
        wrapper.requestFullscreen().catch(() => {});
      } else if (wrapper.webkitRequestFullscreen) {
        wrapper.webkitRequestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    }

    function seekTo(seconds) {
      const dur = seekableEnd(video);
      if (!dur) return;
      video.currentTime = clamp(seconds, 0, dur);
      updateTime();
    }

    function seekRatio(ratio) {
      const dur = seekableEnd(video);
      if (!dur) return;
      seekTo(clamp(ratio, 0, 1) * dur);
    }

    function changeVolume(delta) {
      video.muted = false;
      video.volume = clamp(Math.round((video.volume + delta) * 100) / 100, 0, 1);
      if (video.volume > 0) lastVolume = video.volume;
    }

    // --- events ---

    playBtn.addEventListener("click", togglePlay);
    bigPlay.addEventListener("click", togglePlay);
    video.addEventListener("click", togglePlay);

    video.addEventListener("play", () => {
      updatePlayState();
      wrapper.classList.add("is-started");
    });
    video.addEventListener("pause", updatePlayState);
    video.addEventListener("ended", () => {
      updatePlayState();
      updateTime();
    });
    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("durationchange", () => {
      updateTime();
      updateBuffer();
    });
    video.addEventListener("loadedmetadata", () => {
      syncAspect();
      updateTime();
    });
    video.addEventListener("progress", updateBuffer);
    video.addEventListener("seeked", () => {
      updateTime();
      updateBuffer();
    });
    video.addEventListener("volumechange", updateVolume);
    video.addEventListener("ratechange", updateSpeed);

    muteBtn.addEventListener("click", toggleMute);
    volumeInput.addEventListener("input", () => {
      const v = parseFloat(volumeInput.value);
      video.muted = v === 0;
      video.volume = v;
      if (v > 0) lastVolume = v;
    });

    ccBtn.addEventListener("click", cycleCaptions);
    speedBtn.addEventListener("click", cycleSpeed);
    pipBtn.addEventListener("click", togglePip);
    fsBtn.addEventListener("click", toggleFullscreen);

    if (video.textTracks) {
      video.textTracks.addEventListener("addtrack", updateCaptions);
      video.textTracks.addEventListener("removetrack", updateCaptions);
      video.textTracks.addEventListener("change", updateCaptions);
    }
    video.addEventListener("enterpictureinpicture", updatePip);
    video.addEventListener("leavepictureinpicture", updatePip);
    document.addEventListener("fullscreenchange", updateFullscreen);
    document.addEventListener("webkitfullscreenchange", updateFullscreen);
    video.addEventListener("webkitbeginfullscreen", updateFullscreen);
    video.addEventListener("webkitendfullscreen", updateFullscreen);

    // Progress bar: pointer drag and keyboard.
    function ratioFromEvent(event) {
      const rect = progress.getBoundingClientRect();
      if (!rect.width) return 0;
      return clamp((event.clientX - rect.left) / rect.width, 0, 1);
    }

    progress.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      dragging = true;
      progress.classList.add("is-dragging");
      wasPlaying = !video.paused && !video.ended;
      if (wasPlaying) video.pause();
      try {
        progress.setPointerCapture(event.pointerId);
      } catch (error) {}
      seekRatio(ratioFromEvent(event));
      event.preventDefault();
    });
    progress.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      seekRatio(ratioFromEvent(event));
    });
    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      progress.classList.remove("is-dragging");
      try {
        progress.releasePointerCapture(event.pointerId);
      } catch (error) {}
      if (wasPlaying) {
        wasPlaying = false;
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      }
    }
    progress.addEventListener("pointerup", endDrag);
    progress.addEventListener("pointercancel", endDrag);

    progress.addEventListener("keydown", (event) => {
      const dur = seekableEnd(video);
      if (!dur) return;
      let handled = true;
      switch (event.key) {
        case "ArrowLeft":
        case "ArrowDown":
          seekTo(video.currentTime - 5);
          break;
        case "ArrowRight":
        case "ArrowUp":
          seekTo(video.currentTime + 5);
          break;
        case "Home":
          seekTo(0);
          break;
        case "End":
          seekTo(dur);
          break;
        case "PageUp":
          seekTo(video.currentTime + 10);
          break;
        case "PageDown":
          seekTo(video.currentTime - 10);
          break;
        default:
          handled = false;
      }
      if (handled) {
        event.preventDefault();
        event.stopPropagation();
      }
    });

    // Keyboard shortcuts while focus is in the player, unless a control has focus.
    wrapper.addEventListener("keydown", (event) => {
      const target = event.target;
      if (target && target.closest && target.closest("button, a, input")) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key;
      let handled = true;
      if (key === " " || key === "Spacebar" || key === "k" || key === "K") {
        togglePlay();
      } else if (key === "ArrowLeft") {
        seekTo(video.currentTime - (event.shiftKey ? 10 : 5));
      } else if (key === "ArrowRight") {
        seekTo(video.currentTime + (event.shiftKey ? 10 : 5));
      } else if (key === "ArrowUp") {
        changeVolume(0.05);
      } else if (key === "ArrowDown") {
        changeVolume(-0.05);
      } else if (key === "m" || key === "M") {
        toggleMute();
      } else if (key === "f" || key === "F") {
        toggleFullscreen();
      } else if (key === "c" || key === "C") {
        cycleCaptions();
      } else if (key === "p" || key === "P") {
        togglePip();
      } else if (key >= "0" && key <= "9" && key.length === 1) {
        seekRatio(Number(key) / 10);
      } else {
        handled = false;
      }
      if (handled) event.preventDefault();
    });

    // Double click on the picture toggles fullscreen.
    video.addEventListener("dblclick", (event) => {
      event.preventDefault();
      toggleFullscreen();
    });

    function destroy() {
      video.removeEventListener("click", togglePlay);
      if (backgroundOn) setBackground(false);
      if (document.fullscreenElement === wrapper) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      }
      wrapper.parentNode.insertBefore(video, wrapper);
      video.classList.remove(...VIDEO_CLASSES);
      video.removeAttribute("style");
      wrapper.remove();
      delete video.__vp;
    }

    const controller = {
      el: wrapper,
      video,
      destroy,
      play: () => video.play(),
      pause: () => video.pause(),
      togglePlay,
      seek: seekTo,
      sync: syncAll,
      setBackground,
      setTheme: (name) => {
        const raw = String(name == null ? "" : name).trim().toLowerCase();
        theme = THEMES.indexOf(raw) !== -1 ? raw : "";
        applyTheme(wrapper, theme);
        return theme || "default";
      }
    };
    video.__vp = controller;

    syncAspect();
    syncAll();
    if (background) setBackground(true);
    return controller;
  }

  function scan(root) {
    const scope = root || document;
    return Array.from(scope.querySelectorAll("video[data-player]")).map(attach);
  }

  function detach(video) {
    if (video && video.__vp) video.__vp.destroy();
  }

  const api = { attach, scan, detach, version: "1.3.0" };
  window.VideoPlayer = api;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => scan());
  } else {
    scan();
  }
})();
