"use strict";

// every mobile work loads this file, so it also brings in the shared zoom lock
if (!document.querySelector('script[src="/mobile/nozoom.js"]')) {
  document.head.appendChild(Object.assign(document.createElement("script"), { src: "/mobile/nozoom.js" }));
}

function showWorkIntro(title, startWork) {
  // pages that set <html lang="en"> (e.g. mobile/3?lang=en) get the English credit and button
  const en = document.documentElement.lang === "en";
  const dialog = document.createElement("dialog");
  dialog.className = "work-intro";
  dialog.setAttribute("aria-labelledby", "work-title");
  dialog.setAttribute("aria-describedby", "work-artist");
  dialog.innerHTML = `
    <h2 id="work-title"></h2>
    <p id="work-artist">${en ? "Namkyu Yeo" : "여남규"}</p>
    <button type="button" autofocus>${en ? "Start" : "감상시작"}</button>
  `;
  dialog.querySelector("h2").textContent = title;
  dialog.addEventListener("cancel", (event) => event.preventDefault());
  dialog.querySelector("button").addEventListener("click", () => {
    // Start Web Audio in the same click that dismisses this dialog.
    try {
      startWork();
    } finally {
      dialog.close();
      dialog.remove();
    }
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
}
