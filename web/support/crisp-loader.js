// ../../../../../../private/tmp/legavik-environment-build-8ANtDP/src/shared/public-deployment.js
function publicDeployment(config, location) {
  const d = config?.deployment;
  if (!d || !["qa", "production"].includes(d.environment) || !["test", "live"].includes(d.stripeMode)) return null;
  if (d.stripeMode !== (d.environment === "qa" ? "test" : "live")) return null;
  try {
    const site = new URL(d.siteUrl), backend = new URL(config.supabaseUrl);
    if (site.protocol !== "https:" || backend.protocol !== "https:" || site.search || site.hash || site.username || site.password) return null;
    if (backend.origin !== d.supabaseUrl || backend.href !== d.supabaseUrl + "/") return null;
    if (!/^legavik-[a-z0-9-]+-\d{8}-[1-9]\d*$/.test(d.release ?? "")) return null;
    if (d.environment === "production" && (/-qa-/.test(d.release) || site.hostname.replace(/\.$/, "").endsWith(".github.io"))) return null;
    if (location) {
      const origin = location.origin ?? `${location.protocol ?? "https:"}//${location.hostname}`;
      if (origin !== site.origin || !location.pathname.startsWith(site.pathname.replace(/\/$/, "") + "/")) return null;
    }
    return d;
  } catch {
    return null;
  }
}

