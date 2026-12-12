/* Salt Cabins: acord pentru cookie-uri de statistică (Google Analytics 4).
   Google Analytics se încarcă DOAR după ce vizitatorul apasă „Accept”. */
(function () {
  var GA_ID = "G-Q78741K2R4"; // ex.: "G-XXXXXXXXXX" (se completează după crearea proprietății GA4)
  var KEY = "sc_consent_v1";
  if (!GA_ID) return;

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadGA() {
    if (window.__scGA) return; window.__scGA = 1;
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", GA_ID, { anonymize_ip: true });
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      var h = a.getAttribute("href") || "";
      if (h.indexOf("wa.me") > -1 || h.indexOf("whatsapp") > -1) gtag("event", "whatsapp_click", { link_url: h, page_path: location.pathname });
      else if (h.indexOf("tel:") === 0) gtag("event", "phone_click", { page_path: location.pathname });
    }, true);
  }

  function banner() {
    var css = document.createElement("style");
    css.textContent =
      ".scc{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9999;max-width:560px;margin:0 auto;" +
      "background:var(--mist,#eef2ec);color:var(--fg,#1f2a24);border:1px solid var(--line,#d6ded5);border-radius:16px;padding:16px 18px;" +
      "box-shadow:0 10px 30px rgba(0,0,0,.18);font-size:15px;line-height:1.5;font-family:inherit}" +
      ".scc p{margin:0 0 12px}.scc a{color:inherit}.scc .b{display:flex;gap:10px;flex-wrap:wrap}" +
      ".scc button{flex:1 1 140px;padding:11px 14px;border-radius:999px;font-weight:600;font-size:15px;font-family:inherit;cursor:pointer;border:1.5px solid var(--forest,#1d3529);" +
      "background:transparent;color:var(--fg,#1f2a24)}.scc button.y{background:var(--forest,#1d3529);color:#fff}" +
      "@media(min-width:900px){.scc{bottom:20px}}";
    document.head.appendChild(css);
    var d = document.createElement("div");
    d.className = "scc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookies");
    var en = (document.documentElement.lang || '').indexOf('en') === 0;
    d.innerHTML = en ? '<p>We use Google Analytics to see how many people visit the site and which pages they read. We need your consent for this. ' +
      '<a href="/politica-cookies.html">Details</a></p><div class="b"><button type="button" class="n">Decline</button><button type="button" class="y">Accept</button></div>' : '<p>Folosim Google Analytics ca să vedem câte persoane vizitează site-ul și ce pagini citesc. Pentru asta avem nevoie de acordul dumneavoastră. ' +
      '<a href="/politica-cookies.html">Detalii</a></p><div class="b"><button type="button" class="n">Refuz</button><button type="button" class="y">Accept</button></div>';
    document.body.appendChild(d);
    d.querySelector(".y").onclick = function () { set("granted"); d.remove(); loadGA(); };
    d.querySelector(".n").onclick = function () { set("denied"); d.remove(); };
  }

  window.scCookieSettings = function () { try { localStorage.removeItem(KEY); } catch (e) {} if (!document.querySelector(".scc")) banner(); };

  var c = get();
  if (c === "granted") loadGA();
  else if (c !== "denied") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", banner); else banner();
  }
})();
