/* Via StudioHub · Medición (Meta Pixel) y consentimiento de cookies.
   Se carga una sola vez en el <head> de todas las páginas.
   No manda contenido de conversaciones ni datos personales: solo nombres de eventos,
   la página y los parámetros UTM de la campaña. */
(function () {
  if (window.VSH_TRACK) return; // nunca dos veces
  window.VSH_TRACK = true;

  var PIXEL_ID = "3462542167280120";
  /* Modo de consentimiento:
     "opt-in"  = el Pixel envía datos solo después de "Aceptar"
     "opt-out" = envía desde el inicio y se detiene si la persona rechaza
     "off"     = sin banner, siempre activo */
  var CONSENT_MODE = "opt-out"; // decisión de Hernan: público solo de Latinoamérica
  var KEY = "vsh_consent"; // "granted" | "denied"

  /* UTM: se guardan en la sesión para toda la visita */
  var q = new URLSearchParams(location.search), u = {};
  try { u = JSON.parse(sessionStorage.getItem("vsh_utm") || "{}"); } catch (e) {}
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (n) { if (q.get(n)) u[n] = q.get(n); });
  try { sessionStorage.setItem("vsh_utm", JSON.stringify(u)); } catch (e) {}
  window.VSH_UTM = u;

  /* Código oficial del Meta Pixel */
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

  var elegido = null;
  try { elegido = localStorage.getItem(KEY); } catch (e) {}
  var activo = CONSENT_MODE === "off" || elegido === "granted" || (CONSENT_MODE === "opt-out" && elegido !== "denied");
  if (!activo) fbq("consent", "revoke"); // los eventos quedan en espera y no se envían
  fbq("init", PIXEL_ID);
  fbq("track", "PageView");

  window.vshConsent = function (ok) {
    try { localStorage.setItem(KEY, ok ? "granted" : "denied"); } catch (e) {}
    fbq("consent", ok ? "grant" : "revoke");
    var bn = document.getElementById("vsh-ck"); if (bn) bn.remove();
    document.body.classList.remove("ck-on");
  };

  /* Eventos personalizados (con UTM de la campaña) */
  function ev(name, p) {
    p = Object.assign({}, p || {}, { page: location.pathname, utm_source: u.utm_source || "", utm_campaign: u.utm_campaign || "", utm_content: u.utm_content || "" });
    fbq("trackCustom", name, p);
    if (window.gtag) window.gtag("event", name, p);
  }
  var visto = {};
  function once(name, p) { if (visto[name]) return; visto[name] = 1; ev(name, p); }
  window.vshEv = ev; window.vshEvOnce = once;

  /* Clics: WhatsApp, demo personalizada, planes, demos */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a,button");
    if (!a) return;
    var t = a.getAttribute("data-ev") || "";
    if (a.hasAttribute("data-wa") || /wa\.me\/|api\.whatsapp\.com/.test(a.getAttribute("href") || "")) {
      ev("WhatsAppClick", { cta: t || "whatsapp" });
      if (t === "demo") ev("PersonalizedDemoClick", {});
      if (t === "plan") ev("SelectPlan", { plan: a.getAttribute("data-plan") || "" });
      return;
    }
    if (t === "demo_start") { ev("DemoStart", { demo: a.getAttribute("data-demo") || "" }); return; }
    var h = a.getAttribute("href") || "";
    var m = h.match(/\/demos\/([a-z0-9-]+)\/?/);
    if (m && !/^\/demos\/[a-z0-9-]+\/?$/.test(location.pathname)) ev("DemoStart", { demo: m[1] });
  }, true);

  /* Interacción significativa con una demo:
     - primer mensaje al asistente de la web
     - primer clic o dato dentro de una página de demo */
  document.addEventListener("submit", function (e) {
    if (e.target && e.target.id === "vcF") once("DemoInteraction", { demo: "chat_ia" });
  }, true);
  var enDemo = /^\/demos\/[a-z0-9-]+\/?$/.test(location.pathname);
  if (enDemo) {
    var demo = location.pathname.split("/")[2];
    once("DemoStart", { demo: demo });
    ["click", "input"].forEach(function (tipo) {
      document.addEventListener(tipo, function (e) {
        if (e.target.closest && e.target.closest("#vc,#vsh-ck,header,footer")) return;
        once("DemoInteraction", { demo: demo });
      }, true);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    /* Vista de la sección de precios */
    var pl = document.getElementById("planes");
    if (pl && "IntersectionObserver" in window) new IntersectionObserver(function (es, o) {
      if (es[0].isIntersecting) { once("ViewPricing"); o.disconnect(); }
    }, { threshold: 0, rootMargin: "0px 0px -40% 0px" }).observe(pl);
    var d = document.querySelector(".dia-asistente");
    if (d) d.addEventListener("click", function () { once("DemoInteraction", { demo: "un_dia" }); });

    /* Banner de cookies */
    if (CONSENT_MODE === "off" || elegido) return;
    if (/\/(privacidad|terminos)\/?$/.test(location.pathname)) return;
    var st = document.createElement("style");
    st.textContent = "#vsh-ck{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#072A33;color:#E9F1F2;padding:10px 16px;display:flex;gap:14px;align-items:center;justify-content:center;font:500 13px/1.4 Montserrat,system-ui,sans-serif;box-shadow:0 -8px 24px -12px rgba(0,0,0,.4)}#vsh-ck p{margin:0}#vsh-ck a{color:#FFB703}#vsh-ck .ck-b{display:flex;gap:8px;flex-shrink:0}#vsh-ck button{border:0;border-radius:999px;padding:7px 14px;font:700 12.5px Montserrat,system-ui,sans-serif;cursor:pointer}#vsh-ck .ck-si{background:#FFB703;color:#072A33}#vsh-ck .ck-no{background:transparent;color:#E9F1F2;border:1px solid rgba(255,255,255,.3)}@media(max-width:600px){#vsh-ck{padding:8px 12px;gap:10px;font-size:12px;justify-content:space-between}#vsh-ck button{padding:7px 11px}}body.ck-on #vc,body.ck-on .vc,body.ck-on .wa-flotante,body.ck-on .arriba,body.ck-on .fab,body.ck-on .ftop,body.ck-on .mbar,body.ck-on .mobile-bar,body.ck-on .chat-launch,body.ck-on .toast8{translate:0 calc(-1 * var(--ck-h,0px));transition:translate .2s}";
    document.head.appendChild(st);
    var bn = document.createElement("div");
    bn.id = "vsh-ck"; bn.setAttribute("role", "region"); bn.setAttribute("aria-label", "Cookies");
    bn.innerHTML = '<p>Usamos cookies para medir nuestras campañas. <a href="/privacidad/#cookies">Más info</a></p><div class="ck-b"><button type="button" class="ck-no">Rechazar</button><button type="button" class="ck-si">Aceptar</button></div>';
    bn.querySelector(".ck-si").onclick = function () { window.vshConsent(true); };
    bn.querySelector(".ck-no").onclick = function () { window.vshConsent(false); };
    document.body.appendChild(bn);
    document.body.classList.add("ck-on");
    function alto() { document.documentElement.style.setProperty("--ck-h", bn.offsetHeight + "px"); }
    alto(); addEventListener("resize", alto);
  });
})();