// ../../../../../../private/tmp/legavik-environment-build-8ANtDP/web/support/crisp-loader.js
var WELCOME = "\u4F60\u597D\uFF0C\u8FD9\u91CC\u662F LEGAVIK \u5BA2\u670D\u3002\u8BF7\u52FF\u5728\u804A\u5929\u4E2D\u53D1\u9001\u52A9\u8BB0\u8BCD\u3001\u79C1\u94A5\u3001\u6062\u590D\u5BC6\u7801\u6216\u6062\u590D\u94A5\u5319\uFF08Recovery Kit\uFF09\u5185\u5BB9\uFF0C\u6211\u4EEC\u7684\u5DE5\u4F5C\u4EBA\u5458\u6C38\u8FDC\u4E0D\u4F1A\u5411\u4F60\u7D22\u53D6\u8FD9\u4E9B\u4FE1\u606F\u3002";
var AWAY = "\u6211\u4EEC\u4F1A\u5728\u4E0B\u4E00\u4E2A\u5DE5\u4F5C\u65F6\u6BB5\u5F00\u59CB\u540E 30 \u5206\u949F\u5185\u56DE\u590D\u4F60\u3002";
var WELCOME_EN = "Hi, this is LEGAVIK support. Please never send seed phrases, private keys, your Recovery Password or the contents of your Recovery Kit in this chat. Our team will never ask you for them.";
var AWAY_EN = "We'll reply to you within 30 minutes of the start of our next business hours.";
function crispLocale(doc, location = doc?.defaultView?.location) {
  let requested = null;
  try {
    requested = new URL(location?.href || "").searchParams.get("lang");
  } catch {
  }
  if (requested === "en" || requested === "zh") return requested;
  const cookie = String(doc?.cookie || "").split(";").map((part) => part.trim()).find((part) => part.startsWith("legavik_lang="));
  const saved = cookie?.slice("legavik_lang=".length);
  if (saved === "en" || saved === "zh") return saved;
  return /^en(?:-|$)/i.test(doc?.documentElement?.lang || "") ? "en" : "zh";
}
function outsideBusinessHours(date = /* @__PURE__ */ new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(date).map((p) => [p.type, p.value]));
  return ["Sat", "Sun"].includes(parts.weekday) || Number(parts.hour) < 9 || Number(parts.hour) >= 18;
}
function setCrispEmail(win, email) {
  const value = typeof email === "string" ? email.trim() : "";
  if (!value || typeof win.$crisp?.push !== "function") return false;
  win.$crisp.push(["set", "user:email", [value]]);
  return true;
}
async function bindCrispIdentity(win, onSessionLoaded = () => {
}, onChatOpened = () => {
}) {
  if (typeof win.$crisp?.push !== "function") return false;
  const status = (value) => {
    if (win.document?.documentElement) win.document.documentElement.dataset.crispIdentity = value;
  };
  status("WAITING_AUTH_AND_SESSION");
  let auth, generation = 0, signedOut = false, sessionReady = false;
  let attempts = 0, timer;
  const applyVerifiedUser = async () => {
    if (!auth || !sessionReady || signedOut) return false;
    const current = ++generation;
    try {
      const { data, error } = await auth.getUser();
      if (current !== generation || signedOut) return false;
      const sent = !error && setCrispEmail(win, data?.user?.email);
      if (sent) onSessionLoaded();
      status(sent ? "EMAIL_QUEUED" : error ? "AUTH_LOOKUP_FAILED" : "NO_LOGGED_IN_EMAIL");
      return sent;
    } catch {
      status("AUTH_LOOKUP_FAILED");
      return false;
    }
  };
  const attach = () => {
    if (auth) return;
    const candidate = win.LEGAVIK_SUPABASE_CLIENT?.auth;
    if (!candidate?.getUser) return;
    auth = candidate;
    status(sessionReady ? "AUTH_AND_SESSION_READY" : "WAITING_CRISP_SESSION");
    if (timer) win.clearTimeout(timer);
    auth.onAuthStateChange?.((event) => {
      if (event === "SIGNED_OUT") {
        signedOut = true;
        sessionReady = false;
        generation++;
        status("SIGNED_OUT");
        win.$crisp.push(["do", "session:reset"]);
        return;
      }
      if (event === "SIGNED_IN" || event === "USER_UPDATED" || event === "INITIAL_SESSION") {
        signedOut = false;
        Promise.resolve().then(applyVerifiedUser);
      }
    });
    void applyVerifiedUser();
  };
  win.$crisp.push(["on", "session:loaded", () => {
    sessionReady = true;
    onSessionLoaded();
    status(auth ? "AUTH_AND_SESSION_READY" : "WAITING_AUTH");
    attach();
    void applyVerifiedUser();
  }]);
  win.$crisp.push(["on", "user:email:changed", () => {
    if (sessionReady) onSessionLoaded();
  }]);
  win.$crisp.push(["on", "message:sent", () => {
    if (!sessionReady) return;
    onSessionLoaded();
    if (typeof win.setTimeout === "function") win.setTimeout(() => {
      if (sessionReady) onSessionLoaded();
    }, 1e3);
  }]);
  win.$crisp.push(["on", "chat:opened", () => {
    onChatOpened();
    attach();
    void applyVerifiedUser();
  }]);
  try {
    sessionReady = Boolean(win.$crisp.get?.("session:identifier"));
  } catch {
  }
  if (sessionReady) onSessionLoaded();
  const poll = () => {
    attach();
    if (!auth && ++attempts < 120 && typeof win.setTimeout === "function") timer = win.setTimeout(poll, 250);
  };
  poll();
  return true;
}
function bindChatControls(win, doc) {
  if (!doc.body) return () => {
  };
  const close = () => win.$crisp.push(["do", "chat:close"]);
  const button = doc.createElement("button");
  button.type = "button";
  const svgNamespace = "http://www.w3.org/2000/svg";
  const icon = doc.createElementNS(svgNamespace, "svg");
  icon.setAttribute("width", "12");
  icon.setAttribute("height", "12");
  icon.setAttribute("aria-hidden", "true");
  const line = doc.createElementNS(svgNamespace, "line");
  line.setAttribute("x1", "1");
  line.setAttribute("x2", "11");
  line.setAttribute("y1", "6");
  line.setAttribute("y2", "6");
  line.setAttribute("stroke", "currentColor");
  line.setAttribute("stroke-width", "2");
  line.setAttribute("stroke-linecap", "round");
  icon.append(line);
  button.append(icon);
  button.addEventListener("click", close);
  const background = "rgba(255,255,255,0.92)";
  const borderColor = "rgba(18,54,44,0.18)";
  Object.assign(button.style, {
    position: "fixed",
    zIndex: "2147483647",
    width: "28px",
    height: "28px",
    minWidth: "28px",
    minHeight: "28px",
    padding: "0",
    boxSizing: "border-box",
    border: `1px solid ${borderColor}`,
    borderRadius: "8px",
    background,
    boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
    color: "#12362c",
    cursor: "pointer",
    display: "grid",
    placeItems: "center",
    outlineOffset: "2px",
    transition: "background 120ms, border-color 120ms"
  });
  button.addEventListener("mouseenter", () => {
    button.style.background = "#fff";
    button.style.borderColor = "rgba(18,54,44,0.35)";
  });
  button.addEventListener("mouseleave", () => {
    button.style.background = background;
    button.style.borderColor = borderColor;
  });
  button.addEventListener("focus", () => {
    button.style.outline = "2px solid #12362c";
  });
  button.addEventListener("blur", () => {
    button.style.outline = "";
  });
  let opened = false;
  let panel;
  let positionFrame;
  let positionTimeout;
  const updatePosition = () => {
    if (!opened) return;
    const next = doc.querySelector('.crisp-client #crisp-chatbox [data-chat-status][data-visible="true"]');
    if (panel !== next) {
      resizeObserver.disconnect();
      panel?.removeEventListener("transitionend", updatePosition);
      panel?.removeEventListener("animationend", updatePosition);
      panel = next;
      if (panel) {
        resizeObserver.observe(panel);
        panel.addEventListener("transitionend", updatePosition);
        panel.addEventListener("animationend", updatePosition);
      }
    }
    const rect = panel?.getBoundingClientRect();
    if (!rect || rect.width < 60 || rect.height < 60 || panel.closest('[data-full-view="true"]') || win.getComputedStyle(panel).visibility !== "visible") {
      button.remove();
      return;
    }
    const locale = doc.documentElement.lang || win.CRISP_RUNTIME_CONFIG.locale;
    const label = /^en(?:-|$)/i.test(locale) ? "Minimise chat" : "\u6536\u8D77\u804A\u5929";
    if (button.title !== label) {
      button.setAttribute("aria-label", label);
      button.title = label;
    }
    button.style.left = `${rect.right - 36}px`;
    button.style.top = `${rect.top + 6}px`;
    if (!button.isConnected) doc.body.append(button);
    return rect;
  };
  const stopPositionTracking = () => {
    if (positionFrame !== void 0) win.cancelAnimationFrame(positionFrame);
    if (positionTimeout !== void 0) win.clearTimeout(positionTimeout);
    positionFrame = void 0;
    positionTimeout = void 0;
  };
  const trackPosition = () => {
    stopPositionTracking();
    button.style.visibility = "hidden";
    const started = win.performance.now();
    let lastMoved = started;
    let previous = updatePosition();
    const reveal = () => {
      stopPositionTracking();
      updatePosition();
      button.style.visibility = "visible";
    };
    const sample = (now) => {
      const rect = updatePosition();
      if (!rect || !previous || rect.left !== previous.left || rect.top !== previous.top || rect.right !== previous.right) lastMoved = now;
      previous = rect;
      if (now - started >= 350 && now - lastMoved >= 150) reveal();
      else positionFrame = win.requestAnimationFrame(sample);
    };
    positionFrame = win.requestAnimationFrame(sample);
    positionTimeout = win.setTimeout(reveal, 2e3);
  };
  const resizeObserver = new win.ResizeObserver(updatePosition);
  const observer = new win.MutationObserver(updatePosition);
  const onPointerDown = (event) => {
    if (!event.composedPath().some((element) => element === button || element.classList?.contains("crisp-client"))) close();
  };
  const onKeyDown = (event) => {
    if (event.key === "Escape" && !event.repeat && !event.isComposing) close();
  };
  const onOpen = () => {
    if (opened) return;
    opened = true;
    doc.addEventListener("pointerdown", onPointerDown, true);
    doc.addEventListener("keydown", onKeyDown, true);
    win.addEventListener("resize", trackPosition);
    win.addEventListener("scroll", updatePosition, true);
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-visible", "data-full-view", "data-hidden", "lang"]
    });
    trackPosition();
  };
  win.$crisp.push(["on", "chat:closed", () => {
    opened = false;
    doc.removeEventListener("pointerdown", onPointerDown, true);
    doc.removeEventListener("keydown", onKeyDown, true);
    win.removeEventListener("resize", trackPosition);
    win.removeEventListener("scroll", updatePosition, true);
    observer.disconnect();
    resizeObserver.disconnect();
    stopPositionTracking();
    panel?.removeEventListener("transitionend", updatePosition);
    panel?.removeEventListener("animationend", updatePosition);
    panel = void 0;
    button.remove();
  }]);
  const onReady = win.CRISP_READY_TRIGGER;
  win.CRISP_READY_TRIGGER = function(...args) {
    onReady?.apply(this, args);
    if (win.$crisp.is("chat:opened")) onOpen();
  };
  return onOpen;
}
function installCrisp(win = window, doc = document, date = /* @__PURE__ */ new Date()) {
  const config = win.SKREK_PUBLIC_CONFIG, crisp = config?.crisp;
  const location = win.location;
  const deployment = publicDeployment(config, location);
  if (!deployment || crisp?.enabled !== true || crisp?.safetySettingsConfirmed !== true) return false;
  const base = new URL(deployment.siteUrl).pathname.replace(/\/$/, "");
  if (![base + "/web/account/index.html", base + "/web/v3-crypto/index.html"].includes(location.pathname)) return false;
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(crisp.websiteId || "") || win.CRISP_WEBSITE_ID) return false;
  win.$crisp = [];
  win.CRISP_WEBSITE_ID = crisp.websiteId;
  const chatLocale = crispLocale(doc, location);
  win.CRISP_RUNTIME_CONFIG = { locale: chatLocale };
  const tagQa = () => {
    win.$crisp.push(["set", "session:segments", [[deployment.environment]]]);
    if (doc.documentElement) doc.documentElement.dataset.crispQaTag = "QUEUED";
  };
  const onChatOpened = bindChatControls(win, doc);
  let shown = false;
  void bindCrispIdentity(win, tagQa, () => {
    onChatOpened();
    if (shown) return;
    shown = true;
    const [welcome, away] = chatLocale === "en" ? [WELCOME_EN, AWAY_EN] : [WELCOME, AWAY];
    win.$crisp.push(["do", "message:show", ["text", welcome + (outsideBusinessHours(date) ? "\n" + away : "")]]);
  });
  const script = doc.createElement("script");
  script.src = "https://client.crisp.chat/l.js";
  script.async = true;
  script.onerror = () => {
  };
  doc.head.appendChild(script);
  return true;
}
if (typeof window !== "undefined") installCrisp();
export {
  AWAY,
  AWAY_EN,
  WELCOME,
  WELCOME_EN,
  bindCrispIdentity,
  crispLocale,
  installCrisp,
  outsideBusinessHours,
  setCrispEmail
};
