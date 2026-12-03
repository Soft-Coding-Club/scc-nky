"use strict";

(() => {
  const { userAgent, userAgentData } = navigator;
  if (!/\bAndroid\b/i.test(userAgent) && userAgentData?.platform !== "Android") return;

  const samsungModel = /\b(?:SAMSUNG|SM-[A-Z0-9]+|(?:GT|SHV|SHW|SCH|SGH)-[A-Z0-9]+)\b/i;
  const samsungBrowser = /\bSamsungBrowser\//i.test(userAgent)
    || userAgentData?.brands?.some(({ brand }) => /^Samsung (Browser|Internet)$/i.test(brand));
  const applyTheme = () => document.documentElement.classList.add("galaxy");

  if (samsungModel.test(userAgent)) {
    applyTheme();
    return;
  }

  if (userAgentData?.getHighEntropyValues) {
    userAgentData.getHighEntropyValues(["model"]).then(({ model }) => {
      if (model ? samsungModel.test(model) : samsungBrowser) applyTheme();
    }).catch(() => {
      if (samsungBrowser) applyTheme();
    });
  } else if (samsungBrowser) {
    applyTheme();
  }
})();
