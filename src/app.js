(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "Curtain open" : "Curtain closed"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("photobooth-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["bo", "#booths"], ["nu", "#numbers"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* the booth: four flashes, then the strip develops and drops out. By default it draws a sitter; with permission it uses the camera, and nothing leaves the device. */
  (function () {
    var c = document.getElementById("pb-c"); if (!c) return;
    var g = c.getContext("2d"), go = document.getElementById("pb-go"), cam = document.getElementById("pb-cam"), out = document.getElementById("pb-o"), fl = document.getElementById("pb-f"), slot = document.getElementById("pb-s");
    var FW = 150, FH = 112, M = 9, W = FW + M * 2, H = (FH + M) * 4 + M, busy = false, video = null, frames = [], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    c.width = W; c.height = H;
    function say(t) { out.textContent = t; }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function sitter() {
      var f = document.createElement("canvas"); f.width = FW; f.height = FH; var x = f.getContext("2d");
      x.fillStyle = "#8d8d8d"; x.fillRect(0, 0, FW, FH);
      for (var i = 0; i < 9; i++) { x.fillStyle = i % 2 ? "#7b7b7b" : "#9a9a9a"; x.fillRect(i * 18, 0, 9, FH); }
      var cx = FW / 2 + rnd(-16, 16), cy = 52 + rnd(-6, 6), tilt = rnd(-.35, .35), look = rnd(-5, 5);
      x.fillStyle = "#2b2b2b"; x.beginPath(); x.ellipse(cx, FH + 16, 52, 40, 0, 0, 7); x.fill();
      x.save(); x.translate(cx, cy); x.rotate(tilt);
      x.fillStyle = "#1a1a1a"; x.beginPath(); x.ellipse(0, -8, 31, 33, 0, 0, 7); x.fill();
      x.fillStyle = "#e4e4e4"; x.beginPath(); x.ellipse(0, 0, 25, 30, 0, 0, 7); x.fill();
      x.fillStyle = "#1a1a1a"; x.beginPath(); x.ellipse(0, -22, 26, 13, 0, Math.PI, 0); x.fill();
      var k = Math.floor(rnd(0, 4));
      x.fillStyle = "#111"; x.strokeStyle = "#111"; x.lineWidth = 2.2; x.lineCap = "round";
      if (k === 1) { x.beginPath(); x.moveTo(-14 + look, -4); x.lineTo(-6 + look, -4); x.moveTo(6 + look, -4); x.lineTo(14 + look, -4); x.stroke(); }
      else { x.beginPath(); x.arc(-10 + look, -4, 2.6, 0, 7); x.arc(10 + look, -4, 2.6, 0, 7); x.fill(); }
      if (Math.random() < .35) { x.beginPath(); x.arc(-10 + look, -4, 7, 0, 7); x.moveTo(17 + look, -4); x.arc(10 + look, -4, 7, 0, 7); x.moveTo(-3 + look, -4); x.lineTo(3 + look, -4); x.stroke(); }
      x.beginPath();
      if (k === 0) x.arc(0, 8, 9, .15 * Math.PI, .85 * Math.PI); else if (k === 2) x.ellipse(0, 13, 5, 6, 0, 0, 7); else if (k === 3) { x.moveTo(-8, 12); x.lineTo(8, 12); } else x.arc(0, 18, 8, 1.15 * Math.PI, 1.85 * Math.PI);
      x.stroke(); if (k === 2) { x.fillStyle = "#555"; x.fill(); }
      x.restore(); return f;
    }
    function grab() {
      if (!video) return sitter();
      var f = document.createElement("canvas"); f.width = FW; f.height = FH; var x = f.getContext("2d"), vw = video.videoWidth, vh = video.videoHeight, s = Math.max(FW / vw, FH / vh);
      x.translate(FW, 0); x.scale(-1, 1); x.filter = "grayscale(1) contrast(1.25)"; x.drawImage(video, (FW - vw * s) / 2, (FH - vh * s) / 2, vw * s, vh * s); return f;
    }
    function paint(a) {
      g.fillStyle = "#f3ead8"; g.fillRect(0, 0, W, H);
      frames.forEach(function (f, i) {
        var y = M + i * (FH + M); g.fillStyle = "#e6dcc6"; g.fillRect(M, y, FW, FH);
        g.globalAlpha = a; g.drawImage(f, M, y); g.globalCompositeOperation = "multiply"; g.fillStyle = "#e8c9a0"; g.fillRect(M, y, FW, FH); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      });
    }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function run() {
      if (busy) return; busy = true; frames = []; slot.classList.remove("out"); paint(0); var p = Promise.resolve();
      for (var i = 0; i < 4; i++) (function (i) {
        p = p.then(function () { say("Pose " + (i + 1) + " of 4"); return wait(calm ? 500 : 1100); }).then(function () { frames.push(grab()); fl.classList.add("on"); return wait(140); }).then(function () { fl.classList.remove("on"); return wait(300); });
      })(i);
      var T = ["Developer", "Water", "Bleach", "Water", "Clearing bath", "Water", "Toner", "Water"];
      T.forEach(function (t, j) { p = p.then(function () { say(t); paint(j < 2 ? 0 : (j - 1) / 6); return wait(calm ? 200 : 620); }); });
      p.then(function () { paint(1); slot.classList.add("out"); say("Still wet. The only copy."); busy = false; });
    }
    go.addEventListener("click", run);
    cam.addEventListener("click", function () {
      if (video) { video.srcObject.getTracks().forEach(function (t) { t.stop(); }); video = null; cam.textContent = "Use my camera"; say("Camera off."); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say("No camera here. It will draw a sitter."); return; }
      navigator.mediaDevices.getUserMedia({video: {facingMode: "user"}, audio: false}).then(function (s) {
        video = document.createElement("video"); video.muted = true; video.playsInline = true; video.srcObject = s; video.play(); cam.textContent = "Turn camera off"; say("Camera on. Pictures stay on this device.");
      }).catch(function () { say("No camera. It will draw a sitter."); });
    });
    paint(0);
  })();

  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }

  /* search: built for people who can't name the thing. Loads its text on first use. */
  (function () {
    var q = $("fq"), out = $("fo"), wall = $("fn"), say = $("fs"), rnd = $("fr"), data = null, wait = null;
    if (!q) return;
    var STOP = {}; "a an the of in on at to is it its was were are be do does did and or that this there thing things what why how when who where which my i you they he she so with for from photo photos booth booths photobooth picture pictures machine some something one have has had like about because can".split(" ").forEach(function (w) { STOP[w] = 1; });
    function stem(w) { return w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, function (m) { return w.length - m.length > 2 ? "" : m; }); }
    function words(s) { return norm(s).replace(/[^a-z0-9']+/g, " ").trim().split(" ").filter(Boolean); }
    function load() {
      if (!wait) wait = fetch("/finds.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        d.forEach(function (x) { x.h = words(x.heading).map(stem); x.a = words(x.also).map(stem); x.t = words(x.text).map(stem); }); data = d; return d;
      }).catch(function (e) { wait = null; throw e; });
      return wait;
    }
    function hit(list, w) { var n = 0; for (var i = 0; i < list.length; i++) if (list[i] === w || (w.length > 3 && list[i].indexOf(w) === 0)) n++; return n; }
    function find(text) {
      var raw = words(text), ws = raw.filter(function (w) { return !STOP[w]; }); if (!ws.length) ws = raw; ws = ws.map(stem);
      if (!ws.length) return [];
      var df = ws.map(function (w) { return data.filter(function (x) { return hit(x.h, w) || hit(x.a, w) || hit(x.t, w); }).length; });
      return data.map(function (x) {
        var s = 0, got = 0;
        ws.forEach(function (w, i) { var v = 9 * Math.min(1, hit(x.h, w)) + 8 * Math.min(1, hit(x.a, w)) + Math.min(3, hit(x.t, w)); if (v) { got++; s += v * Math.log(1 + data.length / df[i]); } });
        return { x: x, s: s * Math.pow(got / ws.length, 1.5), ws: ws };
      }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).filter(function (r, i, l) { return i < 2 || r.s > l[0].s * 0.3; }).slice(0, 6);
    }
    window.photoboothFind = function (t) { return load().then(function () { return find(t).map(function (r) { return { heading: r.x.heading, url: r.x.url }; }); }); };
    function snip(r) {
      var ss = r.x.text.match(/[^.?!]+[.?!]*/g) || [r.x.text], best = 0, top = -1;
      ss.forEach(function (t, i) { var ts = words(t).map(stem), n = r.ws.filter(function (w) { return hit(ts, w); }).length; if (n > top) { top = n; best = i; } });
      var t = ss.slice(best, best + 2).join("").trim(); return t.length > 190 ? t.slice(0, 187).replace(/\s\S*$/, "") + "..." : t;
    }
    function put(el, text, ws) { text.split(/(\s+)/).forEach(function (p) { var w = words(p).map(stem)[0]; if (w && ws.some(function (k) { return hit([w], k); })) { var m = document.createElement("mark"); m.textContent = p; el.appendChild(m); } else el.appendChild(document.createTextNode(p)); }); }
    function show() {
      var t = q.value.trim();
      if (!t) { out.hidden = true; wall.hidden = false; say.textContent = ""; return; }
      load().then(function () {
        if (q.value.trim() !== t) return;
        var rs = find(t); out.textContent = "";
        rs.forEach(function (r) { var li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"); a.href = r.x.url; b.textContent = r.x.heading; put(s, snip(r), r.ws); a.appendChild(b); a.appendChild(s); li.appendChild(a); out.appendChild(li); });
        if (!rs.length) { var li = document.createElement("li"); li.textContent = "Nothing matches that. Try one plain word for what you saw or heard."; li.style.padding = "1rem 0"; out.appendChild(li); }
        var l2 = document.createElement("li"), a2 = document.createElement("a"); a2.href = "https://deepdive.cold.fyi/#q-" + encodeURIComponent(t); a2.textContent = "Search every guide"; l2.appendChild(a2); out.appendChild(l2);
        out.hidden = false; wall.hidden = rs.length > 0; say.textContent = rs.length + " results";
      }).catch(function () { out.textContent = ""; var li = document.createElement("li"); li.textContent = "Search didn't load. Check your connection and type again."; li.style.padding = "1rem 0"; out.appendChild(li); out.hidden = false; });
    }
    q.addEventListener("input", show); q.addEventListener("focus", function () { load().catch(function () {}); });
    q.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = out.querySelector("a"); if (a && !out.hidden) location.href = a.href; } });
    rnd.addEventListener("click", function () { load().then(function (d) { location.href = d[Math.floor(Math.random() * d.length)].url; }).catch(function () { location.href = "/odd/"; }); });
    function jump() { if (location.hash === "#find") setTimeout(function () { q.focus(); }, 60); } jump(); window.addEventListener("hashchange", jump);
    if (q.value) show();
  })();
})();
