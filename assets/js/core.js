/* Ядро: події, мітки реклами, згода, ціни, анімації, відправка заявок */
(function () {
  "use strict";
  var C = window.DC, D = document, W = window;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  function get(k, s) { try { return (s || localStorage).getItem(k); } catch (e) { return null; } }
  function set(k, v, s) { try { (s || localStorage).setItem(k, v); } catch (e) {} }
  function json(k, s) { try { return JSON.parse(get(k, s)) || null; } catch (e) { return null; } }
  function uid() { var a = new Uint32Array(2); crypto.getRandomValues(a); return Date.now().toString(36) + a[0].toString(36) + a[1].toString(36).slice(0, 4); }
  var root = (function () { var s = $('script[src*="assets/js/core.js"]'); return s.src.replace(/assets\/js\/core\.js.*$/, ""); })();
  var page = D.body.dataset.page || "";

  /* Мітки реклами: зберігаємо останній рекламний дотик */
  var utm = json("d_utm") || {};
  (function () {
    var q = new URLSearchParams(location.search), n = {}, any = false;
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"].forEach(function (k) {
      var v = q.get(k); if (v) { n[k] = v.slice(0, 120); any = true; }
    });
    if (any) { utm = n; set("d_utm", JSON.stringify(n)); }
  })();
  var sid = get("d_sid", sessionStorage) || uid(); set("d_sid", sid, sessionStorage);

  /* Події */
  var queue = [], fired = {};
  var FB = { ViewContent: 1, Lead: 1, Schedule: 1, InitiateCheckout: 1, Contact: 1 };
  function track(name, p, id) {
    p = p || {};
    queue.push({ t: Date.now(), n: name, p: p });
    (W.dataLayer = W.dataLayer || []).push(Object.assign({ event: name }, p));
    if (W.fbq) W.fbq(FB[name] ? "track" : "trackCustom", name, p, id ? { eventID: id } : undefined);
    if (W.gtag) W.gtag("event", name, p);
    if (W.clarity) W.clarity("event", name);
  }
  function once(name, p) { var k = name + JSON.stringify(p || {}); if (!fired[k]) { fired[k] = 1; track(name, p); } }
  W.addEventListener("pagehide", function () {
    if (!C.backendV2 || !queue.length || !navigator.sendBeacon) return;
    navigator.sendBeacon(C.endpoint, JSON.stringify({ type: "events", sid: sid, page: page, utm: utm, list: queue.splice(0, 60) }));
  });

  /* Глибина прокрутки, перегляд блоків, точка виходу */
  var marks = [25, 50, 75, 90], last = "", t = 0;
  W.addEventListener("scroll", function () {
    if (t) return; t = 1;
    requestAnimationFrame(function () {
      t = 0;
      var h = D.documentElement.scrollHeight - innerHeight, y = h > 0 ? scrollY / h * 100 : 100;
      while (marks.length && y >= marks[0]) once("scroll_" + marks.shift(), { page: page });
     
    });
  }, { passive: true });
  if ("IntersectionObserver" in W) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { last = e.target.dataset.sec; once("view_block", { block: last, page: page }); } });
    }, { rootMargin: "-45% 0px -45% 0px" });
    $$("[data-sec]").forEach(function (s) { io.observe(s); });

    var st = $(".stick");
    if (st) {
      var hide = $$("[data-nostick]"), vis = new Set();
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.isIntersecting ? vis.add(e.target) : vis.delete(e.target); });
        var on = vis.size === 0; st.classList.toggle("on", on);
      });
      hide.forEach(function (h) { so.observe(h); });
    }
  }
  D.addEventListener("visibilitychange", function () { if (D.visibilityState === "hidden") once("exit_block", { block: last, page: page }); });
  D.addEventListener("click", function (e) {
    var a = e.target.closest("[data-cta]"); if (a) track("cta_click", { place: a.dataset.cta, page: page });
    var g = e.target.closest('a[href*="t.me/"]'); if (g) track("Contact", { channel: "telegram", page: page });
  });
  D.addEventListener("toggle", function (e) { if (e.target.open && e.target.closest(".faq")) once("faq_open", { q: $("summary", e.target).textContent.slice(0, 60) }); }, true);

  /* Лічильники: лише після згоди */
  var FUNNEL = page === "voronka" || page === "dyakuyu"; // тарифи показують на дзвінку, лічильники там не потрібні
  function loadTags() {
    var s;
    if (C.clarityId) { W.clarity = W.clarity || function () { (W.clarity.q = W.clarity.q || []).push(arguments); }; add("https://www.clarity.ms/tag/" + C.clarityId); }
    if (C.metaPixelId) {
      s = W.fbq = function () { s.callMethod ? s.callMethod.apply(s, arguments) : s.queue.push(arguments); };
      s.push = s; s.loaded = true; s.version = "2.0"; s.queue = []; W._fbq = W._fbq || s;
      add("https://connect.facebook.net/en_US/fbevents.js");
      W.fbq("init", C.metaPixelId); W.fbq("track", "PageView");
    }
    if (C.ga4Id) { W.dataLayer = W.dataLayer || []; W.gtag = function () { W.dataLayer.push(arguments); }; W.gtag("js", new Date()); W.gtag("config", C.ga4Id); add("https://www.googletagmanager.com/gtag/js?id=" + C.ga4Id); }
  }
  function add(u) { var x = D.createElement("script"); x.async = true; x.src = u; D.head.appendChild(x); }
  function askConsent() {
    var old = $(".ck"); if (old) old.remove();
    var b = D.createElement("div"); b.className = "ck"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Згода на аналітику");
    b.innerHTML = 'Можна порахувати ваш візит? Це аналітика, щоб сайт був зручнішим. <a href="' + root + 'privacy/#cookies">Докладніше</a><div><button data-c="n">Ні</button><button data-c="y">Так</button></div>';
    b.addEventListener("click", function (e) {
      var c = e.target.dataset.c; if (!c) return;
      var was = get("d_ok"); set("d_ok", c); b.remove();
      if (c === "y" && was !== "y") loadTags(); if (c === "n" && was === "y") location.reload();
    });
    D.body.appendChild(b);
  }
  if ((C.metaPixelId || C.ga4Id || C.clarityId) && FUNNEL) {
    if (get("d_ok") === "y") loadTags();
    else if (get("d_ok") !== "n") setTimeout(function () { if (!$("dialog[open]")) askConsent(); }, 6000);
  }
  $$("[data-consent]").forEach(function (b) { if (!FUNNEL) b.hidden = true; b.addEventListener("click", askConsent); });

  /* Ціни з config.js */
  function money(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0€"; }
  $$("[data-price]").forEach(function (e) { var k = e.dataset.price.split("."); e.textContent = money(C.plans[k[0]][k[1]]); });

  /* Поява блоків, анімація двох фіналів, рух картинки за курсором */
  if ("IntersectionObserver" in W) {
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add(e.target.classList.contains("fin") ? "go" : "in"); if (e.target.classList.contains("fin")) e.target.classList.add("in"); ro.unobserve(e.target); } }); }, { threshold: 0.12 });
    $$(".rv,.fin").forEach(function (e) { ro.observe(e); });
  } else D.documentElement.classList.remove("js");
  /* Заявка: повертає проміс, успіх лише коли сервер відповів ok */
  function send(d) {
    d.sid = sid; d.utm = utm;
    var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 20000);
    return fetch(C.endpoint, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d), signal: ctl.signal, keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(tm); if (!j || !j.ok) { var e = new Error("bad"); e.code = j && j.error; throw e; } return j; });
  }
  /* Відправка у фоні: людина йде далі одразу, а заявка чекає в браузері, доки сервер не відповість ok.
     Три спроби, потім ще раз при наступному відкритті сторінки. Сервер упізнає повтор за ID */
  var KEY = "d_out", DAY = 864e5;
  function box() { return (json(KEY) || []).filter(function (x) { return Date.now() - x.t < DAY; }); }
  function put(l) { if (l.length) set(KEY, JSON.stringify(l)); else try { localStorage.removeItem(KEY); } catch (e) {} }
  function drop(d) { put(box().filter(function (x) { return x.d.id !== d.id || x.d.type !== d.type; })); }
  function push(d) { drop(d); put(box().concat({ t: Date.now(), d: d })); return go(d, 0); }
  function go(d, n) {
    return send(d).then(function (j) { drop(d); return j; }, function (e) {
      if (e.code === "taken" || e.code === "slot" || e.code === "missing" || e.code === "size") { drop(d); throw e; }
      if (n >= 2) throw e;
      return new Promise(function (r) { setTimeout(r, n ? 5000 : 1500); }).then(function () { return go(d, n + 1); });
    });
  }
  function flush() { box().forEach(function (x) { if (x.d.type !== "slot") go(x.d, 0).catch(function () {}); }); }
  function utmLine() { return Object.keys(utm).filter(function (k) { return k.indexOf("utm_") === 0; }).map(function (k) { return utm[k]; }).join(" / ") || (utm.fbclid ? "fb/ig" : "без мітки"); }
  function tg(text) { return "https://t.me/" + C.telegram + (text ? "?text=" + encodeURIComponent(text) : ""); }
  function okContact(v) {
    v = v.trim(); var digits = v.replace(/\D/g, "");
    return /^(https?:\/\/)?(t\.me\/)?@?[a-zA-Z][\w.]{3,}$/.test(v) || (/^[+\d\s()\-]+$/.test(v) && digits.length >= 9 && digits.length <= 15);
  }
  function openDlg(d) { var k = $(".ck"); if (k) k.remove(); if (!d.open) { d.showModal(); D.body.classList.add("lock"); } }
  $$("dialog").forEach(function (d) {
    d.addEventListener("close", function () { D.body.classList.remove("lock"); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
  });
  $$("[data-tg]").forEach(function (a) { a.href = tg(a.dataset.tg); });

  /* Юридичні реквізити */
  $$("[data-legal]").forEach(function (e) {
    var L = C.legal, parts = [L.name || "Владислав, засновник «" + C.brand + "»", L.id, L.address, L.email].filter(Boolean);
    e.textContent = parts.join(", ");
  });

  W.D = { $: $, $$: $$, get: get, set: set, json: json, uid: uid, root: root, page: page, track: track, once: once, money: money, push: push, utmLine: utmLine, tg: tg, okContact: okContact, openDlg: openDlg, utm: utm };
  track("page", { page: page });
  flush();
})();
