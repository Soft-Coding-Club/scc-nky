"use strict";

// every mobile work loads this file, so it also brings in the shared zoom lock
if (!document.querySelector('script[src="/mobile/nozoom.js"]')) {
  document.head.appendChild(Object.assign(document.createElement("script"), { src: "/mobile/nozoom.js" }));
}

function isMobileDevice() {
  return navigator.userAgentData?.mobile === true
    || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

async function showWorkQR(dialog, en) {
  const url = window.location.href;
  const image = dialog.querySelector("img");
  try {
    const { default: makeQR } = await import("/mobile/vendor/qrcode.mjs");
    const qr = makeQR(0, "M");
    qr.addData(url);
    qr.make();
    image.src = qr.createDataURL(8, 32);
    image.hidden = false;
  } catch {
    const address = dialog.querySelector(".work-qr-address");
    address.textContent = url;
    address.hidden = false;
    dialog.querySelector("#work-instruction").textContent = en
      ? "Open the address below on your phone."
      : "휴대폰에서 아래 주소를 열어 감상하세요.";
  }
}

function showWorkIntro(title, startWork) {
  // pages that set <html lang="en"> (e.g. mobile/3?lang=en) get the English credit and button
  const en = document.documentElement.lang === "en";
  const mobile = isMobileDevice();
  const dialog = document.createElement("dialog");
  dialog.className = mobile ? "work-intro" : "work-intro work-handoff";
  dialog.setAttribute("aria-labelledby", "work-title");
  dialog.setAttribute("aria-describedby", mobile ? "work-artist" : "work-device work-instruction");
  dialog.innerHTML = mobile ? `
    <h2 id="work-title"></h2>
    <p id="work-artist">${en ? "Namkyu Yeo" : "여남규"}</p>
    <button type="button" autofocus>${en ? "Start" : "감상시작"}</button>
  ` : `
    <h2 id="work-title"></h2>
    <p id="work-device">${en ? "This is a mobile work." : "모바일 작품입니다."}</p>
    <img alt="${en ? "QR code for this work" : "작품으로 연결되는 QR 코드"}" width="224" height="224" hidden>
    <p id="work-instruction">${en ? "Scan the QR code with your phone." : "휴대폰 카메라로 QR 코드를 스캔하세요."}</p>
    <p class="work-qr-address" hidden></p>
  `;
  dialog.querySelector("h2").textContent = title;
  dialog.addEventListener("cancel", (event) => event.preventDefault());
  if (mobile) {
    dialog.querySelector("button").addEventListener("click", () => {
      // Start Web Audio in the same click that dismisses this dialog.
      try {
        startWork();
      } finally {
        dialog.close();
        dialog.remove();
      }
    }, { once: true });
  } else {
    showWorkQR(dialog, en);
  }
  document.body.append(dialog);
  dialog.showModal();
}
