/* Seasonal themes: a light festive layer on every page that never covers the content.
   - CALENDAR picks the theme from the visitor's local date. Outside those dates nothing else loads.
   - Preview any theme on any page with ?theme=christmas, ?theme=diwali or ?theme=holi
     (Christmas also takes &look=1, 2 or 3); ?theme=auto ends the preview.
   - A small dock at the bottom-left holds the mascot, which plays or stops the music, and an
     effects on/off button. Both choices are remembered. The music is on by default (the owner's
     choice): browsers block sound until a press, so it starts on the visitor's first mouse, pen or
     touch press (main button). Keys and keyboard clicks don't start it, so it can't talk over a
     screen reader, and the dock comes right after the skip link, so the mascot that stops it is
     among the first Tab stops (WCAG 1.4.2, G170). It waits for the mascot instead on an iPhone or
     iPad (silent switch) and where the choice can't be saved. A visitor who turned the music on
     gets it back on each page with any press.
   - Clicking empty page space adds a small burst (snow, a firework or a puff of colour).
   - With prefers-reduced-motion nothing falls, rises or bursts, and the mascot stays still. */
(function () {
  "use strict";

  /* Month-day ranges, inclusive. Diwali moves between mid-October and mid-November, so its range
     covers both; Holi falls in March in the coming years. */
  var CALENDAR = [
    { theme: "holi", from: "03-01", to: "03-31" },
    { theme: "diwali", from: "10-15", to: "11-15" },
    { theme: "christmas", from: "12-01", to: "12-31" }
  ];

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var storage = function (kind) {
    return {
      get: function (k) { try { return window[kind].getItem(k); } catch (e) { return null; } },
      set: function (k, v) {
        try { if (v === null) window[kind].removeItem(k); else window[kind].setItem(k, v); } catch (e) { /* storage blocked */ }
      }
    };
  };
  var session = storage("sessionStorage"), local = storage("localStorage");

  /* ---------- which theme today (or which preview) ---------- */
  var THEMES = { christmas: 1, diwali: 1, holi: 1 };
  /* own keys only: ?theme=constructor must not reach Object.prototype */
  var isTheme = function (name) { return Object.prototype.hasOwnProperty.call(THEMES, name); };
  var lookOf = function (v) { var n = parseInt(v, 10); return n >= 1 && n <= 3 ? n : 1; };
  var params = new URLSearchParams(location.search);
  var asked = (params.get("theme") || "").toLowerCase();
  /* the link itself decides on its own page, so a preview works even where storage is blocked */
  var fromLink = isTheme(asked) || asked === "off" ? asked + ":" + lookOf(params.get("look")) : null;
  if (asked === "auto") session.set("season-preview", null);
  else if (fromLink) session.set("season-preview", fromLink);

  var mdNum = function (s) { var p = s.split("-"); return parseInt(p[0], 10) * 100 + parseInt(p[1], 10); };
  var fromCalendar = function (d) {
    var v = (d.getMonth() + 1) * 100 + d.getDate();
    for (var i = 0; i < CALENDAR.length; i++) {
      var a = mdNum(CALENDAR[i].from), b = mdNum(CALENDAR[i].to);
      if (a <= b ? (v >= a && v <= b) : (v >= a || v <= b)) return CALENDAR[i].theme;
    }
    return null;
  };

  /* the look each theme uses on its real dates (previews can pick another) */
  var LOOK = { christmas: 1, diwali: 1, holi: 1 };
  var theme, look, preview = asked === "auto" ? null : fromLink || session.get("season-preview");
  if (preview) {
    theme = preview.split(":")[0];
    look = lookOf(preview.split(":")[1]);
  } else {
    theme = fromCalendar(new Date());
    look = theme ? LOOK[theme] : 1;
  }
  if (!isTheme(theme)) return;

  /* ---------- small inline drawings ---------- */
  var SNOWMAN =
    '<svg class="sn" viewBox="0 0 40 52" aria-hidden="true" focusable="false">' +
    '<ellipse cx="20" cy="50" rx="13" ry="1.8" fill="rgba(0,0,0,.22)"/>' +
    '<path class="sn-arm sn-arm-l" d="M9 35 L2.5 28.5 M4.6 30.6 L2 31" stroke="#7a4a26" stroke-width="1.5" stroke-linecap="round" fill="none"/>' +
    '<path class="sn-arm sn-arm-r" d="M31 35 L37.5 28.5 M35.4 30.6 L38 31" stroke="#7a4a26" stroke-width="1.5" stroke-linecap="round" fill="none"/>' +
    '<circle cx="20" cy="38.5" r="11.5" fill="#f7fbff" stroke="#c9d6ea"/>' +
    '<circle cx="20" cy="22" r="8.5" fill="#f7fbff" stroke="#c9d6ea"/>' +
    '<circle cx="20" cy="34" r="1.1" fill="#26314f"/><circle cx="20" cy="39" r="1.1" fill="#26314f"/><circle cx="20" cy="44" r="1.1" fill="#26314f"/>' +
    '<circle cx="17" cy="20.6" r="1" fill="#26314f"/><circle cx="23" cy="20.6" r="1" fill="#26314f"/>' +
    '<path d="M20 22.4 L26.5 23.6 L20 24.7 Z" fill="#ff8a1f"/>' +
    '<path d="M16.6 25.6 Q20 27.6 23.4 25.6" stroke="#26314f" stroke-width=".9" fill="none" stroke-linecap="round"/>' +
    '<path d="M11.6 28.6 Q20 32.4 28.4 28.6 L28.4 31.2 Q20 35 11.6 31.2 Z" fill="#e23b3b"/>' +
    '<path d="M24.6 31.4 L27.4 38 L24.4 38.4 Z" fill="#c42f2f"/>' +
    '<path d="M12.4 15.4 Q15.5 5.5 31 6.8 Q27 10 27.8 15.4 Z" fill="#e23b3b"/>' +
    '<rect x="11.2" y="13.6" width="17.6" height="3.2" rx="1.6" fill="#fff"/>' +
    '<circle cx="31.2" cy="6.8" r="2.2" fill="#fff"/>' +
    '</svg>';

  var diya = function (x, i) {
    return '<g class="dy dy-' + i + '" transform="translate(' + x + ' 0)">' +
      '<circle class="dy-glow" cx="0" cy="19" r="10" fill="url(#dyGlow)"/>' +
      '<path class="dy-flame" d="M0 10.5 C-3.6 17 -3.2 22.4 0 24 C3.2 22.4 3.6 17 0 10.5 Z" fill="url(#dyFlame)"/>' +
      '<path d="M-9.5 25 Q0 36.5 9.5 25 Z" fill="#c4622d"/>' +
      '<path d="M-9.5 25 Q0 28.6 9.5 25" stroke="#e7a15f" stroke-width="1.3" fill="none"/>' +
      '<path d="M-3.4 30.2 Q0 32 3.4 30.2" stroke="#8f3f17" stroke-width=".9" fill="none"/>' +
      '</g>';
  };
  var DIYAS =
    '<svg class="dys" viewBox="0 5 60 29" aria-hidden="true" focusable="false">' +
    '<defs><radialGradient id="dyGlow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="dyFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7b1c"/><stop offset=".55" stop-color="#ffc83d"/><stop offset="1" stop-color="#fff6c2"/></linearGradient></defs>' +
    '<ellipse cx="30" cy="32.2" rx="27" ry="1.4" fill="rgba(0,0,0,.25)"/>' +
    diya(10, 1) + diya(30, 2) + diya(50, 3) + '</svg>';

  var THALI =
    '<svg class="th" viewBox="0 12 50 28" aria-hidden="true" focusable="false">' +
    '<ellipse cx="25" cy="38.4" rx="21" ry="1.4" fill="rgba(0,0,0,.25)"/>' +
    '<ellipse cx="25" cy="31" rx="22" ry="6" fill="#c99617" stroke="#9c740e"/>' +
    '<ellipse cx="25" cy="30" rx="17" ry="3.8" fill="#e0b23a"/>' +
    '<path class="th-m th-m1" d="M9.5 30.5 Q14.5 11 19.5 30.5 Z" fill="#ff3d9a"/>' +
    '<path class="th-m th-m2" d="M20 30.5 Q25 7 30 30.5 Z" fill="#ffd23f"/>' +
    '<path class="th-m th-m3" d="M30.5 30.5 Q35.5 11 40.5 30.5 Z" fill="#20c76a"/>' +
    '<circle cx="12" cy="33.6" r=".9" fill="#ff3d9a"/><circle cx="37" cy="33.4" r=".9" fill="#20c76a"/><circle cx="26" cy="34.2" r=".8" fill="#ffd23f"/>' +
    '</svg>';

  var ICONS = {
    snow: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.8L12 6.3l2.5-2.5M9.5 20.2L12 17.7l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.3 7.2 7.2 2.3-7.2 2.3L12 21.5l-2.3-7.2L2.5 12l7.2-2.3z" fill="currentColor"/></svg>',
    colour: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="7.5" cy="9" r="4" fill="#ff3d9a"/><circle cx="16.5" cy="9" r="4" fill="#ffd23f"/><circle cx="12" cy="16.5" r="4" fill="#20c76a"/></svg>'
  };

  /* ---------- the three themes ---------- */
  var DEFS = {
    christmas: {
      label: "Christmas", mascot: SNOWMAN, icon: ICONS.snow,
      music: "Jingle Bells music", fx: "Snowfall", fxText: "Let it snow", fxTitle: "Turn the snow on or off",
      hint: "Tap the snowman for jingle bells", hintStop: "Tap the snowman to stop the music", hintFx: ""
    },
    diwali: {
      label: "Diwali", mascot: DIYAS, icon: ICONS.spark,
      music: "Diwali music", fx: "Diwali lights and sparkles", fxText: "Lights", fxTitle: "Turn the lights and sparkles on or off",
      hint: "Tap the diyas for music", hintStop: "Tap the diyas to stop the music", hintFx: "Click the page for a sparkle"
    },
    holi: {
      label: "Holi", mascot: THALI, icon: ICONS.colour,
      music: "Holi music", fx: "Holi colours", fxText: "Colours", fxTitle: "Turn the colours on or off",
      hint: "Tap the colours for music", hintStop: "Tap the colours to stop the music", hintFx: "Click the page to throw colour"
    }
  };
  var def = DEFS[theme];
  var key = function (k) { return "season-" + theme + (look > 1 ? look : "") + "-" + k; };

  /* ---------- load the stylesheet, then build the dock ---------- */
  var me = document.currentScript && document.currentScript.src;
  var base = me ? me.replace(/js\/season\.js(\?.*)?$/, "") : "assets/";
  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = base + "css/season.css";
  css.onload = build;
  document.head.appendChild(css);

  function build() {
    var root = document.documentElement;
    root.classList.add("season-" + theme, "season-look-" + look);

    /* Christmas look 2 starts with the snow off, so its switch shows its name. The visible name is
       also the name screen readers hear (WCAG 2.5.3). */
    var namedFx = theme === "christmas" && look === 2;
    var fxName = namedFx ? def.fxText : def.fx;

    var dock = document.createElement("div");
    dock.className = "season-dock" + (namedFx ? " has-fx-text" : "");
    dock.setAttribute("role", "group");
    dock.setAttribute("aria-label", def.label + " effects");
    dock.innerHTML =
      '<span class="season-hint" aria-hidden="true"></span>' +
      '<button type="button" class="season-mascot" aria-pressed="false" aria-label="' + def.music + '" title="Play or stop the music">' + def.mascot + "</button>" +
      '<button type="button" class="season-fx" aria-pressed="false" aria-label="' + fxName + '" title="' + def.fxTitle + '">' +
      def.icon + '<span class="season-fx-text">' + def.fxText + "</span></button>";
    /* Right after the skip link: the dock is fixed to the corner, so nothing moves on screen, but a
       keyboard or screen-reader user reaches the music's off switch at once (WCAG 1.4.2, G170). */
    var skip = document.querySelector(".skip-link");
    document.body.insertBefore(dock, skip && skip.parentNode === document.body ? skip.nextSibling : document.body.firstChild);
    var mascotBtn = dock.querySelector(".season-mascot");
    var fxBtn = dock.querySelector(".season-fx");
    var hint = dock.querySelector(".season-hint");
    if (reduceMotion) fxBtn.hidden = true; // nothing moves, so there is nothing to switch off

    /* Christmas look 3: a string of tiny lights hanging under the header. Placed first in the header
       so the open phone menu, later in the header, paints over them. */
    if (theme === "christmas" && look === 3) {
      var header = document.querySelector(".site-header");
      if (header) {
        var lights = document.createElement("div");
        lights.className = "season-lights";
        lights.setAttribute("aria-hidden", "true");
        var bulbs = "";
        for (var b = 0; b < 26; b++) bulbs += '<i style="--i:' + b + '"></i>';
        lights.innerHTML = bulbs;
        header.insertBefore(lights, header.firstChild);
      }
    }

    /* ---------- effects on/off ---------- */
    var fxOn = (local.get(key("fx")) || (namedFx ? "off" : "on")) === "on";
    var setFx = function (on, remember) {
      fxOn = on;
      fxBtn.setAttribute("aria-pressed", on ? "true" : "false");
      /* on the root, so "off" also stills the diya flames and the header lights (WCAG 2.2.2) */
      root.classList.toggle("season-fx-off", !on);
      if (remember) local.set(key("fx"), on ? "on" : "off");
      if (on) scene.start(); else scene.stop();
    };

    /* ---------- music on/off ----------
       The mascot shows "playing" only while the sound really runs, so it never dances in silence,
       and a press on it always does what the visitor sees. */
    var check = 0, back = 0, pressUndo;
    var show = function (on) {
      mascotBtn.setAttribute("aria-pressed", on ? "true" : "false");
      dock.classList.toggle("is-playing", on);
      if (dock.classList.contains("show-hint")) hint.textContent = hintText(); // "stop" while it plays
    };
    /* Match the mascot to the sound. The engine calls this whenever the sound starts or stops on its
       own (a slow device waking up, a phone call). A hidden tab is left alone: its sound was paused
       on purpose and comes back with the tab. */
    var sync = function () {
      if (music.isPlaying()) {
        clearTimeout(check);
        pressUndo = undefined; // the press counted, so the choice it saved stays
        wait(false); show(true);
      }
      else if (!document.hidden) show(false);
    };
    music.onChange(sync);
    /* still silent: stop, so nothing starts later out of the blue, and the mascot again means "play" */
    var giveUp = function () { if (!music.isPlaying()) music.stop(); sync(); };
    /* asked: the visitor pressed the mascot or chose "on" before, rather than music on by default */
    var play = function (asked) {
      if (!music.start(asked)) return; // no Web Audio in this browser
      clearTimeout(check);
      /* A slow sound device (Bluetooth headphones can take a second or two) starts late, and the song
         with it. Still silent after 5 s means the press didn't count: put back the choice it saved
         and give up. */
      check = setTimeout(function () {
        if (!music.isPlaying() && pressUndo !== undefined) { local.set(key("music"), pressUndo); pressUndo = undefined; }
        giveUp();
      }, 5000);
      sync(); // after arming: sound that already runs (played again during the fade) clears the check
    };
    var pause = function () { clearTimeout(check); pressUndo = undefined; music.stop(); show(false); };
    /* back on the tab: if the browser didn't let the sound run again, stop showing it as playing */
    document.addEventListener("visibilitychange", function () {
      clearTimeout(back);
      if (!document.hidden) back = setTimeout(sync, 800);
    });

    /* The music is on unless the visitor turned it off (the site owner's choice), and that choice
       carries across pages. Browsers allow sound only after a real click, tap or key press, so the
       music waits for the first press that counts. A press on the mascot is the visitor's own
       choice and ends the wait. */
    var GESTURES = ["pointerup", "touchend", "click", "keydown"];
    /* where the browser can't tell us whether a press counts, at least skip keys that never do */
    var NOT_A_GESTURE = /^(Shift|Control|Alt|AltGraph|Meta|OS|CapsLock|NumLock|ScrollLock|PrintScreen|Fn|Escape|Esc)$/;
    var waiting = false;
    var resume = function (e) {
      var ua = navigator.userActivation;
      if (ua ? !ua.hasBeenActive : e.type === "keydown" && NOT_A_GESTURE.test(e.key)) return;
      if (e.button > 0) return; // a right or middle click (menu, new tab) is not a press on the page
      /* the dock's buttons are choices of their own, and a video or sound clip has its own sound */
      if (e.target && e.target.closest && e.target.closest(".season-dock, video, audio")) return;
      var saved = local.get(key("music"));
      if (saved === "off") { wait(false); return; } // turned off in another tab
      /* On by default, only a mouse, pen or touch press (pointerup) starts it: keys, and the clicks a
         keyboard or screen reader makes, must not start music over a screen reader, and a scroll ends
         in pointercancel, not pointerup. A visitor who turned the music on gets it back with any press. */
      if (saved !== "on" && e.type !== "pointerup") return;
      play(saved === "on");
    };
    var wait = function (on) {
      if (on === waiting) return;
      waiting = on;
      for (var i = 0; i < GESTURES.length; i++) {
        if (on) document.addEventListener(GESTURES[i], resume, { capture: true, passive: true });
        else document.removeEventListener(GESTURES[i], resume, true);
      }
    };
    /* Where the choice can't be remembered (storage blocked), a song the visitor stopped would start
       again on every page, so there the music waits for the mascot. */
    local.set("season-probe", "1");
    var canSave = local.get("season-probe") === "1";
    local.set("season-probe", null);
    /* An iPhone or iPad can't tell a page whether its silent switch is on, and music an ordinary tap
       starts has to respect it, so the snowman would dance in silence. There, music the visitor hasn't
       chosen yet waits for the mascot, which then plays it through the switch as asked. */
    var silentSwitch = /iP(hone|ad|od)/.test(navigator.platform) ||
      navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1 || // an iPad asking for desktop pages
      !!navigator.audioSession && navigator.maxTouchPoints > 1;
    var saved = local.get(key("music"));
    if (canSave && (saved === "on" || saved !== "off" && !silentSwitch)) wait(true);
    /* "off" chosen in another tab or window of the site: stop here too, even while this one shows.
       A tab still waiting for its first press reads the choice again at that press. */
    window.addEventListener("storage", function (e) {
      if (e.key === key("music") && e.newValue === "off") pause();
    });

    mascotBtn.addEventListener("click", function () {
      var on = mascotBtn.getAttribute("aria-pressed") !== "true";
      wait(false);
      // the choice from before this press (or the first of several refused ones), to put back if
      // the browser refuses the sound
      if (on && pressUndo === undefined) pressUndo = local.get(key("music"));
      local.set(key("music"), on ? "on" : "off");
      if (on) play(true); else pause();
      if (fxOn) scene.burstFrom(mascotBtn);
      hideHint();
    });
    fxBtn.addEventListener("click", function () { setFx(!fxOn, true); hideHint(); });
    /* A video or sound clip that starts playing takes over: stop the music and stop waiting for a
       press, so it doesn't start over the clip. The saved choice stays; the mascot plays it again. */
    document.addEventListener("play", function (e) {
      if (!e.target || !/^(VIDEO|AUDIO)$/.test(e.target.nodeName)) return;
      // a mascot press whose sound never came: its saved "on" goes, as after the 5 s give-up
      if (pressUndo !== undefined && !music.isPlaying()) local.set(key("music"), pressUndo);
      wait(false);
      pause();
    }, true);

    /* ---------- one-time hint ----------
       Written when it appears, so it offers "click the page" only when a click would do something. */
    var hintShow = 0, hintHide = 0;
    var hintText = function () {
      return (music.isPlaying() ? def.hintStop : def.hint) + (def.hintFx && fxOn && !reduceMotion ? ". " + def.hintFx : "");
    };
    var hideHint = function () { clearTimeout(hintShow); clearTimeout(hintHide); dock.classList.remove("show-hint"); };
    if (session.get(key("hint")) !== "1") {
      session.set(key("hint"), "1");
      hintShow = setTimeout(function () {
        hint.textContent = hintText();
        dock.classList.add("show-hint");
        hintHide = setTimeout(hideHint, 6500);
      }, 2600);
    }

    /* ---------- clicks on empty page space make a small burst ---------- */
    document.addEventListener("click", function (e) {
      if (!fxOn || e.button !== 0) return;
      if (e.target.closest("a, button, input, select, textarea, label, summary, video, [role], [tabindex], .season-dock")) return;
      scene.burst(e.clientX, e.clientY, 1);
    });

    setFx(fxOn, false);
    setTimeout(function () { dock.classList.add("is-in"); }, 40);
  }

  /* =========================================================
     Canvas scene: ambient particles + bursts. Pointer-events none, so it never blocks a click.
     ========================================================= */
  var scene = (function () {
    var canvas = null, g = null, W = 0, H = 0, running = false, last = 0, t = 0, raf = 0;
    var sparks = [], ambient = null;
    var pointer = { x: -999, y: -999, on: false };
    var rand = function (a, b) { return a + Math.random() * (b - a); };
    var pick = function (arr) { return arr[(Math.random() * arr.length) | 0]; };

    var ensure = function () {
      if (canvas || reduceMotion) return !!canvas;
      canvas = document.createElement("canvas");
      canvas.className = "season-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
      g = canvas.getContext("2d");
      ambient = AMBIENT[theme]();
      resize();
      var timer = 0;
      window.addEventListener("resize", function () { clearTimeout(timer); timer = setTimeout(resize, 150); });
      window.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = true;
      }, { passive: true });
      document.addEventListener("pointerleave", function () { pointer.on = false; });
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) pause(); else if (running) loop();
      });
      return true;
    };
    var resize = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      /* the size the canvas is shown at: innerWidth would include a classic scrollbar, which would
         squeeze the drawing and put bursts left of the pointer */
      var vp = document.documentElement;
      W = vp.clientWidth || window.innerWidth; H = vp.clientHeight || window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      ambient.resize();
    };
    var pause = function () { cancelAnimationFrame(raf); raf = 0; };
    var loop = function () {
      if (raf) return;
      last = performance.now();
      var frame = function (now) {
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now; t += dt;
        g.clearRect(0, 0, W, H);
        ambient.step(dt);
        stepSparks(dt);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    /* ---------- bursts (snow puffs, fireworks, colour) ---------- */
    var stepSparks = function (dt) {
      for (var i = sparks.length - 1; i >= 0; i--) {
        var s = sparks[i];
        s.life -= dt;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        var k = Math.max(0, 1 - s.drag * dt);
        s.vx *= k; s.vy = s.vy * k + s.grav * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        var a = Math.min(1, s.life / s.max * 1.6) * s.alpha;
        if (s.cloud) {
          var r = s.r * (1.6 - s.life / s.max * 0.6);
          var grd = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
          grd.addColorStop(0, rgba(s.c, a));
          grd.addColorStop(1, rgba(s.c, 0));
          g.fillStyle = grd;
          g.beginPath(); g.arc(s.x, s.y, r, 0, 6.2832); g.fill();
        } else {
          g.fillStyle = rgba(s.c, a);
          g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.2832); g.fill();
        }
      }
    };
    var rgba = function (hex, a) {
      var n = parseInt(hex.slice(1), 16);
      return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a.toFixed(3) + ")";
    };
    var spark = function (o) {
      sparks.push({ x: o.x, y: o.y, vx: o.vx, vy: o.vy, r: o.r, c: o.c, life: o.life, max: o.life,
        grav: o.grav || 0, drag: o.drag || 0, alpha: o.alpha || 1, cloud: !!o.cloud });
      if (sparks.length > 700) sparks.splice(0, sparks.length - 700);
    };
    var radial = function (x, y, n, speed, opts) {
      for (var i = 0; i < n; i++) {
        var ang = (i / n) * 6.2832 + rand(-0.2, 0.2), v = rand(speed[0], speed[1]);
        spark({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: rand(opts.r[0], opts.r[1]),
          c: typeof opts.c === "function" ? opts.c(i) : opts.c, life: rand(opts.life[0], opts.life[1]),
          grav: opts.grav, drag: opts.drag, alpha: opts.alpha });
      }
    };
    var BURSTS = {
      christmas: function (x, y, size) {
        radial(x, y, Math.round(16 * size), [40, 130 * size], { r: [1, 2.6], c: "#f4f8ff", life: [0.9, 1.5], grav: 70, drag: 1.6, alpha: 0.95 });
      },
      diwali: function (x, y, size) {
        var cols = ["#ffd36b", "#ffb347", "#ff7eb6", "#fff1c1", "#ff9f43"];
        var c1 = pick(cols), c2 = pick(cols);
        radial(x, y, Math.round(30 * size), [60, 150 * size], { r: [1, 2], c: function (i) { return i % 2 ? c1 : c2; }, life: [1, 1.7], grav: 55, drag: 1.1, alpha: 0.9 });
        spark({ x: x, y: y, vx: 0, vy: 0, r: 26 * size, c: c1, life: 0.5, cloud: true, alpha: 0.35 });
      },
      holi: function (x, y, size) {
        var cols = ["#ff3d9a", "#ffd23f", "#20c76a", "#2e8bff", "#ff7a1a", "#a64dff"];
        var c = pick(cols), c2 = pick(cols);
        spark({ x: x, y: y, vx: 0, vy: -6, r: 46 * size, c: c, life: 1.5, cloud: true, alpha: 0.32 });
        radial(x, y, Math.round(34 * size), [70, 260 * size], { r: [1.4, 3.8], c: function (i) { return i % 3 ? c : c2; }, life: [0.8, 1.5], grav: 40, drag: 2.4, alpha: 0.85 });
      }
    };

    /* ---------- ambient layers ---------- */
    var AMBIENT = {
      /* Snow: small, sparse flakes drifting down; the mouse pushes them aside. Look 3 lets them settle. */
      christmas: function () {
        var flakes = [], bank = null, COL = 6;
        var make = function (top) {
          var r = 0.8 + Math.pow(Math.random(), 2) * 2.1;
          return { bx: rand(0, W), y: top ? rand(-40, -6) : rand(0, H), r: r, vy: 13 + r * 10 + rand(0, 8),
            amp: rand(6, 20), fr: rand(0.25, 0.8), ph: rand(0, 6.28), vx: 0, a: rand(0.55, 0.95) };
        };
        var bankAt = function (x) { return bank ? bank[Math.max(0, Math.min(bank.length - 1, Math.round(x / COL)))] : 0; };
        return {
          resize: function () {
            var n = Math.round(Math.min(90, Math.max(18, W * H / 15000)));
            while (flakes.length < n) flakes.push(make(false));
            flakes.length = n;
            if (look === 3) {
              var old = bank;
              bank = new Float32Array(Math.ceil(W / COL) + 1);
              for (var i = 0; i < bank.length; i++) bank[i] = old && old[i] !== undefined ? old[i] : 3 + Math.sin(i * 0.21) * 1.5 + Math.sin(i * 0.05) * 1.5;
            }
          },
          step: function (dt) {
            g.fillStyle = "#f4f8ff";
            for (var i = 0; i < flakes.length; i++) {
              var f = flakes[i];
              var x = f.bx + Math.sin(t * f.fr + f.ph) * f.amp;
              if (pointer.on) {
                var dx = x - pointer.x, dy = f.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 8100) { var d = Math.sqrt(d2) || 1; f.vx += (dx / d) * (90 - d) * 5 * dt; }
              }
              f.vx *= 0.95;
              f.bx += f.vx * dt;
              f.y += f.vy * dt;
              if (f.bx < -30) f.bx += W + 60; else if (f.bx > W + 30) f.bx -= W + 60;
              var floor = H - bankAt(x);
              if (f.y > floor) {
                if (bank && x > 0 && x < W) {
                  var c = Math.round(x / COL);
                  for (var j = -2; j <= 2; j++) {
                    var k = c + j;
                    if (k >= 0 && k < bank.length) bank[k] = Math.min(9, bank[k] + (j === 0 ? 1.2 : Math.abs(j) === 1 ? 0.8 : 0.35) * f.r * 0.5);
                  }
                }
                flakes[i] = make(true);
                continue;
              }
              g.globalAlpha = f.a;
              g.beginPath(); g.arc(x, f.y, f.r, 0, 6.2832); g.fill();
            }
            g.globalAlpha = 1;
            if (bank) {
              for (var m = 0; m < bank.length; m++) bank[m] = Math.max(1.5, bank[m] - 0.05 * dt);
              g.beginPath(); g.moveTo(0, H);
              for (var q = 0; q < bank.length; q++) g.lineTo(q * COL, H - bank[q]);
              g.lineTo(W, H); g.closePath();
              g.fillStyle = "rgba(244,248,255,.92)";
              g.fill();
            }
          }
        };
      },
      /* Diwali: golden embers rising slowly, and now and then a small firework high up. */
      diwali: function () {
        var embers = [], next = 3;
        var make = function (bottom) {
          return { x: rand(0, W), y: bottom ? H + rand(4, 40) : rand(0, H), r: rand(0.7, 1.8), vy: rand(9, 24),
            amp: rand(4, 14), fr: rand(0.3, 0.9), ph: rand(0, 6.28), tw: rand(1.5, 3.5), c: pick(["#ffd36b", "#ffb347", "#ff9f43", "#fff1c1"]) };
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(45, Math.max(14, W * H / 26000)));
            while (embers.length < n) embers.push(make(false));
            embers.length = n;
          },
          step: function (dt) {
            for (var i = 0; i < embers.length; i++) {
              var e = embers[i];
              e.y -= e.vy * dt;
              if (e.y < -10) { embers[i] = make(true); continue; }
              var x = e.x + Math.sin(t * e.fr + e.ph) * e.amp;
              var a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * e.tw + e.ph));
              g.fillStyle = rgba(e.c, a);
              g.beginPath(); g.arc(x, e.y, e.r, 0, 6.2832); g.fill();
            }
            next -= dt;
            if (next <= 0) {
              next = rand(8, 14);
              BURSTS.diwali(rand(W * 0.12, W * 0.88), rand(H * 0.1, H * 0.34), 0.75);
            }
          }
        };
      },
      /* Holi: a few faint clouds of colour drifting across the page. */
      holi: function () {
        var blobs = [];
        var cols = ["#ff3d9a", "#ffd23f", "#20c76a", "#2e8bff", "#ff7a1a", "#a64dff"];
        return {
          resize: function () {
            var n = W < 700 ? 4 : 7;
            while (blobs.length < n) {
              blobs.push({ x: rand(0, W), y: rand(0, H), r: rand(55, 120), vx: rand(-9, 9), vy: rand(-6, 6),
                c: cols[blobs.length % cols.length], ph: rand(0, 6.28) });
            }
            blobs.length = n;
          },
          step: function (dt) {
            for (var i = 0; i < blobs.length; i++) {
              var b = blobs[i];
              b.x += b.vx * dt; b.y += b.vy * dt;
              if (b.x < -b.r) b.x = W + b.r; else if (b.x > W + b.r) b.x = -b.r;
              if (b.y < -b.r) b.y = H + b.r; else if (b.y > H + b.r) b.y = -b.r;
              var a = 0.06 + 0.025 * Math.sin(t * 0.5 + b.ph);
              var grd = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
              grd.addColorStop(0, rgba(b.c, a));
              grd.addColorStop(1, rgba(b.c, 0));
              g.fillStyle = grd;
              g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.2832); g.fill();
            }
          }
        };
      }
    };

    return {
      start: function () {
        if (!ensure()) return;
        canvas.hidden = false;
        running = true;
        if (!document.hidden) loop();
      },
      stop: function () {
        running = false;
        if (!canvas) return;
        pause();
        sparks.length = 0;
        g.clearRect(0, 0, W, H);
        canvas.hidden = true;
      },
      burst: function (x, y, size) {
        if (!running || reduceMotion) return;
        BURSTS[theme](x, y, size);
      },
      burstFrom: function (el) {
        var r = el.getBoundingClientRect();
        this.burst(r.left + r.width / 2, r.top + r.height * 0.35, 0.8);
      }
    };
  })();

  /* =========================================================
     Music: tiny synthesizer (Web Audio). No audio files to download.
     Jingle Bells (1857) is in the public domain; the Diwali and Holi tunes are written for this site.
     ========================================================= */
  var music = (function () {
    var ctx = null, bus = null, out = null, noiseBuf = null, timer = 0, playing = false;
    var song = null, loopStart = 0, idx = 0, anchored = false, onChange = null;

    var freq = function (n) {
      var m = /^([A-G])(#|b)?(\d)$/.exec(n);
      var semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
      return 440 * Math.pow(2, ((parseInt(m[3], 10) + 1) * 12 + semi - 69) / 12);
    };

    /* a note built from a few sine/triangle partials, with an optional closing low-pass */
    var tone = function (t, f, v, attack, decay, partials, type, lp) {
      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(v, t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
      if (lp) {
        var filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(lp[0], t);
        filt.frequency.exponentialRampToValueAtTime(lp[1], t + attack + decay);
        env.connect(filt); filt.connect(bus);
      } else {
        env.connect(bus);
      }
      for (var i = 0; i < partials.length; i++) {
        var o = ctx.createOscillator(), pg = ctx.createGain();
        o.type = type || "sine";
        o.frequency.setValueAtTime(f * partials[i][0], t);
        pg.gain.value = partials[i][1];
        o.connect(pg); pg.connect(env);
        o.start(t); o.stop(t + attack + decay + 0.05);
      }
    };
    var hiss = function (t, v, dur, f, q) {
      var s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), env = ctx.createGain();
      s.buffer = noiseBuf;
      bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(v, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(bp); bp.connect(env); env.connect(bus);
      s.start(t); s.stop(t + dur + 0.02);
    };
    var thump = function (t, v, f0, f1, dur) {
      var o = ctx.createOscillator(), env = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(v, t + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(env); env.connect(bus);
      o.start(t); o.stop(t + dur + 0.02);
    };
    var flute = function (t, f, d, v) {
      var o = ctx.createOscillator(), o2 = ctx.createOscillator(), lfo = ctx.createOscillator();
      var depth = ctx.createGain(), g2 = ctx.createGain(), env = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f, t);
      o2.type = "triangle"; o2.frequency.setValueAtTime(f * 2, t); g2.gain.value = 0.07;
      lfo.frequency.value = 5.4;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(f * 0.006, t + 0.25);
      lfo.connect(depth); depth.connect(o.frequency);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(v, t + 0.05);
      env.gain.setValueAtTime(v, t + Math.max(0.06, d - 0.06));
      env.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.14);
      o.connect(env); o2.connect(g2); g2.connect(env); env.connect(bus);
      [o, o2, lfo].forEach(function (x) { x.start(t); x.stop(t + d + 0.2); });
    };

    var VOICE = {
      bell: function (t, f, d, v) { tone(t, f, v, 0.006, Math.max(0.9, d * 1.5), [[1, 1], [2, 0.42], [3, 0.15], [4.07, 0.07]]); },
      bass: function (t, f, d, v) { tone(t, f, v, 0.02, Math.max(0.6, d * 0.9), [[1, 1], [2, 0.2]]); },
      pluck: function (t, f, d, v) { tone(t, f, v, 0.004, Math.max(1, d * 1.6), [[1, 1], [2, 0.3], [3, 0.12]], "triangle", [3400, 700]); },
      drone: function (t, f, d, v) { tone(t, f, v, 0.9, d, [[1, 1], [1.5, 0.55], [2, 0.3]]); },
      temple: function (t, f, d, v) { tone(t, f, v, 0.004, 3.2, [[1, 1], [2.32, 0.5], [4.25, 0.25], [6.1, 0.1]]); },
      flute: function (t, f, d, v) { flute(t, f, d, v); },
      shaker: function (t, f, d, v) { hiss(t, v, 0.09, 7600, 1.3); },
      dha: function (t, f, d, v) { thump(t, v, 150, 55, 0.24); hiss(t, v * 0.25, 0.06, 1900, 2.5); },
      ge: function (t, f, d, v) { thump(t, v, 120, 50, 0.2); },
      na: function (t, f, d, v) { hiss(t, v, 0.07, 2100, 3); thump(t, v * 0.5, 420, 330, 0.06); }
    };

    /* melody [note, beats] list -> timed events */
    var line = function (voice, vel, notes, at) {
      var out2 = [], beat = at || 0;
      for (var i = 0; i < notes.length; i++) {
        if (notes[i][0]) out2.push([beat, voice, freq(notes[i][0]), notes[i][1], vel]);
        beat += notes[i][1];
      }
      return out2;
    };
    var SONGS = {
      christmas: function () {
        var A = [["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4],
          ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5], ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5]];
        var mel = A.concat([["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1], ["D5", 2], ["G5", 2]], A,
          [["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1], ["C5", 4]]);
        var ev = line("bell", 0.2, mel);
        var roots = ["C3", "C3", "C3", "C3", "F3", "C3", "D3", "G3", "C3", "C3", "C3", "C3", "F3", "C3", "G3", "C3"];
        for (var bar = 0; bar < 16; bar++) {
          ev.push([bar * 4, "bass", freq(roots[bar]), 2, 0.11], [bar * 4 + 2, "bass", freq(roots[bar]), 2, 0.08]);
          for (var b = 0; b < 4; b++) {
            ev.push([bar * 4 + b, "shaker", 0, 0, b % 2 ? 0.05 : 0.03], [bar * 4 + b + 0.5, "shaker", 0, 0, 0.015]);
          }
        }
        return { bpm: 118, beats: 68, events: ev };
      },
      diwali: function () {
        var mel = [["G4", 1], ["A4", 1], ["B4", 1], ["D5", 1], ["C5", 1.5], ["B4", 0.5], ["A4", 2], ["G4", 1], ["F#4", 1], ["E4", 1], ["F#4", 1], ["G4", 4],
          ["E4", 1], ["F#4", 1], ["G4", 1], ["A4", 1], ["B4", 1], ["A4", 0.5], ["B4", 0.5], ["C5", 2], ["B4", 1], ["A4", 1], ["G4", 1], ["F#4", 1], ["E4", 1], ["D4", 1], ["C4", 2]];
        var ev = line("pluck", 0.2, mel);
        ev.push([0, "temple", freq("C6"), 1, 0.05]);
        for (var bar = 0; bar < 8; bar++) {
          ev.push([bar * 4, "drone", freq("C3"), 4.2, 0.045], [bar * 4 + 2, "drone", freq("G3"), 3.2, 0.025]);
        }
        return { bpm: 72, beats: 34, events: ev };
      },
      holi: function () {
        var mel = [["D5", 1], ["E5", 0.5], ["D5", 0.5], ["B4", 1], ["A4", 1], ["G4", 1], ["A4", 0.5], ["B4", 0.5], ["D5", 2],
          ["E5", 1], ["G5", 0.5], ["E5", 0.5], ["D5", 1], ["B4", 1], ["A4", 3], [0, 1],
          ["B4", 1], ["D5", 1], ["E5", 1], ["G5", 1], ["E5", 1], ["D5", 0.5], ["B4", 0.5], ["A4", 2],
          ["G4", 1], ["A4", 1], ["B4", 0.5], ["A4", 0.5], ["G4", 1], ["G4", 3], [0, 1]];
        var ev = line("flute", 0.15, mel);
        /* keherwa theka on the dholak: dha ge na ti | na ke dhi na */
        var theka = [["dha", 0, 0.26], ["ge", 0.5, 0.16], ["na", 1, 0.1], ["na", 1.5, 0.05], ["na", 2, 0.1], ["na", 2.5, 0.05], ["dha", 3, 0.24], ["na", 3.5, 0.1]];
        for (var bar = 0; bar < 8; bar++) {
          for (var i = 0; i < theka.length; i++) ev.push([bar * 4 + theka[i][1], theka[i][0], 0, 0, theka[i][2]]);
        }
        return { bpm: 100, beats: 32, events: ev };
      }
    };

    var schedule = function () {
      /* Nothing is queued while the browser holds the sound back: its clock stands still then, so
         every refused try would stack another copy of the opening notes. The song starts from the
         first moment the sound really runs. */
      if (!live()) return;
      if (!anchored) { anchored = true; loopStart = ctx.currentTime + 0.12; idx = 0; }
      var spb = 60 / song.bpm, horizon = ctx.currentTime + 0.3;
      while (true) {
        var e = song.events[idx], at = loopStart + e[0] * spb;
        if (at > horizon) break;
        if (at >= ctx.currentTime - 0.02) VOICE[e[1]](at, e[2], e[3] * spb, e[4]);
        idx++;
        if (idx >= song.events.length) { idx = 0; loopStart += song.beats * spb; }
      }
    };

    /* resume() and suspend() return promises; a refused one must not reach the console (the dock's
       own check notices when the browser holds the sound back) */
    var quiet = function (p) { if (p && p.catch) p.catch(function () {}); };
    /* The visitor asked for music, so say it is music: otherwise an iPhone set to silent mutes Web
       Audio while the mascot dances. Safari's Audio Session API; other browsers skip this. */
    var audioType = function (t) {
      try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { /* not settable */ }
    };
    /* the browser lets the sound run (a very old context without a state always does) */
    var live = function () { return !ctx.state || ctx.state === "running"; };

    document.addEventListener("visibilitychange", function () {
      if (!ctx || !playing) return;
      // turned off in another tab or page while this one was hidden: stay off
      if (!document.hidden && local.get(key("music")) === "off") { api.stop(); if (onChange) onChange(); return; }
      quiet(document.hidden ? ctx.suspend() : ctx.resume());
    });

    var api = {
      start: function (asked) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        /* Only music the visitor asked for plays through an iPhone's silent switch and pauses their
           other audio. Music on by default keeps the page's default type, which respects both. */
        if (asked) audioType("playback");
        if (!ctx) {
          ctx = new AC();
          out = ctx.createGain();
          out.gain.value = 0.0001;
          var comp = ctx.createDynamicsCompressor();
          bus = ctx.createGain();
          bus.connect(comp); comp.connect(out); out.connect(ctx.destination);
          noiseBuf = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.3), ctx.sampleRate);
          var data = noiseBuf.getChannelData(0);
          for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
          song = SONGS[theme]();
          song.events.sort(function (a, b) { return a[0] - b[0]; });
          /* the moment the browser lets the sound run, start the song; and tell the dock whenever
             the sound starts or stops running */
          if (ctx.addEventListener) ctx.addEventListener("statechange", function () {
            if (!playing) return;
            schedule();
            if (onChange) onChange();
          });
        }
        /* already playing: ask again, in case an earlier press didn't count as one that allows sound */
        if (playing) { quiet(ctx.resume()); return true; }
        playing = true;
        anchored = false;
        quiet(ctx.resume());
        var now = ctx.currentTime;
        out.gain.cancelScheduledValues(now);
        out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), now);
        out.gain.exponentialRampToValueAtTime(0.55, now + 0.6);
        schedule();
        timer = setInterval(schedule, 60);
        return true;
      },
      stop: function () {
        if (!ctx || !playing) return;
        playing = false;
        clearInterval(timer);
        var now = ctx.currentTime;
        out.gain.cancelScheduledValues(now);
        out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), now);
        out.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        setTimeout(function () {
          if (playing) return; // played again in the meantime
          quiet(ctx.suspend());
          audioType("auto"); // the page's default again, so it holds nothing while silent
        }, 420);
      },
      /* playing and audible: started, and the browser lets the sound run */
      isPlaying: function () { return playing && !!ctx && live(); },
      /* the dock's callback for when the sound starts or stops running on its own */
      onChange: function (cb) { onChange = cb; }
    };
    return api;
  })();
})();
