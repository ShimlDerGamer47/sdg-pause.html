document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  const body = document.body;

  const fontFamilyVar = "--font-family-var";
  const rootBlurVar = "--blur-var";
  const rootFontSizeVar = "--font-size-var";
  const rootBackgroundColorVar = "--background-color-var";

  const safeNumber = (v, fallback = null) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  const getRootVar = (name) => {
    return getComputedStyle(html).getPropertyValue(name).trim();
  };

  const cssFontFamily = getRootVar(fontFamilyVar);
  const cssBlurRaw = getRootVar(rootBlurVar);
  const cssFontSizeRaw = getRootVar(rootFontSizeVar);
  const cssBackgroundColor = getRootVar(rootBackgroundColorVar);

  if (cssFontFamily) {
    Object.assign(body.style, {
      fontFamily: cssFontFamily,
      background: "rgba(0, 0, 0, 0)",
      width: "100vw",
      height: "100vh",
      overflow: "hidden",
      margin: "0",
      webkitUserSelect: "none",
      userSelect: "none",
      cursor: "default",
      pointerEvents: "none",
    });
  }

  ["copy", "dragstart", "keydown"].forEach((ev) =>
    body.addEventListener(ev, (e) => e.preventDefault())
  );

  const params = new URLSearchParams(window.location.search);
  const text = params.get("text") || "";

  const paramBlur = safeNumber(params.get("blur"), null);
  const cssBlurValue = cssBlurRaw
    ? parseFloat(cssBlurRaw.replace("px", "").trim())
    : null;
  const blurValue = paramBlur ?? cssBlurValue ?? 10;

  const paramFontSize = safeNumber(params.get("fontSize"), null);
  const cssFontSizeValue = cssFontSizeRaw
    ? parseFloat(cssFontSizeRaw.replace("px", "").trim())
    : null;
  const fontSizeValue = paramFontSize ?? cssFontSizeValue ?? 200;

  function createPauseOverlay() {
    const existing = document.getElementById("mainContainerId");
    if (existing) existing.remove();

    const divMainElement = document.createElement("div");
    divMainElement.id = "mainContainerId";
    divMainElement.className = "main-container";

    const divBlurElement = document.createElement("div");
    divBlurElement.id = "blurContainerId";
    divBlurElement.className = "blur-container";

    const divTitleTxtElement = document.createElement("div");
    divTitleTxtElement.id = "titleTxtContainerId";
    divTitleTxtElement.className = "title-txt-container";

    const titleTxtH1 = document.createElement("h1");
    titleTxtH1.id = "titleTxtId";
    titleTxtH1.className = "title-txt";

    divTitleTxtElement.appendChild(titleTxtH1);
    divMainElement.appendChild(divBlurElement);
    divMainElement.appendChild(divTitleTxtElement);
    body.appendChild(divMainElement);

    let colorInterval = null;

    const randomRGBA = (alpha = 0.5) => {
      const r = Math.floor(Math.random() * 256);
      const g = Math.floor(Math.random() * 256);
      const b = Math.floor(Math.random() * 256);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const applyStyles = () => {
      if (text) {
        divBlurElement.style.background = randomRGBA(0.6);
        divBlurElement.style.transition =
          "background 1s cubic-bezier(0.445, 0.05, 0.55, 0.95)";
      } else if (cssBackgroundColor) {
        divBlurElement.style.background = cssBackgroundColor;
        divBlurElement.style.removeProperty("transition");
      } else {
        divBlurElement.style.removeProperty("background");
        divBlurElement.style.removeProperty("transition");
      }

      divBlurElement.style.filter = `blur(${blurValue}px)`;
      titleTxtH1.style.fontSize = `${fontSizeValue}px`;

      titleTxtH1.textContent = text;
    };

    if (!text) {
      divMainElement.style.display = "none";
      return { cleanup: () => {} };
    }

    divMainElement.style.removeProperty("display");
    divMainElement.style.visibility = "visible";
    divMainElement.style.opacity = "1";

    applyStyles();
    colorInterval = setInterval(applyStyles, 2000);

    return {
      cleanup: () => {
        if (colorInterval) clearInterval(colorInterval);
        const el = document.getElementById("mainContainerId");
        if (el) el.remove();
      },
    };
  }

  if (text) {
    createPauseOverlay();
  }
});
