"use strict";

function showNotificationWork({ title, appName, soundUrl, varySound = true, participants, messages }) {
  const stack = document.getElementById("notification-stack");
  const template = document.getElementById("notification-template");
  const announcement = document.getElementById("announcement");
  const errorPage = document.querySelector(".error-page");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const firstDelay = 1600;
  const visibleDuration = 5200;
  const dismissDuration = 230;

  let messageIndex = 0;
  let nextTimer;
  let dismissTimer;
  let removalTimer;
  let nextDeadline;
  let remainingDelay = firstDelay;
  let drag;
  let started = false;
  let audioContext;
  let soundReady;
  let alertSound;
  let alertStart = 0;

  function fitErrorPage() {
    const scale = Math.min(1, document.documentElement.clientWidth / 980);
    errorPage.style.transform = `scale(${scale})`;
    errorPage.parentElement.style.height = `${errorPage.offsetHeight * scale}px`;
  }

  const audioBytes = fetch(soundUrl)
    .then((response) => response.ok ? response.arrayBuffer() : null)
    .catch(() => null);

  async function enableSound() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!audioContext) {
      audioContext = new AudioContext({ latencyHint: "interactive" });
      soundReady = audioBytes.then(async (bytes) => {
        if (!bytes) return;
        const buffer = await audioContext.decodeAudioData(bytes);
        const samples = buffer.getChannelData(0);
        let firstSound = 0;
        while (firstSound < samples.length && Math.abs(samples[firstSound]) < 0.008) firstSound += 1;
        alertStart = Math.max(0, firstSound - 40) / buffer.sampleRate;
        alertSound = buffer;
      }).catch(() => {});
    }

    if (audioContext.state !== "running") {
      const resume = audioContext.resume();
      try {
        const source = audioContext.createBufferSource();
        source.buffer = audioContext.createBuffer(1, 1, 22050);
        source.connect(audioContext.destination);
        source.start();
      } catch (_) {}
      await resume;
    }
    await soundReady;
  }

  function playAlertSound() {
    if (!alertSound || audioContext.state !== "running") return;

    const source = audioContext.createBufferSource();
    const volume = audioContext.createGain();
    source.buffer = alertSound;
    if (varySound) {
      source.playbackRate.value = 0.97 + Math.random() * 0.06;
      volume.gain.value = 0.82 + Math.random() * 0.18;
    }
    source.connect(volume);
    volume.connect(audioContext.destination);
    source.onended = () => {
      source.disconnect();
      volume.disconnect();
    };
    source.start(0, alertStart);
  }

  function clearNotification() {
    stack.replaceChildren();
    stack.dataset.depth = "0";
    delete stack.dataset.leaving;
    stack.style.removeProperty("--drag-offset");
    drag = undefined;
  }

  function dismissNotification() {
    if (!stack.firstElementChild || stack.dataset.leaving) return;
    window.clearTimeout(dismissTimer);

    if (reduceMotion.matches) {
      clearNotification();
      return;
    }
    stack.dataset.leaving = "true";
    removalTimer = window.setTimeout(clearNotification, dismissDuration);
  }

  function showNotification({ speaker, text }) {
    window.clearTimeout(dismissTimer);
    window.clearTimeout(removalTimer);
    const depth = stack.firstElementChild && !stack.dataset.leaving
      ? Math.min(Number(stack.dataset.depth) + 1, 2)
      : 0;
    clearNotification();

    const notification = template.content.firstElementChild.cloneNode(true);
    notification.dataset.speaker = speaker;
    const participant = participants[speaker];
    const profile = notification.querySelector(".profile");
    if (participant.image) profile.src = participant.image;
    else profile.textContent = participant.initial;
    notification.querySelector(".notification-speaker").textContent = participant.name;
    notification.querySelector(".notification-message").textContent = text;

    stack.dataset.depth = String(depth);
    stack.append(notification);
    announcement.textContent = `${appName} · ${participant.name}: ${text}`;
    playAlertSound();
    dismissTimer = window.setTimeout(dismissNotification, visibleDuration);
  }

  function scheduleNext(delay) {
    if (!started || messageIndex === messages.length) return;

    remainingDelay = delay;
    if (document.hidden) return;

    nextDeadline = performance.now() + delay;
    nextTimer = window.setTimeout(() => {
      nextTimer = undefined;
      showNotification(messages[messageIndex]);
      messageIndex += 1;

      if (messageIndex < messages.length) {
        const variation = 0.86 + Math.random() * 0.28;
        scheduleNext(messages[messageIndex].delay * variation);
      }
    }, delay);
  }

  stack.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || stack.dataset.leaving) return;
    const notification = event.target.closest(".notification");
    if (!notification) return;

    drag = { id: event.pointerId, startY: event.clientY };
    notification.setPointerCapture(event.pointerId);
  });

  stack.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId || reduceMotion.matches) return;
    const offset = event.clientY - drag.startY;
    stack.style.setProperty("--drag-offset", `${offset < 0 ? offset : Math.min(offset * 0.18, 16)}px`);
  });

  stack.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    const offset = event.clientY - drag.startY;
    drag = undefined;
    if (offset < -34 || Math.abs(offset) < 8) dismissNotification();
    else stack.style.removeProperty("--drag-offset");
  });

  stack.addEventListener("pointercancel", (event) => {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    stack.style.removeProperty("--drag-offset");
  });

  stack.addEventListener("click", (event) => {
    // A keyboard or assistive-technology click does not have a pointer count.
    if (event.detail === 0) dismissNotification();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (nextTimer !== undefined) {
        remainingDelay = Math.max(0, nextDeadline - performance.now());
        window.clearTimeout(nextTimer);
        nextTimer = undefined;
      }
      window.clearTimeout(dismissTimer);
      window.clearTimeout(removalTimer);
      clearNotification();
    } else if (nextTimer === undefined) {
      scheduleNext(Math.max(700, remainingDelay));
    }
  });

  for (const event of ["pointerup", "touchend", "keydown"]) {
    document.addEventListener(event, () => {
      if (started) enableSound().catch(() => {});
    }, { capture: true, passive: true });
  }

  fitErrorPage();
  window.addEventListener("resize", fitErrorPage);

  showWorkIntro(title, async () => {
    const ready = enableSound().catch(() => {});
    await Promise.race([ready, new Promise((resolve) => window.setTimeout(resolve, firstDelay))]);
    started = true;
    scheduleNext(firstDelay);
  });
}
