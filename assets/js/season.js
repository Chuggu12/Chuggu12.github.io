/* Seasonal themes: a light festive layer on every page that never covers the content.
   - CALENDAR picks the theme from the visitor's local date. Outside those dates nothing else loads.
   - Every day of the year has a theme. Preview any of them on any page with ?theme=<name>: newyear,
     kites, basant, holi, baisakhi, summer, monsoon, independence, onam, navratri, diwali, autumn or
     christmas (Christmas also takes &look=1, 2 or 3); ?theme=auto ends the preview.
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
    { theme: "newyear", from: "01-01", to: "01-07" },
    { theme: "kites", from: "01-08", to: "01-31" },
    { theme: "basant", from: "02-01", to: "02-29" },
    { theme: "holi", from: "03-01", to: "03-31" },
    { theme: "baisakhi", from: "04-01", to: "04-30" },
    { theme: "summer", from: "05-01", to: "05-31" },
    { theme: "monsoon", from: "06-01", to: "07-31" },
    { theme: "independence", from: "08-01", to: "08-20" },
    { theme: "onam", from: "08-21", to: "09-30" },
    { theme: "navratri", from: "10-01", to: "10-14" },
    { theme: "diwali", from: "10-15", to: "11-15" },
    { theme: "autumn", from: "11-16", to: "11-30" },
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
  var THEMES = { christmas: 1, diwali: 1, holi: 1, newyear: 1, kites: 1, basant: 1, baisakhi: 1, summer: 1, monsoon: 1, independence: 1, onam: 1, navratri: 1, autumn: 1 };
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
  var LOOK = { christmas: 1, diwali: 1, holi: 1, newyear: 1, kites: 1, basant: 1, baisakhi: 1, summer: 1, monsoon: 1, independence: 1, onam: 1, navratri: 1, autumn: 1 };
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

  /* A party popper: a striped paper cone with three curly streamers and a few bits of confetti.
     While the music plays the popper wiggles about its tip (.ny-pop) and the streamers puff out of
     the mouth (.ny-puff), the confetti a little further (.ny-bits). The puffs only move, so they
     need no transform origin. */
  var POPPER =
    '<svg class="ny" viewBox="5 1 42 45" aria-hidden="true" focusable="false">' +
    '<ellipse cx="21" cy="44.4" rx="14" ry="1.6" fill="rgba(0,0,0,.25)"/>' +
    '<g class="ny-pop">' +
    '<path d="M9 42 L18.6 19.4 L29.6 28.6 Z" fill="#ffc93c"/>' +
    '<path d="M10.6 38.2 L15.2 38 L18.1 36.1 L12 35 ZM13.3 31.8 L21 34.2 L23.8 32.4 L14.7 28.6 ZM16 25.5 L26.7 30.5 L29.6 28.6 L17.3 22.3 Z" fill="#ff4f9a"/>' +
    '<path d="M9 42 L25 24.8 L29.6 28.6 Z" fill="#7a1f45" opacity=".22"/>' +
    '<path d="M11.9 38.3 L17.7 24.7" stroke="#fff6d6" stroke-width="1" stroke-linecap="round" opacity=".6"/>' +
    '<ellipse cx="24.1" cy="24" rx="7.2" ry="2.6" transform="rotate(40 24.1 24)" fill="#4a1747" stroke="#ffe89a" stroke-width="1.2"/>' +
    '<g class="ny-puff" fill="none" stroke-width="1.7" stroke-linecap="round">' +
    '<path d="M22.4 22 C22.4 21.6 22.5 20.3 22.5 19.5 C22.4 18.7 22.4 17.9 21.8 17.2 C21.3 16.5 19.8 16 19.2 15.3 C18.7 14.6 18.4 13.8 18.6 12.9 C18.8 12 20.1 10.9 20.5 10 C20.9 9.1 21.4 8.1 21.1 7.4 C20.8 6.6 19 5.8 18.5 5.5" stroke="#eef3fb"/>' +
    '<path d="M24.5 23.5 C24.8 23.2 25.9 22.3 26.5 21.7 C27.1 21 27.9 20.4 28.2 19.6 C28.6 18.7 28.4 17.5 28.6 16.5 C28.9 15.6 29.2 14.7 29.8 14.1 C30.5 13.4 31.7 13 32.4 12.6 C33.2 12.2 33.7 11.7 34.3 11.6 C34.9 11.6 35.7 11.8 36.2 12.2 C36.7 12.6 37 13.3 37.1 13.8 C37.2 14.4 36.9 15.1 36.6 15.5 C36.3 15.9 35.7 16.2 35.3 16.3 C34.8 16.3 34.2 16.2 33.9 15.9 C33.5 15.7 33.2 15.2 33.2 14.8 C33.1 14.4 33.3 13.9 33.5 13.6 C33.7 13.3 34.2 13.2 34.4 13.1" stroke="#36d6c6"/>' +
    '<path d="M26.4 25.4 C26.7 25.2 27.8 24.7 28.6 24.6 C29.3 24.4 30.1 24.2 30.9 24.5 C31.7 24.8 32.5 26.1 33.3 26.4 C34.1 26.7 34.9 26.8 35.6 26.4 C36.3 25.9 37 24.3 37.7 23.7 C38.4 23 39.1 22.3 39.9 22.4 C40.7 22.5 41.9 23.9 42.3 24.2" stroke="#ff5fa8"/>' +
    '<g class="ny-bits">' +
    '<rect x="33.6" y="2.6" width="3.2" height="1.9" rx=".5" transform="rotate(28 35.2 3.55)" fill="#ffcf4d"/>' +
    '<rect x="40.4" y="13.6" width="3.2" height="1.9" rx=".5" transform="rotate(-32 42 14.55)" fill="#ffcf4d"/>' +
    '<circle cx="27.6" cy="6.4" r="1.1" fill="#ff5fa8"/><circle cx="44.6" cy="20.6" r="1" fill="#eef3fb"/><circle cx="16.4" cy="9.6" r="1" fill="#36d6c6"/>' +
    '</g></g></g></svg>';

  var KITE =
    '<svg class="kt" viewBox="0 0 44 52" aria-hidden="true" focusable="false">' +
    '<ellipse cx="22" cy="50.4" rx="9" ry="1.3" fill="rgba(0,0,0,.22)"/>' +
    '<g class="kt-f">' +
    '<g class="kt-t">' +
    '<path d="M22 36 Q18 39.2 22 42.4 Q26 45.6 22 48.2" stroke="#fff2b3" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
    '<path d="M22 42.4 L19.2 40.8 L19.2 44 Z M22 42.4 L24.8 40.8 L24.8 44 Z" fill="#ff4f8b"/>' +
    '</g>' +
    '<path d="M22 2 L6 17 L22 32 Z" fill="#ff4f8b"/>' +
    '<path d="M22 2 L38 17 L22 32 Z" fill="#ffc83d"/>' +
    '<path d="M22 2 L28.9 8.5 L15.1 8.5 Z" fill="#2ec4b6"/>' +
    '<path d="M22 2 V32 M6 17 Q22 9.5 38 17" stroke="rgba(70,35,10,.55)" stroke-width=".9" fill="none"/>' +
    '<path d="M22 2 L38 17 L22 32 L6 17 Z" stroke="rgba(255,255,255,.55)" stroke-width=".7" fill="none" stroke-linejoin="round"/>' +
    '<path d="M22 31 L18.6 36.4 L25.4 36.4 Z" fill="#2ec4b6"/>' +
    '</g></svg>';
  /* paper diamonds from a click: bursts only make round sparks, so the kites' background layer
     moves and draws these itself */
  var kiteBits = [];

  /* one small four-petal mustard flower; the cluster around it sets the petal colour */
  var bsFlower = function (x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<circle cx="-1.8" cy="0" r="2"/><circle cx="1.8" cy="0" r="2"/><circle cx="0" cy="-1.8" r="2"/><circle cx="0" cy="1.8" r="2"/>' +
      '<circle r=".9" fill="#e08a00"/></g>';
  };
  var MUSTARD =
    '<svg class="bs" viewBox="0 0 44 52" aria-hidden="true" focusable="false">' +
    '<ellipse cx="22" cy="50.4" rx="11" ry="1.4" fill="rgba(0,0,0,.22)"/>' +
    '<g class="bs-s">' +
    '<path d="M21.5 46 Q10 45.5 8 36 Q17.5 36.5 21.5 46 Z" fill="#4f9d3a"/>' +
    '<path d="M22.5 44 Q33.5 44 36 35 Q27 35 22.5 44 Z" fill="#5fb246"/>' +
    '<path d="M22 49 Q21 30 22 12 M21.7 33 Q15 27 12 19 M21.9 27.5 Q28 22 31 15" stroke="#6dbb4a" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
    '<g class="bs-h bs-h1" fill="#ffd83a" stroke="#e8a900" stroke-width=".35">' +
    '<circle cx="22" cy="3.4" r="1.2" fill="#c8dd4a"/>' + bsFlower(22, 9) + bsFlower(18.2, 13.6) + bsFlower(25.8, 14.2) + '</g>' +
    '<g class="bs-h bs-h2" fill="#ffd83a" stroke="#e8a900" stroke-width=".35">' +
    '<circle cx="10.4" cy="11.6" r="1.2" fill="#c8dd4a"/>' + bsFlower(11.6, 16.8) + bsFlower(14.2, 24.4) + '</g>' +
    '<g class="bs-h bs-h3" fill="#ffd83a" stroke="#e8a900" stroke-width=".35">' +
    '<circle cx="32.6" cy="7.6" r="1.2" fill="#c8dd4a"/>' + bsFlower(31.4, 12.8) + bsFlower(29, 19.6) + '</g>' +
    '</g></svg>';

  var DHOL =
    '<svg class="dh" viewBox="0 0 56 42" aria-hidden="true" focusable="false">' +
    '<ellipse cx="28" cy="39.4" rx="20" ry="1.5" fill="rgba(0,0,0,.25)"/>' +
    '<g class="dh-d">' +
    '<path d="M10 13 Q28 8.5 46 13 L46 33 Q28 37.5 10 33 Z" fill="#d6343f"/>' +
    '<path d="M12 15.6 Q28 11.6 44 15.6" stroke="rgba(255,255,255,.28)" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
    '<path d="M17 12.9 L20.7 33.6 L24.3 12.1 L28 34 L31.7 12.1 L35.3 33.6 L39 12.9" stroke="#ffe9b0" stroke-width=".9" fill="none" stroke-linejoin="round"/>' +
    '<path d="M14.5 12 Q15.4 23 14.5 34 M41.5 12 Q40.6 23 41.5 34" stroke="#f2b632" stroke-width="1.8" fill="none"/>' +
    '<ellipse cx="10" cy="23" rx="3.2" ry="10" fill="#f4e6c8" stroke="#b0843a"/>' +
    '<ellipse cx="46" cy="23" rx="3.2" ry="10" fill="#f4e6c8" stroke="#b0843a"/>' +
    '</g>' +
    '<path class="dh-s dh-s1" d="M54 4.5 Q50.5 9 49.6 15.6" stroke="#7a4a26" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
    '<path class="dh-s dh-s2" d="M2.2 5 L7.2 14.8" stroke="#8a5a2e" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
    '</svg>';

  var BUTTERFLY =
    '<svg class="bf" viewBox="0 0 48 40" aria-hidden="true" focusable="false">' +
    '<ellipse cx="24" cy="38.4" rx="12" ry="1.4" fill="rgba(0,0,0,.22)"/>' +
    '<g class="bf-b">' +
    '<g class="bf-w bf-l">' +
    '<path d="M23 17 C17 5 6 3 4 9 C2.5 15 10 20 23 19 Z" fill="#ff7a59" stroke="#ffd2b8" stroke-width=".6"/>' +
    '<path d="M23 20 C14 20 8 26 10 31 C12 35 19 32 23 22 Z" fill="#ffc94a" stroke="#ffe6a6" stroke-width=".6"/>' +
    '<circle cx="9.5" cy="9.5" r="1.7" fill="#fff4e0"/><circle cx="14.6" cy="27.4" r="1.1" fill="#fff4e0"/>' +
    '</g>' +
    '<g class="bf-w bf-r">' +
    '<path d="M25 17 C31 5 42 3 44 9 C45.5 15 38 20 25 19 Z" fill="#ff7a59" stroke="#ffd2b8" stroke-width=".6"/>' +
    '<path d="M25 20 C34 20 40 26 38 31 C36 35 29 32 25 22 Z" fill="#ffc94a" stroke="#ffe6a6" stroke-width=".6"/>' +
    '<circle cx="38.5" cy="9.5" r="1.7" fill="#fff4e0"/><circle cx="33.4" cy="27.4" r="1.1" fill="#fff4e0"/>' +
    '</g>' +
    '<path d="M23.3 11 Q21 6.5 18.6 4.8 M24.7 11 Q27 6.5 29.4 4.8" stroke="#ffe2c4" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<circle cx="18.6" cy="4.8" r=".9" fill="#ffe2c4"/><circle cx="29.4" cy="4.8" r=".9" fill="#ffe2c4"/>' +
    '<ellipse cx="24" cy="21" rx="1.7" ry="7.5" fill="#4a3426" stroke="#ffe2c4" stroke-width=".5"/>' +
    '<circle cx="24" cy="12.4" r="1.9" fill="#4a3426" stroke="#ffe2c4" stroke-width=".5"/>' +
    '</g></svg>';

  /* Monsoon: a folded paper boat floating on a little wave, with two raindrops beside its sail. The
     wave is drawn in front of the hull, so the boat sits in the water and can rock without lifting out. */
  var PB_SURFACE = "M2.5 28.6C3.6 27.9 4.9 27.3 6 27.3C8.16 27.3 9.84 29 12 29C14.16 29 15.84 27.3 18 27.3" +
    "C20.16 27.3 21.84 29 24 29C26.16 29 27.84 27.3 30 27.3C32.16 27.3 33.84 29 36 29C38.16 29 39.84 27.3 42 27.3" +
    "C43.1 27.3 44.4 27.9 45.5 28.6";
  var PAPER_BOAT =
    '<svg class="pb" viewBox="0 0 48 36" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="pbWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa9f2"/><stop offset="1" stop-color="#1d63bf"/></linearGradient></defs>' +
    '<ellipse cx="24" cy="34.6" rx="17" ry="1.3" fill="rgba(0,0,0,.25)"/>' +
    '<path class="pb-drop" d="M9 4.6C9.5 5.8 10.4 6.9 10.4 7.6A1.4 1.4 0 0 1 7.6 7.6C7.6 6.9 8.5 5.8 9 4.6Z" fill="#7cc8ff"/>' +
    '<path class="pb-drop pb-d2" d="M39.5 8.6C40 9.8 40.9 10.9 40.9 11.6A1.4 1.4 0 0 1 38.1 11.6C38.1 10.9 39 9.8 39.5 8.6Z" fill="#7cc8ff"/>' +
    /* pb-float carries the gentle idle bob; pb-boat inside it rocks while the music plays */
    '<g class="pb-float"><g class="pb-boat">' +
    '<path d="M24 5.5L15 21H24Z" fill="#fff"/>' +
    '<path d="M24 5.5L33 21H24Z" fill="#cbd9eb"/>' +
    '<path d="M5 21H24V30.5H13Z" fill="#d6e2f1"/>' +
    '<path d="M24 21H43L35 30.5H24Z" fill="#f5f9fe"/>' +
    '<path d="M15 21H33" stroke="#b3c5dc" stroke-width=".6"/>' +
    '<path d="M5 21H15L24 5.5L33 21H43L35 30.5H13Z" fill="none" stroke="#9ab0ce" stroke-width=".9" stroke-linejoin="round"/>' +
    '</g></g>' +
    '<g class="pb-wave">' +
    '<path d="' + PB_SURFACE + 'Q24 37.5 2.5 28.6Z" fill="url(#pbWater)"/>' +
    '<path d="' + PB_SURFACE + '" stroke="#bfe5ff" stroke-width="1" stroke-linecap="round" fill="none"/>' +
    '</g></svg>';
  /* Ripples on the canvas. The rain adds one now and then near the bottom, and a click adds one under
     its splash: a burst can only throw sparks, so it leaves its ring here for the rain to draw. */
  var RAIN_RINGS = [];

  /* Independence Day: three balloons in saffron, white and green, tied together. Each balloon turns
     with its own string about the knot where the strings meet, so they stay joined while they bob. */
  var blnBalloon = function (x, y, a, fill, rim) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' +
      '<path d="M0 -8.5C4.4 -8.5 7 -5.2 7 -1.4C7 3.4 3.4 7.6 0 8.6C-3.4 7.6 -7 3.4 -7 -1.4C-7 -5.2 -4.4 -8.5 0 -8.5Z" fill="url(#' + fill + ')" stroke="' + rim + '" stroke-width=".6"/>' +
      '<path d="M-1.5 10.3L0 8.2L1.5 10.3Z" fill="' + rim + '"/>' +
      '<path d="M-4.4 -3.4Q-4.2 -6.4 -1.5 -7.1" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".7"/>' +
      '</g>';
  };
  var blnGrad = function (id, a, b, c) {
    return '<radialGradient id="' + id + '" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="' + a + '"/>' +
      '<stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>';
  };
  var blnString = '" stroke="#e3e9f3" stroke-width=".8" fill="none" stroke-linecap="round"/>';
  var BALLOONS =
    '<svg class="bln" viewBox="0 0 44 52" aria-hidden="true" focusable="false">' +
    '<defs>' + blnGrad("blnS", "#ffc078", "#ff9a33", "#e57a1c") + blnGrad("blnW", "#ffffff", "#eef2f8", "#c5cfde") +
    blnGrad("blnG", "#74dc9a", "#25b45f", "#168a45") + '</defs>' +
    '<ellipse cx="22" cy="50.2" rx="8.5" ry="1.5" fill="rgba(0,0,0,.22)"/>' +
    '<g class="bln-all">' +
    '<path d="M22 41Q23.6 43.6 22 45.6T21.8 48.6' + blnString +
    /* the white one sits highest, behind the other two; each string ends exactly at the knot (22, 41) */
    '<g class="bln-b bln-2"><path d="M22 21.3C20.8 27 23.2 34 22 41' + blnString + blnBalloon(22, 11, 0, "blnW", "#aab6c9") + '</g>' +
    '<g class="bln-b bln-1"><path d="M13.3 26.9C14 32 18.4 36.6 22 41' + blnString + blnBalloon(10.5, 17, -16, "blnS", "#cc6414") + '</g>' +
    '<g class="bln-b bln-3"><path d="M30.7 26.9C30 32 25.6 36.6 22 41' + blnString + blnBalloon(33.5, 17, 16, "blnG", "#12773a") + '</g>' +
    '<circle cx="22" cy="41" r="1" fill="#e3e9f3"/>' +
    '</g></svg>';

  /* Onam: a small pookalam (flower carpet) seen from above, round its centre (21, 20.5): marigold and
     yellow petal rings, a thin white ring, a purple ring and a white flower in the middle. */
  var pookAt = function (r, deg) {
    var a = deg * Math.PI / 180;
    return (21 + r * Math.cos(a)).toFixed(2) + " " + (20.5 + r * Math.sin(a)).toFixed(2);
  };
  /* a disc of radius r edged with n round petals (half circles on the chords between n points) */
  var pookRing = function (n, r, from, fill, extra) {
    var rho = (r * Math.sin(Math.PI / n)).toFixed(2), d = "M" + pookAt(r, from);
    for (var i = 1; i <= n; i++) d += "A" + rho + " " + rho + " 0 0 1 " + pookAt(r, from + i * 360 / n);
    return '<path d="' + d + 'Z" fill="' + fill + '"' + (extra || "") + "/>";
  };
  /* n pointed petals from radius r0 to r1, w/2 wide at the middle */
  var pookPetals = function (n, r0, r1, w, from, fill) {
    var rm = (r0 + r1) / 2, rc = Math.sqrt(rm * rm + w * w), s = Math.atan2(w, rm) * 180 / Math.PI, d = "";
    for (var i = 0; i < n; i++) {
      var a = from + i * 360 / n;
      d += "M" + pookAt(r0, a) + "Q" + pookAt(rc, a + s) + " " + pookAt(r1, a) + "Q" + pookAt(rc, a - s) + " " + pookAt(r0, a) + "Z";
    }
    return '<path d="' + d + '" fill="' + fill + '"/>';
  };
  var POOKALAM =
    '<svg class="pkl" viewBox="0 0 42 43" aria-hidden="true" focusable="false">' +
    '<ellipse cx="21" cy="41.4" rx="13" ry="1.5" fill="rgba(0,0,0,.24)"/>' +
    '<g class="pkl-d">' +
    pookRing(12, 15.8, 0, "#ff8c1a", ' stroke="#d9650c" stroke-width=".6"') +
    pookRing(12, 12.6, 15, "#ffd23f") +
    '<circle cx="21" cy="20.5" r="10.5" fill="#fff8ec"/><circle cx="21" cy="20.5" r="9.6" fill="#9b4ddb"/>' +
    '<g class="pkl-c">' + pookPetals(8, 2, 8.3, 3.4, 22.5, "#fff8ec") +
    '<circle cx="21" cy="20.5" r="2.5" fill="#ff8c1a"/><circle cx="21" cy="20.5" r="1" fill="#ffd23f"/></g>' +
    '</g></svg>';

  /* Each stick is drawn upright about the crossing point (25, 22) and turned into place by its outer
     group, so the inner group (the one the CSS animates) can swing about the stick's lower end. */
  var DANDIYA =
    '<svg class="dn" viewBox="0 0 50 44" aria-hidden="true" focusable="false">' +
    '<ellipse cx="25" cy="41.8" rx="14" ry="1.4" fill="rgba(0,0,0,.25)"/>' +
    '<g transform="rotate(-30 25 22)"><g class="dn-s dn-b">' +
    '<path d="M25 4 L22.6 -.4 M25 4 L25 -1 M25 4 L27.4 -.4" stroke="#ff5fa8" stroke-width="1" stroke-linecap="round" fill="none"/>' +
    '<rect x="23.4" y="4" width="3.2" height="37" rx="1.6" fill="#ff9a2e"/>' +
    '<path d="M23.4 8h3.2v1.6h-3.2z M23.4 18h3.2v1.6h-3.2z M23.4 28h3.2v1.6h-3.2z" fill="#ff5fa8"/>' +
    '<path d="M23.4 13h3.2v1.6h-3.2z M23.4 23h3.2v1.6h-3.2z M23.4 33h3.2v1.6h-3.2z" fill="#22c46e"/>' +
    '<rect x="23.4" y="36" width="3.2" height="5" rx="1.4" fill="#b8560f"/>' +
    '<path d="M24.2 6v28" stroke="rgba(255,255,255,.35)" stroke-width=".6" stroke-linecap="round"/>' +
    '<circle cx="25" cy="4.2" r="1.3" fill="#ff5fa8"/>' +
    '</g></g>' +
    '<g transform="rotate(30 25 22)"><g class="dn-s dn-a">' +
    '<path d="M25 4 L22.6 -.4 M25 4 L25 -1 M25 4 L27.4 -.4" stroke="#ffd23f" stroke-width="1" stroke-linecap="round" fill="none"/>' +
    '<rect x="23.4" y="4" width="3.2" height="37" rx="1.6" fill="#e8394f"/>' +
    '<path d="M23.4 8h3.2v1.6h-3.2z M23.4 18h3.2v1.6h-3.2z M23.4 28h3.2v1.6h-3.2z" fill="#ffd23f"/>' +
    '<path d="M23.4 13h3.2v1.6h-3.2z M23.4 23h3.2v1.6h-3.2z M23.4 33h3.2v1.6h-3.2z" fill="#22c46e"/>' +
    '<rect x="23.4" y="36" width="3.2" height="5" rx="1.4" fill="#9e2436"/>' +
    '<path d="M24.2 6v28" stroke="rgba(255,255,255,.35)" stroke-width=".6" stroke-linecap="round"/>' +
    '<circle cx="25" cy="4.2" r="1.3" fill="#ffd23f"/>' +
    '</g></g>' +
    '<path class="dn-gl" d="M25 17.6 L26 21 L29.4 22 L26 23 L25 26.4 L24 23 L20.6 22 L24 21 Z" fill="#fffbe8"/>' +
    '</svg>';

  /* Autumn: a maple leaf on its stem, golden at the heart and rust at the tips. The tilt sits on the
     outer group, so the animation on .lf-leaf can turn it about its stem end. */
  var AUTUMN_LEAF =
    '<svg class="lf" viewBox="0 0 44 48" aria-hidden="true" focusable="false">' +
    '<defs><radialGradient id="lfFill" cx=".5" cy=".86" r=".8"><stop offset="0" stop-color="#ffd45c"/>' +
    '<stop offset=".5" stop-color="#f7922f"/><stop offset="1" stop-color="#d9432b"/></radialGradient></defs>' +
    '<ellipse cx="22" cy="46.4" rx="11" ry="1.5" fill="rgba(0,0,0,.22)"/>' +
    '<g transform="translate(17.8 35.9) rotate(16)"><g class="lf-leaf">' +
    '<path d="M0 -1.6Q1.5 3.6 0 9" stroke="#b4552a" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
    '<path d="M0 -31L2.4 -26.2L6.2 -27.4L4.6 -20.4Q3.6 -9.5 11.2 -19.8L12 -16.6L17.6 -15.2L13.4 -11.6L15.2 -7.8' +
    'Q8.6 -4.6 12.6 0.2L6.4 0.8L0 -1L-6.4 0.8L-12.6 0.2Q-8.6 -4.6 -15.2 -7.8L-13.4 -11.6L-17.6 -15.2L-12 -16.6' +
    'L-11.2 -19.8Q-3.6 -9.5 -4.6 -20.4L-6.2 -27.4L-2.4 -26.2Z" fill="url(#lfFill)" stroke="#a5351b" stroke-width=".8" stroke-linejoin="round"/>' +
    '<path d="M0 -1.6L0 -25.4M0 -1.6L13.9 -12.6M0 -1.6L-13.9 -12.6M0 -1.6L8.8 -2.6M0 -1.6L-8.8 -2.6" stroke="#ffe6a6" stroke-width=".8" stroke-linecap="round" opacity=".75" fill="none"/>' +
    '</g></g></svg>';

  var ICONS = {
    snow: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.8L12 6.3l2.5-2.5M9.5 20.2L12 17.7l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.3 7.2 7.2 2.3-7.2 2.3L12 21.5l-2.3-7.2L2.5 12l7.2-2.3z" fill="currentColor"/></svg>',
    colour: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="7.5" cy="9" r="4" fill="#ff3d9a"/><circle cx="16.5" cy="9" r="4" fill="#ffd23f"/><circle cx="12" cy="16.5" r="4" fill="#20c76a"/></svg>',
    newyear: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<rect x="2.8" y="4.2" width="6.6" height="3.4" rx=".8" transform="rotate(-30 6.1 5.9)" fill="#ff5fa8"/>' +
      '<rect x="14.4" y="2.8" width="6.6" height="3.4" rx=".8" transform="rotate(25 17.7 4.5)" fill="#ffcf4d"/>' +
      '<rect x="14.8" y="15.4" width="6.6" height="3.4" rx=".8" transform="rotate(-55 18.1 17.1)" fill="#36d6c6"/>' +
      '<path d="M3.4 20 C5.4 16.6 8.6 16.2 9.6 18.2 C10.5 20.1 8 21.6 7.1 19.8 C6.3 18 8.8 13.4 12.6 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>',
    kite: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l6.5 7.5-6.5 7.5-6.5-7.5zM12 2.5v15M5.5 10h13M12 17.5q-2.2 1.8 0 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    mustard: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 12c-1.5-3-1.5-6.5 0-9 1.5 2.5 1.5 6 0 9zM12 12c3-1.5 6.5-1.5 9 0-2.5 1.5-6 1.5-9 0zM12 12c1.5 3 1.5 6.5 0 9-1.5-2.5-1.5-6 0-9zM12 12c-3 1.5-6.5 1.5-9 0 2.5-1.5 6-1.5 9 0z" fill="currentColor"/></svg>',
    grain: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22V7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M12 7c-1.2-1.4-1.2-3.4 0-5 1.2 1.6 1.2 3.6 0 5zM12 10c-3-.5-4.5-2.5-4.5-5 3 .5 4.5 2.5 4.5 5zM12 10c3-.5 4.5-2.5 4.5-5-3 .5-4.5 2.5-4.5 5zM12 15c-3-.5-4.5-2.5-4.5-5 3 .5 4.5 2.5 4.5 5zM12 15c3-.5 4.5-2.5 4.5-5-3 .5-4.5 2.5-4.5 5zM12 20c-3-.5-4.5-2.5-4.5-5 3 .5 4.5 2.5 4.5 5zM12 20c3-.5 4.5-2.5 4.5-5-3 .5-4.5 2.5-4.5 5z" fill="currentColor"/></svg>',
    butterfly: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 7v11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M11 11C9 5 3 3.5 3 7.5c0 2.5 3 4 8 4zM13 11c2-6 8-7.5 8-3.5 0 2.5-3 4-8 4zM11 12.5c-4 .5-6 3-5 5 1.2 2 4 .5 5-4zM13 12.5c4 .5 6 3 5 5-1.2 2-4 .5-5-4z" fill="currentColor"/></svg>',
    rain: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 14.5h9.5a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 6.6 8.1 3.25 3.25 0 0 0 7 14.5z" fill="currentColor"/><path d="M8.5 17.5l-1.3 3M12.5 17.5l-1.3 3M16.5 17.5l-1.3 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    confetti: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<rect x="2.5" y="4.5" width="8" height="4.2" rx="1" transform="rotate(-30 6.5 6.6)" fill="#ff9933"/>' +
      '<rect x="13.5" y="3" width="8" height="4.2" rx="1" transform="rotate(24 17.5 5.1)" fill="currentColor"/>' +
      '<rect x="7.5" y="14.5" width="8" height="4.2" rx="1" transform="rotate(12 11.5 16.6)" fill="#2fbf68"/>' +
      '<circle cx="19.5" cy="15.5" r="1.8" fill="#ff9933"/><circle cx="4.2" cy="17.8" r="1.6" fill="#2fbf68"/>' +
      '<circle cx="12" cy="10.4" r="1.4" fill="currentColor"/></svg>',
    pookalam: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="#ff8c1a"><circle cx="18.4" cy="12" r="3.1"/><circle cx="16.53" cy="16.53" r="3.1"/><circle cx="12" cy="18.4" r="3.1"/><circle cx="7.47" cy="16.53" r="3.1"/><circle cx="5.6" cy="12" r="3.1"/><circle cx="7.47" cy="7.47" r="3.1"/><circle cx="12" cy="5.6" r="3.1"/><circle cx="16.53" cy="7.47" r="3.1"/></g><circle cx="12" cy="12" r="3.6" fill="#b06ae8"/></svg>',
    mirror: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 4l5 8-5 8-5-8z" fill="currentColor"/><path d="M18.5 3v5M16 5.5h5M18.5 15.5v4M16.5 17.5h4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 18.5C4.6 10.6 10 5.2 19.4 4.6C19.2 13.9 13.6 19.2 5.5 18.5ZM3.8 20.2L14.4 9.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- the themes ---------- */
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
    },
    newyear: {
      label: "New Year", mascot: POPPER, icon: ICONS.newyear,
      music: "New Year music", fx: "New Year confetti", fxText: "Confetti", fxTitle: "Turn the confetti on or off",
      hint: "Tap the party popper for music", hintStop: "Tap the party popper to stop the music", hintFx: "Click the page for confetti"
    },
    kites: {
      label: "Kite festival", mascot: KITE, icon: ICONS.kite,
      music: "Kite festival music", fx: "Kites", fxText: "Kites", fxTitle: "Turn the kites on or off",
      hint: "Tap the kite for music", hintStop: "Tap the kite to stop the music", hintFx: "Click the page for paper confetti"
    },
    basant: {
      label: "Basant", mascot: MUSTARD, icon: ICONS.mustard,
      music: "Basant music", fx: "Spring petals", fxText: "Petals", fxTitle: "Turn the petals on or off",
      hint: "Tap the flowers for music", hintStop: "Tap the flowers to stop the music", hintFx: "Click the page for a puff of petals"
    },
    baisakhi: {
      label: "Baisakhi", mascot: DHOL, icon: ICONS.grain,
      music: "Baisakhi music", fx: "Grain and dancers", fxText: "Dancers", fxTitle: "Turn the grain and dancers on or off",
      hint: "Tap the dhol for music", hintStop: "Tap the dhol to stop the music", hintFx: "Click the page for a handful of grain"
    },
    summer: {
      label: "Summer", mascot: BUTTERFLY, icon: ICONS.butterfly,
      music: "Summer music", fx: "Butterflies", fxText: "Butterflies", fxTitle: "Turn the butterflies on or off",
      hint: "Tap the butterfly for music", hintStop: "Tap the butterfly to stop the music", hintFx: "Click the page for petals"
    },
    monsoon: {
      label: "Monsoon", mascot: PAPER_BOAT, icon: ICONS.rain,
      music: "Monsoon music", fx: "Monsoon rain", fxText: "Rain", fxTitle: "Turn the rain on or off",
      hint: "Tap the paper boat for music", hintStop: "Tap the paper boat to stop the music", hintFx: "Click the page for a splash"
    },
    independence: {
      label: "Independence Day", mascot: BALLOONS, icon: ICONS.confetti,
      music: "Independence Day music", fx: "Confetti", fxText: "Confetti", fxTitle: "Turn the confetti on or off",
      hint: "Tap the balloons for music", hintStop: "Tap the balloons to stop the music", hintFx: "Click the page for confetti"
    },
    onam: {
      label: "Onam", mascot: POOKALAM, icon: ICONS.pookalam,
      music: "Onam music", fx: "Flower petals", fxText: "Petals", fxTitle: "Turn the petals on or off",
      hint: "Tap the pookalam for music", hintStop: "Tap the pookalam to stop the music", hintFx: "Click the page for a petal shower"
    },
    navratri: {
      label: "Navratri", mascot: DANDIYA, icon: ICONS.mirror,
      music: "Navratri music", fx: "Mirror glints", fxText: "Glints", fxTitle: "Turn the glints on or off",
      hint: "Tap the dandiya sticks for music", hintStop: "Tap the dandiya sticks to stop the music", hintFx: "Click the page for a ring of mirror glints"
    },
    autumn: {
      label: "Autumn", mascot: AUTUMN_LEAF, icon: ICONS.leaf,
      music: "Autumn music", fx: "Falling leaves", fxText: "Leaves", fxTitle: "Turn the falling leaves on or off",
      hint: "Tap the leaf for music", hintStop: "Tap the leaf to stop the music", hintFx: "Click the page to scatter leaves"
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

    /* ---------- every season, for any visitor ----------
       A row of links at the end of the footer: each shows that season on this page and for the rest
       of the visit; "Today's" goes back to the calendar. Real links, so keyboards and screen readers
       use them as they are. */
    var footer = document.querySelector(".site-footer");
    if (footer && !footer.querySelector(".season-picker")) {
      var nav = document.createElement("nav");
      nav.className = "season-picker";
      nav.setAttribute("aria-label", "Seasonal themes");
      var links = [];
      for (var pc = 0; pc < CALENDAR.length; pc++) {
        var pid = CALENDAR[pc].theme;
        if (!DEFS[pid]) continue;
        links.push('<a href="?theme=' + pid + '"' + (pid === theme ? ' aria-current="true"' : "") + ">" + DEFS[pid].label + "</a>");
      }
      links.push('<a href="?theme=auto">Today&rsquo;s</a>');
      nav.innerHTML = '<span class="season-picker-title">Seasons</span> ' + links.join(" ");
      footer.appendChild(nav);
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
      },
      newyear: function (x, y, size) {
        /* a party-popper puff: confetti thrown up in a fan, slowing and then falling */
        var cols = ["#ffcf4d", "#e6ecf6", "#ff5fa8", "#36d6c6"];
        var n = Math.round(24 * size);
        for (var i = 0; i < n; i++) {
          var a = -1.5708 + rand(-0.85, 0.85), v = rand(60, 200) * size;
          spark({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(1.1, 2.2), c: cols[i % 4],
            life: rand(0.9, 1.5), grav: 160, drag: 2, alpha: 0.95 });
        }
        spark({ x: x, y: y, vx: 0, vy: -8, r: 14 * size, c: "#fff3c4", life: 0.3, cloud: true, alpha: 0.28 });
      },
      kites: function (x, y, size) {
        var cols = ["#ff4f8b", "#ffc83d", "#2ec4b6", "#ff7a2f", "#8a7dff"];
        var n = Math.round(16 * size);
        for (var i = 0; i < n; i++) {
          var ang = (i / n) * 6.2832 + rand(-0.25, 0.25), v = rand(50, 140 * size);
          var b = { x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 30, a: rand(0, 6.28), spin: rand(-5, 5),
            flip: rand(4, 9), ph: rand(0, 6.28), s: rand(2.6, 4.2), c: pick(cols), life: rand(1, 1.5) };
          b.max = b.life;
          kiteBits.push(b);
        }
        if (kiteBits.length > 48) kiteBits.splice(0, kiteBits.length - 48);
      },
      basant: function (x, y, size) {
        var cols = ["#ffd23f", "#ffc21a", "#ff9933", "#ffe680"];
        spark({ x: x, y: y, vx: 0, vy: -4, r: 24 * size, c: "#ffd23f", life: 0.8, cloud: true, alpha: 0.22 });
        radial(x, y, Math.round(22 * size), [40, 120 * size], { r: [1.4, 2.8], c: function (i) { return cols[i % cols.length]; }, life: [1, 1.6], grav: 35, drag: 2, alpha: 0.9 });
      },
      baisakhi: function (x, y, size) {
        var cols = ["#f2c14e", "#ffd97a", "#e0a526"];
        var n = Math.round(24 * size);
        // a handful tossed up in a fan, falling back as grain does
        for (var i = 0; i < n; i++) {
          var ang = rand(-2.6, -0.54), v = rand(60, 170 * size);
          spark({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: rand(1, 2.1), c: cols[i % 3],
            life: rand(1, 1.6), grav: 220, drag: 1.2, alpha: 0.95 });
        }
      },
      summer: function (x, y, size) {
        var cols = ["#ffd6de", "#fff1b8", "#d8f6ff", "#e6dcff", "#d7fbe2", "#ffb3c7"];
        var c1 = pick(cols), c2 = pick(cols);
        radial(x, y, Math.round(22 * size), [40, 120 * size], { r: [1.4, 2.8], c: function (i) { return i % 2 ? c1 : c2; }, life: [0.9, 1.5], grav: 25, drag: 1.8, alpha: 0.9 });
      },
      /* a splash: droplets thrown up in a fan that fall back, and a ripple where they landed */
      monsoon: function (x, y, size) {
        var cols = ["#e3f4ff", "#a6dcff", "#62b8ff"];
        for (var i = 0, n = Math.round(16 * size); i < n; i++) {
          var a = rand(-2.6, -0.55), v = rand(80, 170) * size; // about 60 degrees either side of straight up
          spark({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(1, 2.2), c: pick(cols),
            life: rand(0.6, 0.95), grav: 430, drag: 0.9, alpha: 0.9 });
        }
        RAIN_RINGS.push({ x: x, y: y, age: 0, life: 1.1, s: 1.15 * size, a: 1 });
        if (RAIN_RINGS.length > 8) RAIN_RINGS.shift();
      },
      independence: function (x, y, size) {
        var cols = ["#ff9933", "#f4f7fb", "#2fbf68"];
        radial(x, y, Math.round(24 * size), [50, 160 * size], { r: [1.3, 2.5], c: function (i) { return cols[i % 3]; }, life: [1, 1.6], grav: 85, drag: 2, alpha: 0.9 });
      },
      onam: function (x, y, size) {
        /* a handful of petals tossed up that float down, over a faint marigold glow */
        var cols = ["#ff8c1a", "#ffb02e", "#ffd23f", "#b06ae8", "#fff6e6"];
        var n = Math.round(22 * size);
        for (var i = 0; i < n; i++) {
          var ang = -1.5708 + rand(-1.2, 1.2), v = rand(50, 150) * size;
          spark({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: rand(1.3, 2.6), c: pick(cols),
            life: rand(1.1, 1.7), grav: 110, drag: 2.2, alpha: 0.9 });
        }
        spark({ x: x, y: y, vx: 0, vy: 0, r: 20 * size, c: "#ffb02e", life: 0.45, cloud: true, alpha: 0.22 });
      },
      navratri: function (x, y, size) {
        var cols = ["#ff4d5e", "#ff9a2e", "#2fd27a", "#ff6fb5", "#ffd84a"];
        // a narrow speed range keeps the glints together as a ring; a few garba colours follow inside it
        radial(x, y, Math.round(18 * size), [95 * size, 105 * size], { r: [1, 1.7], c: function (i) { return i % 3 ? "#e6eefc" : "#ffffff"; },
          life: [0.8, 1.1], grav: 0, drag: 2.4, alpha: 0.95 });
        radial(x, y, Math.round(10 * size), [45 * size, 55 * size], { r: [1.2, 2], c: function (i) { return cols[i % cols.length]; },
          life: [0.9, 1.3], grav: 18, drag: 2.4, alpha: 0.85 });
      },
      autumn: function (x, y, size) {
        /* A handful of small leaves tossed up from the click. The spark helper only draws dots, so the
           leaves wait in BURSTS.autumn.q and the autumn background layer moves and draws them. */
        var q = BURSTS.autumn.q || (BURSTS.autumn.q = []);
        var n = Math.round(11 * size);
        for (var i = 0; i < n; i++) {
          var ang = (i / n) * 6.2832 + rand(-0.3, 0.3), v = rand(40, 120 * size), life = rand(1.1, 1.6);
          q.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 40 * size, s: rand(3.2, 5),
            rot: rand(0, 6.28), spin: rand(-5, 5), fl: rand(3, 7), fp: rand(0, 6.28),
            c: (Math.random() * 4) | 0, life: life, max: life }); // c: one of the four autumn colours
        }
        if (q.length > 44) q.splice(0, q.length - 44);
        radial(x, y, Math.round(5 * size), [20, 60 * size], { r: [0.7, 1.3], c: "#ffd98a", life: [0.5, 0.9], grav: 30, drag: 2, alpha: 0.75 });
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
        /* Holi: soft clouds of gulal keep blooming at random places all over the page. A new puff every
           second or so grows, drifts and fades within about ten seconds; each is a main cloud and two
           smaller lobes, one in a second colour, so it reads as thrown powder rather than a disc. Low
           alpha keeps the text readable; the mouse gently pushes the clouds aside. */
        var puffs = [], wait = 0, max = 12;
        var cols = ["#ff3d9a", "#ffd23f", "#20c76a", "#2e8bff", "#ff7a1a", "#a64dff"];
        var make = function (age) {
          return { x: rand(0, W), y: rand(0, H), R: rand(70, 150) * (W < 700 ? 0.7 : 1), vx: rand(-9, 9), vy: rand(-7, 3),
            c: pick(cols), c2: pick(cols), a: rand(0.07, 0.13), life: rand(9, 13), age: age, rot: rand(0, 6.28), spin: rand(-0.2, 0.2) };
        };
        var blob = function (x, y, r, c, a) {
          var grd = g.createRadialGradient(x, y, 0, x, y, r);
          grd.addColorStop(0, rgba(c, a));
          grd.addColorStop(0.55, rgba(c, a * 0.55));
          grd.addColorStop(1, rgba(c, 0));
          g.fillStyle = grd;
          g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
        };
        return {
          resize: function () {
            max = W < 700 ? 6 : W * H > 900000 ? 12 : 9;
            // start with a few clouds already part-way through their lives, so the page is never bare
            if (!puffs.length) for (var i = 0; i < Math.round(max * 0.6); i++) puffs.push(make(rand(0, 8)));
            if (puffs.length > max) puffs.length = max;
          },
          step: function (dt) {
            wait -= dt;
            if (wait <= 0 && puffs.length < max) {
              puffs.push(make(0));
              wait = W < 700 ? rand(1.4, 2.2) : rand(0.7, 1.3);
            }
            for (var i = puffs.length - 1; i >= 0; i--) {
              var p = puffs[i];
              p.age += dt;
              if (p.age >= p.life) { puffs.splice(i, 1); continue; }
              if (pointer.on) {
                var dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < p.R * p.R) { var d = Math.sqrt(d2) || 1; p.x += (dx / d) * (p.R - d) * 0.6 * dt; p.y += (dy / d) * (p.R - d) * 0.6 * dt; }
              }
              p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
              // bloom quickly, hold, then thin out slowly
              var f = p.age / p.life, q = Math.min(1, f * 1.6);
              var r = p.R * (0.35 + 0.65 * (1 - (1 - q) * (1 - q)));
              var a = p.a * (f < 0.2 ? f / 0.2 : f > 0.55 ? (1 - f) / 0.45 : 1);
              var cx = Math.cos(p.rot), sy = Math.sin(p.rot), cx2 = Math.cos(p.rot + 2.2), sy2 = Math.sin(p.rot + 2.2);
              blob(p.x, p.y, r, p.c, a);
              blob(p.x + cx * r * 0.45, p.y + sy * r * 0.45, r * 0.6, p.c, a * 0.6);
              blob(p.x + cx2 * r * 0.5, p.y + sy2 * r * 0.5, r * 0.55, p.c2, a * 0.65);
            }
          }
        };
      },
      /* New Year: a little confetti and a few curls of streamer drifting down (the mouse brushes the
         confetti aside), and now and then a small starburst of thin rays high up. Rays rather than
         dots, in four colours, so it doesn't read as the Diwali firework. */
      newyear: function () {
        var COLS = ["#ffcf4d", "#e6ecf6", "#ff5fa8", "#36d6c6"];
        var bits = [], curls = [], star = null, next = rand(4, 7);
        var makeBit = function (top) {
          return { x: rand(0, W), y: top ? rand(-30, -8) : rand(0, H), w: rand(2.4, 3.8), h: rand(4.4, 6.8),
            vy: rand(16, 30), amp: rand(6, 18), fr: rand(0.3, 0.8), ph: rand(0, 6.28), vx: 0,
            rot: rand(0, 6.28), vr: rand(-1.3, 1.3), flip: rand(0, 6.28), vf: rand(1.6, 3.6),
            c: pick(COLS), a: rand(0.5, 0.8) };
        };
        var makeCurl = function (top) {
          return { x: rand(W * 0.04, W * 0.96), y: top ? rand(-60, -30) : rand(0, H), vy: rand(12, 20),
            len: rand(14, 20), r: rand(2.6, 3.3), ang: rand(-0.5, 0.5), sw: rand(0.25, 0.55), ph: rand(0, 6.28),
            spin: rand(1.6, 2.8), c: pick(COLS), a: rand(0.4, 0.6) };
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(34, Math.max(10, W * H / 38000)));
            while (bits.length < n) bits.push(makeBit(false));
            bits.length = n;
            var m = W < 700 ? 2 : 4;
            while (curls.length < m) curls.push(makeCurl(false));
            curls.length = m;
          },
          step: function (dt) {
            var i, j;
            /* confetti: a paper rectangle turning as it falls; the flip narrows it and dims its back */
            for (i = 0; i < bits.length; i++) {
              var b = bits[i];
              var x = b.x + Math.sin(t * b.fr + b.ph) * b.amp;
              if (pointer.on) {
                var dx = x - pointer.x, dy = b.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 8100) { var d = Math.sqrt(d2) || 1; b.vx += (dx / d) * (90 - d) * 5 * dt; }
              }
              b.vx *= 0.95;
              b.x += b.vx * dt;
              b.y += b.vy * dt;
              b.rot += b.vr * dt;
              b.flip += b.vf * dt;
              if (b.x < -30) b.x += W + 60; else if (b.x > W + 30) b.x -= W + 60;
              if (b.y > H + 12) { bits[i] = makeBit(true); continue; }
              var fl = Math.cos(b.flip), cr = Math.cos(b.rot), sr = Math.sin(b.rot);
              var ux = cr * b.w * 0.5 * fl, uy = sr * b.w * 0.5 * fl, wx = -sr * b.h * 0.5, wy = cr * b.h * 0.5;
              g.globalAlpha = b.a * (0.55 + 0.45 * Math.abs(fl));
              g.fillStyle = b.c;
              g.beginPath();
              g.moveTo(x + ux + wx, b.y + uy + wy);
              g.lineTo(x - ux + wx, b.y - uy + wy);
              g.lineTo(x - ux - wx, b.y - uy - wy);
              g.lineTo(x + ux - wx, b.y + uy - wy);
              g.fill();
            }
            g.lineCap = "round";
            g.lineJoin = "round";
            /* streamer curls: a coil of ribbon seen from the side, twirling slowly as it sinks */
            g.lineWidth = 1.4;
            for (i = 0; i < curls.length; i++) {
              var c = curls[i];
              c.y += c.vy * dt;
              if (c.y > H + 40) { curls[i] = makeCurl(true); continue; }
              var ang = c.ang + Math.sin(t * 0.5 + c.ph) * c.sw;
              var ax = Math.sin(ang), ay = Math.cos(ang); // along the coil, near vertical
              var cx = c.x + Math.sin(t * 0.4 + c.ph) * 10, spin = t * c.spin + c.ph;
              g.globalAlpha = c.a;
              g.strokeStyle = c.c;
              g.beginPath();
              for (j = 0; j <= 16; j++) {
                var f = j / 16, q = f * 12.566 + spin, rr = c.r * (0.55 + 0.45 * Math.sin(f * 3.1416));
                var along = (f - 0.5) * c.len + Math.sin(q) * rr, across = Math.cos(q) * rr;
                var px = cx + ax * along + ay * across, py = c.y + ay * along - ax * across;
                if (j) g.lineTo(px, py); else g.moveTo(px, py);
              }
              g.stroke();
            }
            /* now and then a small starburst high on the page: thin rays that open out and fade */
            next -= dt;
            if (next <= 0 && !star) {
              var k0 = (Math.random() * 4) | 0;
              star = { x: rand(W * 0.1, W * 0.9), y: rand(H * 0.06, H * 0.28), age: 0, R: rand(20, 30), rot: rand(0, 0.63),
                c1: COLS[k0], c2: COLS[(k0 + 1 + ((Math.random() * 3) | 0)) % 4] };
              next = rand(8, 13);
            }
            if (star) {
              star.age += dt;
              var p = star.age / 1.4;
              if (p >= 1) star = null;
              else {
                var r1 = star.R * (1 - Math.pow(1 - p, 3)), r0 = r1 * 0.45;
                g.lineWidth = 1.3;
                g.globalAlpha = 0.85 * Math.pow(1 - p, 1.5);
                for (j = 0; j < 2; j++) {
                  /* long rays in one colour, short ones in between in the other */
                  var s = j ? 0.62 : 1;
                  g.strokeStyle = j ? star.c2 : star.c1;
                  g.beginPath();
                  for (var k = j; k < 10; k += 2) {
                    var ra = star.rot + k * 0.6283, cs = Math.cos(ra), sn = Math.sin(ra);
                    g.moveTo(star.x + cs * r0 * s, star.y + sn * r0 * s);
                    g.lineTo(star.x + cs * r1 * s, star.y + sn * r1 * s);
                  }
                  g.stroke();
                }
              }
            }
            g.globalAlpha = 1;
            g.lineCap = "butt";
            g.lineJoin = "miter";
          }
        };
      },
      /* Kites: a few small two-tone kites drift on a light wind high on the page, bobbing and tilting,
         their faint strings sagging down to the lower left. They also carry the click's paper diamonds. */
      kites: function () {
        var kites = [];
        var cols = ["#ff4f8b", "#ffc83d", "#2ec4b6", "#ff7a2f", "#8a7dff", "#3ddc84"];
        var make = function (i) {
          return { x: rand(0, W), base: rand(0.1, 0.36) * H, s: rand(7, 11), vx: rand(5, 11), fr: rand(0.4, 0.75), ph: rand(0, 6.28),
            len: rand(110, 210), c1: cols[i % cols.length], c2: cols[(i + 3) % cols.length], a: rand(0.45, 0.6) };
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(6, Math.max(3, W * H / 230000)));
            while (kites.length < n) kites.push(make(kites.length));
            kites.length = n;
            for (var i = 0; i < n; i++) if (kites[i].base > H * 0.4) kites[i].base = rand(0.1, 0.36) * H;
          },
          step: function (dt) {
            g.lineWidth = 0.8;
            for (var i = 0; i < kites.length; i++) {
              var k = kites[i];
              k.x += k.vx * dt;
              if (k.x > W + 70) { kites[i] = make(i); kites[i].x = -rand(40, 160); continue; }
              var s = k.s, tilt = Math.sin(t * k.fr + k.ph) * 0.2, cs = Math.cos(tilt), sn = Math.sin(tilt);
              var x = k.x, y = k.base + Math.sin(t * k.fr * 1.4 + k.ph) * 7;
              // the string, from the middle of the kite down to the lower left, fading out
              var ex = x - k.len * 0.8, ey = y + k.len;
              var grd = g.createLinearGradient(x, y, ex, ey);
              grd.addColorStop(0, rgba("#f3ead2", 0.32));
              grd.addColorStop(1, rgba("#f3ead2", 0));
              g.globalAlpha = 1;
              g.strokeStyle = grd;
              g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - k.len * 0.15, y + k.len * 0.75, ex, ey); g.stroke();
              // the diamond's corners (top, right, bottom, left), turned by the tilt
              var tx = x + s * sn, ty = y - s * cs, bx = x - s * sn, by = y + s * cs;
              var rx = x + 0.9 * s * cs, ry = y + 0.9 * s * sn, lx = x - 0.9 * s * cs, ly = y - 0.9 * s * sn;
              g.globalAlpha = k.a;
              g.fillStyle = k.c1;
              g.beginPath(); g.moveTo(tx, ty); g.lineTo(lx, ly); g.lineTo(bx, by); g.fill();
              g.fillStyle = k.c2;
              g.beginPath(); g.moveTo(tx, ty); g.lineTo(rx, ry); g.lineTo(bx, by); g.fill();
              // the little tail triangle under the kite
              g.fillStyle = k.c1;
              g.beginPath(); g.moveTo(bx, by);
              g.lineTo(x - 0.28 * s * cs - 1.35 * s * sn, y - 0.28 * s * sn + 1.35 * s * cs);
              g.lineTo(x + 0.28 * s * cs - 1.35 * s * sn, y + 0.28 * s * sn + 1.35 * s * cs); g.fill();
            }
            // paper diamonds from clicks: they flutter (turn edge-on and back) as they fall
            for (var j = kiteBits.length - 1; j >= 0; j--) {
              var p = kiteBits[j];
              p.life -= dt;
              if (p.life <= 0) { kiteBits.splice(j, 1); continue; }
              var dk = Math.max(0, 1 - 1.6 * dt);
              p.vx *= dk; p.vy = p.vy * dk + 70 * dt;
              p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.spin * dt;
              var w = p.s * 0.7 * Math.cos(t * p.flip + p.ph);
              var ux = Math.cos(p.a) * p.s, uy = Math.sin(p.a) * p.s, wx = -Math.sin(p.a) * w, wy = Math.cos(p.a) * w;
              g.globalAlpha = Math.min(1, p.life / p.max * 1.6) * 0.9;
              g.fillStyle = p.c;
              g.beginPath(); g.moveTo(p.x + ux, p.y + uy); g.lineTo(p.x + wx, p.y + wy); g.lineTo(p.x - ux, p.y - uy); g.lineTo(p.x - wx, p.y - wy); g.fill();
            }
            g.globalAlpha = 1;
          }
        };
      },
      /* Basant: a few small yellow and saffron petals drifting down, tumbling as they go; the mouse
         pushes them aside. */
      basant: function () {
        var petals = [];
        var cols = ["#ffd23f", "#ffc21a", "#ff9933", "#ffe680"];
        var make = function (top) {
          return { bx: rand(0, W), y: top ? rand(-30, -8) : rand(0, H), r: rand(2.4, 4.2), vy: rand(12, 24),
            amp: rand(10, 26), fr: rand(0.3, 0.7), ph: rand(0, 6.28), rot: rand(0, 6.28), spin: rand(-1.4, 1.4),
            tum: rand(1.2, 2.6), vx: 0, c: pick(cols), a: rand(0.45, 0.8) };
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(28, Math.max(8, W * H / 45000)));
            while (petals.length < n) petals.push(make(false));
            petals.length = n;
          },
          step: function (dt) {
            for (var i = 0; i < petals.length; i++) {
              var p = petals[i];
              var x = p.bx + Math.sin(t * p.fr + p.ph) * p.amp;
              if (pointer.on) {
                var dx = x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 8100) { var d = Math.sqrt(d2) || 1; p.vx += (dx / d) * (90 - d) * 4 * dt; }
              }
              p.vx *= 0.95;
              p.bx += p.vx * dt;
              p.y += p.vy * dt;
              p.rot += p.spin * dt;
              if (p.bx < -30) p.bx += W + 60; else if (p.bx > W + 30) p.bx -= W + 60;
              if (p.y > H + 10) { petals[i] = make(true); continue; }
              // the petal tumbles: it narrows and widens as it turns
              var wob = 0.35 + 0.65 * Math.abs(Math.cos(t * p.tum + p.ph));
              g.globalAlpha = p.a;
              g.fillStyle = p.c;
              g.beginPath(); g.ellipse(x, p.y, p.r, p.r * 0.55 * wob + 0.4, p.rot, 0, 6.2832); g.fill();
            }
            g.globalAlpha = 1;
          }
        };
      },
      /* Baisakhi: golden grains and wisps of chaff drifting slowly upward, now and then one grain catching
         the light, and three small cartoon bhangra dancers at the bottom right (clear of the dock at the
         bottom left), arms raised in turn and knees bouncing to the song's beat. */
      baisakhi: function () {
        var bits = [], glint = null, next = 2;
        var cols = ["#f2c14e", "#e0a526", "#ffd97a", "#d9a441"];
        var BPS = 104 / 60; // the song's beats per second, so the dancers bounce in time
        var SKIN = "#c68a5c", JUTTI = "#e0b04a";
        var DANCERS = [
          { pagg: "#ffcf2e", kurta: "#e8455a", tehmat: "#2fae74", dir: 1, off: 0 },
          { pagg: "#ff4f9a", kurta: "#f3ead2", tehmat: "#6f55d8", dir: -1, off: 0 },
          { pagg: "#ff8a1f", kurta: "#3a9be8", tehmat: "#f2c14e", dir: 1, off: 0.5 }
        ];
        /* one dancer, drawn in units of about 1 px (40 units tall), feet on (bx, by); y grows downward,
           d is how far the body has dropped into the knee bend, upL and upR how high each arm is raised (0-1) */
        var dancer = function (o, bx, by, u, d, upL, upR) {
          var X = function (x) { return bx + o.dir * x * u; };
          var Y = function (y) { return by + y * u; };
          var arm = function (sg, r) {
            return { ex: X(sg * (8.5 - r)), ey: Y(-27 - r * 5 + d), hx: X(sg * (12 - r * 3.5)), hy: Y(-31 - r * 8 + d) };
          };
          var aL = arm(-1, upL), aR = arm(1, upR), sy = Y(-26 + d);
          // juttis (embroidered shoes), turned out
          g.strokeStyle = JUTTI; g.lineWidth = 1.6 * u;
          g.beginPath(); g.moveTo(X(-2.4), Y(-0.9)); g.lineTo(X(-5.2), Y(-0.9)); g.moveTo(X(2.4), Y(-0.9)); g.lineTo(X(5.2), Y(-0.9)); g.stroke();
          // tehmat (waist cloth), flaring as the knees bend
          g.fillStyle = o.tehmat;
          g.beginPath(); g.moveTo(X(-5.4), Y(-17 + d)); g.lineTo(X(5.4), Y(-17 + d));
          g.lineTo(X(7.2 + d * 0.8), Y(-2 + d * 0.3)); g.lineTo(X(-7.2 - d * 0.8), Y(-2 + d * 0.3)); g.fill();
          // kurta, worn long over the tehmat
          g.fillStyle = o.kurta;
          g.beginPath(); g.moveTo(X(-4.6), Y(-27 + d)); g.lineTo(X(4.6), Y(-27 + d));
          g.lineTo(X(5.8), Y(-14 + d)); g.lineTo(X(-5.8), Y(-14 + d)); g.fill();
          // sleeves to the elbows, then forearms and hands, both arms up
          g.strokeStyle = o.kurta; g.lineWidth = 2 * u;
          g.beginPath(); g.moveTo(X(-4.2), sy); g.lineTo(aL.ex, aL.ey); g.moveTo(X(4.2), sy); g.lineTo(aR.ex, aR.ey); g.stroke();
          g.strokeStyle = SKIN; g.lineWidth = 1.5 * u;
          g.beginPath(); g.moveTo(aL.ex, aL.ey); g.lineTo(aL.hx, aL.hy); g.moveTo(aR.ex, aR.ey); g.lineTo(aR.hx, aR.hy); g.stroke();
          // head, then the pagg (turban) over it with its small fan-shaped crest (turla)
          g.fillStyle = SKIN;
          g.beginPath(); g.arc(bx, Y(-30.3 + d), 3.1 * u, 0, 6.2832); g.fill();
          g.fillStyle = o.pagg;
          g.beginPath(); g.ellipse(bx, Y(-33.6 + d), 4.2 * u, 2.9 * u, 0, 0, 6.2832);
          g.moveTo(X(1), Y(-36 + d)); g.lineTo(X(3.2), Y(-40.2 + d)); g.lineTo(X(4.6), Y(-35.6 + d)); g.fill();
        };
        var make = function (bottom) {
          var chaff = Math.random() < 0.3;
          return { x: rand(0, W), y: bottom ? H + rand(4, 40) : rand(0, H), vy: rand(8, 18), amp: rand(6, 16), fr: rand(0.25, 0.7),
            ph: rand(0, 6.28), rot: rand(0, 6.28), spin: rand(-1.2, 1.2), chaff: chaff, s: chaff ? rand(3, 5.5) : rand(1.5, 2.3),
            c: pick(cols), a: chaff ? rand(0.2, 0.35) : rand(0.4, 0.7), px: 0 };
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(40, Math.max(12, W * H / 30000)));
            while (bits.length < n) bits.push(make(false));
            bits.length = n;
            glint = null;
          },
          step: function (dt) {
            g.lineWidth = 0.9;
            g.lineCap = "round";
            for (var i = 0; i < bits.length; i++) {
              var b = bits[i];
              b.y -= b.vy * dt;
              if (b.y < -10) { bits[i] = make(true); if (glint && glint.i === i) glint = null; continue; }
              b.rot += b.spin * dt;
              b.px = b.x + Math.sin(t * b.fr + b.ph) * b.amp;
              if (b.chaff) {
                var cx = Math.cos(b.rot) * b.s, cy = Math.sin(b.rot) * b.s;
                g.strokeStyle = rgba(b.c, b.a);
                g.beginPath(); g.moveTo(b.px - cx, b.y - cy); g.lineTo(b.px + cx, b.y + cy); g.stroke();
              } else {
                g.fillStyle = rgba(b.c, b.a);
                g.beginPath(); g.ellipse(b.px, b.y, b.s, b.s * 0.5, b.rot, 0, 6.2832); g.fill();
              }
            }
            // now and then a grain on screen catches the light for a moment
            next -= dt;
            if (next <= 0 && !glint) {
              next = rand(2.5, 5);
              var j = (Math.random() * bits.length) | 0;
              if (!bits[j].chaff && bits[j].y > 0 && bits[j].y < H) glint = { i: j, life: 0.8 };
            }
            if (glint) {
              var gb = bits[glint.i];
              glint.life -= dt;
              if (!gb || glint.life <= 0) glint = null;
              else {
                var ga = Math.sin(glint.life / 0.8 * 3.1416) * 0.6;
                var grd = g.createRadialGradient(gb.px, gb.y, 0, gb.px, gb.y, 8);
                grd.addColorStop(0, rgba("#fff6d5", ga));
                grd.addColorStop(1, rgba("#ffd97a", 0));
                g.fillStyle = grd;
                g.beginPath(); g.arc(gb.px, gb.y, 8, 0, 6.2832); g.fill();
                g.strokeStyle = rgba("#fff6d5", ga * 0.8);
                g.beginPath(); g.moveTo(gb.px - 5, gb.y); g.lineTo(gb.px + 5, gb.y); g.moveTo(gb.px, gb.y - 5); g.lineTo(gb.px, gb.y + 5); g.stroke();
              }
            }
            // the dancers: knees dip on every beat, the raised arms trade places every two beats
            var u = W < 640 ? 0.9 : 1, beat = t * BPS;
            var d = 1.8 * (0.5 + 0.5 * Math.cos(beat * 6.2832));
            g.globalAlpha = 0.9;
            for (var n = 0; n < DANCERS.length; n++) {
              var o = DANCERS[n], sw = 0.5 + 0.5 * Math.sin((beat + o.off) * 3.1416);
              dancer(o, W - u * (34 + n * 50), H - 3, u, d, sw, 1 - sw);
            }
            g.globalAlpha = 1;
          }
        };
      },
      /* Summer: a dimmed sun glowing softly in the top-right corner, and 6-10 pale butterflies roaming the
         whole page on random paths, each leaving a thin trail that fades out over 4 seconds; the mouse
         nudges them away. */
      summer: function () {
        var flies = [];
        var pairs = [["#ffd166", "#fff1b8"], ["#ff9fb2", "#ffd6de"], ["#9be7ff", "#d8f6ff"], ["#c3a6ff", "#e6dcff"], ["#9cf0b5", "#d7fbe2"]];
        var TRAIL = 4, EVERY = 0.12; // seconds a trail lasts, and how often a trail point is kept
        var aim = function (b) {
          b.tx = rand(W * 0.06, W * 0.94); b.ty = rand(H * 0.08, H * 0.92); b.tt = rand(4, 9);
        };
        var make = function (i) {
          var p = pairs[i % pairs.length];
          var b = { x: rand(W * 0.1, W * 0.9), y: rand(H * 0.15, H * 0.85), dir: rand(0, 6.28), sp: rand(28, 46), ph: rand(0, 6.28),
            fr: rand(9, 12), wan: rand(0.5, 1.1), s: rand(6, 9), c1: p[0], c2: p[1], px: 0, py: 0, pts: [], acc: 0 };
          aim(b);
          return b;
        };
        var wings = function (x1, y1, x2, y2, rx, ry, rot, c) {
          g.fillStyle = c;
          g.beginPath(); g.ellipse(x1, y1, rx, ry, rot, 0, 6.2832);
          g.moveTo(x2 + rx * Math.cos(rot), y2 + rx * Math.sin(rot)); g.ellipse(x2, y2, rx, ry, rot, 0, 6.2832); g.fill();
        };
        /* the trail in three age bands, each one path, fainter and thinner the older it is */
        var BANDS = [[0.09, 0.7], [0.2, 1], [0.38, 1.4]];
        var trail = function (b) {
          var pts = b.pts, n = pts.length;
          if (n < 2) return;
          g.strokeStyle = b.c2;
          var from = 0;
          for (var k = 0; k < 3; k++) {
            var to = k === 2 ? n - 1 : Math.min(n - 1, from + Math.ceil((n - 1 - from) / (3 - k)));
            if (to > from) {
              g.globalAlpha = BANDS[k][0]; g.lineWidth = BANDS[k][1];
              g.beginPath(); g.moveTo(pts[from].x, pts[from].y);
              for (var j = from + 1; j <= to; j++) g.lineTo(pts[j].x, pts[j].y);
              g.stroke();
            }
            from = to;
          }
        };
        /* the dimmed sun: a faint warm glow, a soft disc and slow rays, half off the corner */
        var sun = function () {
          var R = Math.max(42, Math.min(90, Math.min(W, H) * 0.12)), cx = W - R * 0.12, cy = R * 0.12;
          var pulse = 0.5 + 0.5 * Math.sin(t * 0.4);
          var glow = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 2.7);
          glow.addColorStop(0, rgba("#ffc861", 0.07 + 0.02 * pulse));
          glow.addColorStop(1, rgba("#ffc861", 0));
          g.fillStyle = glow;
          g.beginPath(); g.arc(cx, cy, R * 2.7, 0, 6.2832); g.fill();
          var disc = g.createRadialGradient(cx, cy, 0, cx, cy, R);
          disc.addColorStop(0, rgba("#ffd98a", 0.16));
          disc.addColorStop(0.8, rgba("#ffb950", 0.11));
          disc.addColorStop(1, rgba("#ffb950", 0));
          g.fillStyle = disc;
          g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.fill();
          g.strokeStyle = rgba("#ffd27a", 0.09 + 0.03 * pulse);
          g.lineWidth = 2;
          g.beginPath();
          for (var i = 0; i < 12; i++) {
            var a = i * 0.5236 + t * 0.03, r1 = R * 1.18, r2 = R * (1.5 + 0.12 * Math.sin(t * 0.7 + i * 1.7));
            g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
          }
          g.stroke();
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(10, Math.max(6, W * H / 185000)));
            while (flies.length < n) flies.push(make(flies.length));
            flies.length = n;
            for (var i = 0; i < n; i++) {
              flies[i].x = Math.max(20, Math.min(W - 20, flies[i].x));
              flies[i].y = Math.max(20, Math.min(H - 20, flies[i].y));
              flies[i].pts.length = 0;
              aim(flies[i]);
            }
          },
          step: function (dt) {
            g.lineCap = "round"; g.lineJoin = "round";
            sun();
            for (var i = 0; i < flies.length; i++) {
              var b = flies[i];
              // roam: head for a random spot on the page, with a wandering wobble, and pick a new spot on arrival
              b.tt -= dt;
              var tdx = b.tx - b.x, tdy = b.ty - b.y;
              if (b.tt <= 0 || tdx * tdx + tdy * tdy < 3600) aim(b);
              var diff = Math.atan2(tdy, tdx) - b.dir;
              b.dir += Math.atan2(Math.sin(diff), Math.cos(diff)) * 0.9 * dt + Math.sin(t * b.wan + b.ph) * 1.2 * dt;
              if (b.x < 30 || b.x > W - 30 || b.y < 30 || b.y > H - 30) {
                diff = Math.atan2(H / 2 - b.y, W / 2 - b.x) - b.dir;
                b.dir += Math.atan2(Math.sin(diff), Math.cos(diff)) * 2 * dt;
              }
              if (pointer.on) {
                var dx = b.x - pointer.x, dy = b.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 12100) { var d = Math.sqrt(d2) || 1; b.px += (dx / d) * (110 - d) * 2 * dt; b.py += (dy / d) * (110 - d) * 2 * dt; }
              }
              var k = Math.max(0, 1 - 1.5 * dt);
              b.px *= k; b.py *= k;
              var flap = Math.cos(t * b.fr + b.ph);
              b.x += Math.cos(b.dir) * b.sp * dt + b.px * dt;
              b.y += Math.sin(b.dir) * b.sp * dt + b.py * dt + flap * 6 * dt;
              // keep a trail point every EVERY seconds and drop the ones older than TRAIL
              b.acc += dt;
              if (b.acc >= EVERY) { b.acc = 0; b.pts.push({ x: b.x, y: b.y, t: t }); }
              while (b.pts.length && t - b.pts[0].t > TRAIL) b.pts.shift();
              trail(b);
              // seen from above: the body along the heading, the wings either side, narrowing as they beat
              g.globalAlpha = 0.55;
              var fx = Math.cos(b.dir), fy = Math.sin(b.dir), s = b.s, open = 0.25 + 0.75 * Math.abs(flap);
              var ru = 0.5 * s * open, rl = 0.36 * s * open, rot = b.dir + 1.5708;
              var ux = b.x + fx * 0.15 * s, uy = b.y + fy * 0.15 * s, lx = b.x - fx * 0.32 * s, ly = b.y - fy * 0.32 * s;
              wings(ux - fy * ru, uy + fx * ru, ux + fy * ru, uy - fx * ru, ru, 0.36 * s, rot, b.c1);
              wings(lx - fy * rl, ly + fx * rl, lx + fy * rl, ly - fx * rl, rl, 0.26 * s, rot, b.c2);
              g.fillStyle = "#fff6df";
              g.beginPath(); g.ellipse(b.x, b.y, 0.45 * s, 0.09 * s + 0.3, b.dir, 0, 6.2832); g.fill();
            }
            g.globalAlpha = 1;
          }
        };
      },
      /* Monsoon: a light drizzle of slanted streaks at two depths, and now and then a drop that lands near
         the bottom in a tiny ripple. Along the very bottom runs a faint water line, and one or two small
         paper boats float along it from left to right, bobbing and rocking on its gentle waves. */
      monsoon: function () {
        var far = [], near = [], next = 2.5;
        var boats = [], boatWait = 0, maxBoats = 1;
        var make = function (isNear, top) {
          return { x: rand(0, W), y: top ? rand(-60, -10) : rand(-20, H), vy: isNear ? rand(270, 340) : rand(170, 215),
            len: isNear ? rand(14, 22) : rand(8, 13) };
        };
        var fill = function (arr, n, isNear) {
          while (arr.length < n) arr.push(make(isNear, false));
          arr.length = n;
        };
        /* one depth in two strokes, a faint tail and then a brighter head, so each streak tapers like a
           falling drop; batched, so a frame costs two calls a streak per stroke and no more */
        var rain = function (arr, isNear, slant, dt) {
          var i, s;
          for (i = 0; i < arr.length; i++) {
            s = arr[i];
            s.y += s.vy * dt;
            s.x -= s.vy * slant * dt;
            if (s.y - s.len > H) arr[i] = make(isNear, true);
            else if (s.x < -30) s.x += W + 60;
          }
          g.lineWidth = isNear ? 1.2 : 0.9;
          for (var pass = 0; pass < 2; pass++) {
            var k1 = pass ? 0.45 : 1, k2 = pass ? 0 : 0.45;
            g.strokeStyle = rgba("#cfe6ff", (isNear ? 0.36 : 0.2) * (pass ? 1 : 0.4));
            g.beginPath();
            for (i = 0; i < arr.length; i++) {
              s = arr[i];
              g.moveTo(s.x + s.len * slant * k1, s.y - s.len * k1);
              g.lineTo(s.x + s.len * slant * k2, s.y - s.len * k2);
            }
            g.stroke();
          }
        };
        /* two flat rings each, the inner one a moment later, as if seen across water */
        var rings = function (dt) {
          g.lineWidth = 1;
          for (var i = RAIN_RINGS.length - 1; i >= 0; i--) {
            var r = RAIN_RINGS[i];
            r.age += dt;
            if (r.age >= r.life) { RAIN_RINGS.splice(i, 1); continue; }
            var p = r.age / r.life, fade = r.a * (1 - p);
            for (var k = 0; k < 2; k++) {
              var q = k ? (p - 0.22) / 0.78 : p;
              if (q <= 0) continue;
              var e = 1 - (1 - q) * (1 - q), rx = r.s * (k ? 1 + 9 * e : 1.5 + 15 * e);
              g.strokeStyle = rgba("#cfe6ff", fade * (k ? 0.32 : 0.5));
              g.beginPath(); g.ellipse(r.x, r.y, rx, rx * 0.3, 0, 0, 6.2832); g.stroke();
            }
          }
        };
        /* the water surface: two slow swells that drift right, a couple of pixels high, 11 px off the bottom */
        var wave = function (x) {
          return H - 11 + 1.8 * Math.sin(x * 0.021 - t * 0.9) + 0.9 * Math.sin(x * 0.057 + t * 0.6);
        };
        var newBoat = function (onPage) {
          return { x: onPage ? rand(0.12, 0.45) * W : -30, v: rand(16, 24), s: rand(26, 34) / 38,
            ph: rand(0, 6.28), a: rand(0.62, 0.78) };
        };
        /* a small paper boat seen side-on, in the mascot's shapes (38 units wide, origin on the waterline),
           drawn already turned so it needs no save or restore; about 30 canvas calls */
        var BOAT = {
          sailL: [[0, -21.5], [-9, -6], [0, -6]], sailR: [[0, -21.5], [9, -6], [0, -6]],
          hullL: [[-19, -6], [0, -6], [0, 3.5], [-11, 3.5]], hullR: [[0, -6], [19, -6], [11, 3.5], [0, 3.5]],
          rim: [[-19, -6], [-9, -6], [0, -21.5], [9, -6], [19, -6], [11, 3.5], [-11, 3.5]]
        };
        var boatPath = function (pts, x, y, s, c, sn) {
          g.beginPath();
          for (var i = 0; i < pts.length; i++) {
            var px = pts[i][0] * s, py = pts[i][1] * s;
            if (i) g.lineTo(x + px * c - py * sn, y + px * sn + py * c);
            else g.moveTo(x + px * c - py * sn, y + px * sn + py * c);
          }
          g.closePath();
        };
        var drawBoat = function (b) {
          var y = wave(b.x), slope = (wave(b.x + 8) - wave(b.x - 8)) / 16;
          var ang = Math.max(-0.2, Math.min(0.2, slope * 1.6 + 0.05 * Math.sin(t * 1.4 + b.ph)));
          var c = Math.cos(ang), sn = Math.sin(ang);
          y += 0.6 * Math.sin(t * 2.1 + b.ph); // a little bob of its own on top of the swell
          g.globalAlpha = b.a;
          g.fillStyle = "#ffffff"; boatPath(BOAT.sailL, b.x, y, b.s, c, sn); g.fill();
          g.fillStyle = "#cbd9eb"; boatPath(BOAT.sailR, b.x, y, b.s, c, sn); g.fill();
          g.fillStyle = "#d6e2f1"; boatPath(BOAT.hullL, b.x, y, b.s, c, sn); g.fill();
          g.fillStyle = "#f5f9fe"; boatPath(BOAT.hullR, b.x, y, b.s, c, sn); g.fill();
          g.strokeStyle = "#9ab0ce"; g.lineWidth = 0.8; boatPath(BOAT.rim, b.x, y, b.s, c, sn); g.stroke();
          g.globalAlpha = 1;
        };
        /* a faint band of water under the surface, then the surface line, drawn over the boats' keels so
           they sit in the water; one curve per 60 px, each passing through the true surface at its middle,
           keeps it to about 60 calls for both passes at 1440 px */
        var water = function () {
          var step = 60, x, y0, y1;
          for (var pass = 0; pass < 2; pass++) {
            g.beginPath();
            y0 = wave(-step);
            g.moveTo(-step, y0);
            for (x = 0; x <= W + step; x += step) {
              y1 = wave(x);
              g.quadraticCurveTo(x - step / 2, 2 * wave(x - step / 2) - (y0 + y1) / 2, x, y1);
              y0 = y1;
            }
            if (pass) {
              g.strokeStyle = rgba("#bfe5ff", 0.26); g.lineWidth = 1; g.stroke();
            } else {
              g.lineTo(W + step, H + 2); g.lineTo(-step, H + 2); g.closePath();
              g.fillStyle = rgba("#4aa9f2", 0.1); g.fill();
            }
          }
        };
        var sail = function (dt) {
          for (var i = boats.length - 1; i >= 0; i--) {
            boats[i].x += boats[i].v * dt;
            if (boats[i].x > W + 30) { boats.splice(i, 1); boatWait = rand(4, 9); } // off the page: the next one waits
          }
          boatWait -= dt;
          /* a second boat only on wide pages, and only once the first is well on its way */
          if (boatWait <= 0 && boats.length < maxBoats && (!boats.length || boats[boats.length - 1].x > W * 0.5)) {
            boats.push(newBoat(false));
            boatWait = rand(4, 9);
          }
          for (i = 0; i < boats.length; i++) drawBoat(boats[i]);
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(46, Math.max(12, W * H / 26000))), nf = Math.round(n * 0.45);
            fill(far, nf, false);
            fill(near, n - nf, true);
            maxBoats = W >= 900 ? 2 : 1;
            if (!boats.length) { boats.push(newBoat(true)); boatWait = rand(10, 18); }
            while (boats.length > maxBoats) boats.pop();
          },
          step: function (dt) {
            var slant = 0.22 + 0.05 * Math.sin(t * 0.13); // the breeze turns the rain a little, very slowly
            rain(far, false, slant, dt);
            rain(near, true, slant, dt);
            /* a near drop in the bottom band lands, clear of the dock (bottom-left) and the to-top button
               (bottom-right); if none is there yet, look again shortly */
            next -= dt;
            if (next <= 0) {
              next = 0.25;
              for (var i = 0; i < near.length; i++) {
                var s = near[i];
                if (s.y > H - 72 && s.y < H - 16 && s.x > 150 && s.x < W - 90) {
                  RAIN_RINGS.push({ x: s.x, y: s.y, age: 0, life: rand(0.9, 1.3), s: rand(0.6, 0.9), a: 0.8 });
                  near[i] = make(true, true);
                  next = rand(1.6, 3.6);
                  break;
                }
              }
            }
            rings(dt);
            sail(dt);
            water();
          }
        };
      },
      /* Independence Day: now and then a flypast of three small jets crosses the upper page on a gentle
         diagonal, trailing saffron, white and green smoke that widens and fades, like an air show; and a
         few paper squares in the same colours tumble slowly down, most of them near the sides (the mouse
         brushes them aside). */
      independence: function () {
        var bits = [], cols = ["#ff9933", "#f4f7fb", "#2fbf68"];
        var flights = [], nextFly = rand(3, 5);
        var TRAIL = 3.6, SAMPLE = 0.15, BANDS = 5;
        var make = function (top) {
          // two in three start near a side, so the middle of the page, where the text is, stays clearer
          var u = Math.random() < 0.65 ? (Math.random() < 0.5 ? rand(0, 0.22) : rand(0.78, 1)) : rand(0.22, 0.78);
          return { bx: u * W, y: top ? rand(-24, -8) : rand(0, H), w: rand(5, 8.5), h: rand(2.6, 4), vy: rand(12, 26),
            amp: rand(10, 24), fr: rand(0.25, 0.6), ph: rand(0, 6.28), rot: rand(0, 6.28), spin: rand(-1.2, 1.2),
            flip: rand(1.2, 3), vx: 0, a: rand(0.5, 0.8), c: pick(cols) };
        };
        /* a swept-wing fighter seen from below, nose along +x: 21 units long, 17 across the wings */
        var JET = [[10, 0], [5, -1.3], [1.5, -1.7], [-4.5, -8.5], [-6.8, -8.5], [-4, -1.8], [-8, -1.5], [-10.2, -4.6],
          [-11.4, -4.6], [-10.6, -1.1], [-10.6, 1.1], [-11.4, 4.6], [-10.2, 4.6], [-8, 1.5], [-4, 1.8], [-6.8, 8.5],
          [-4.5, 8.5], [1.5, 1.7], [5, 1.3]];
        /* a flight of three: the leader (white smoke) in front, saffron above and green below, a little behind */
        var launch = function () {
          var dir = Math.random() < 0.5 ? 1 : -1, ang = rand(0.05, 0.11) * (Math.random() < 0.5 ? 1 : -1);
          // a descending pass starts high, a climbing one lower, so the whole pass stays in the upper page
          var y0 = (ang > 0 ? rand(0.07, 0.13) : rand(0.26, 0.32)) * H;
          var vx = dir * Math.cos(ang), vy = Math.sin(ang), speed = (W + 320) / rand(5.5, 6.8);
          var sc = W < 640 ? 0.85 : 1, back = 24 * sc, gap = 15 * sc;
          var x0 = dir > 0 ? -40 : W + 40;
          var mk = function (c, bk, dy) { return { c: c, ox: -vx * bk, oy: -vy * bk + dy, pts: [] }; };
          flights.push({ x: x0, y: y0, vx: vx * speed, vy: vy * speed, rot: Math.atan2(vy, vx), sc: sc, age: 0, sample: 0,
            jets: [mk("#ff9933", back, -gap), mk("#f4f7fb", 0, 0), mk("#2fbf68", back, gap)] });
        };
        /* each trail in a few age bands, one wide, soft stroke per band: wider and fainter as it ages */
        var trail = function (j, hx, hy) {
          var pts = j.pts, b, i, a0, a1, started;
          g.strokeStyle = j.c;
          for (b = 0; b < BANDS; b++) {
            a0 = b * TRAIL / BANDS; a1 = (b + 1) * TRAIL / BANDS;
            var mid = (a0 + a1) / 2 / TRAIL;
            started = false;
            g.globalAlpha = 0.34 * (1 - mid) * (1 - mid * 0.4);
            g.lineWidth = 2.2 + 11 * mid;
            g.beginPath();
            if (b === 0) { g.moveTo(hx, hy); started = true; }
            /* points run newest first; each band also takes the first point of the next, so bands join */
            for (i = 0; i < pts.length; i++) {
              var p = pts[i];
              if (p.age < a0) continue;
              if (!started) { g.moveTo(p.x, p.y); started = true; } else g.lineTo(p.x, p.y);
              if (p.age >= a1) break;
            }
            g.stroke();
          }
        };
        var fly = function (dt) {
          var f, j, k, i, p;
          nextFly -= dt;
          if (nextFly <= 0) { launch(); nextFly = rand(10, 16); }
          g.lineCap = "butt"; g.lineJoin = "round";
          for (k = flights.length - 1; k >= 0; k--) {
            f = flights[k];
            f.age += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.sample -= dt;
            var onPage = f.x > -60 && f.x < W + 60;
            var drop = f.sample <= 0 && onPage;
            if (drop) f.sample = SAMPLE;
            var alive = onPage;
            for (j = 0; j < 3; j++) {
              var jt = f.jets[j], tx = f.x + jt.ox - Math.cos(f.rot) * 10 * f.sc, ty = f.y + jt.oy - Math.sin(f.rot) * 10 * f.sc;
              for (i = jt.pts.length - 1; i >= 0; i--) {
                p = jt.pts[i];
                p.age += dt; p.y += 5 * dt; // the smoke settles slowly
                if (p.age > TRAIL) jt.pts.length = i;
              }
              if (drop) jt.pts.unshift({ x: tx, y: ty, age: 0 });
              if (jt.pts.length) { alive = true; trail(jt, onPage ? tx : jt.pts[0].x, onPage ? ty : jt.pts[0].y); }
            }
            if (!alive) { flights.splice(k, 1); continue; }
            /* the jets go on top of their smoke */
            if (onPage) {
              var c = Math.cos(f.rot) * f.sc, s = Math.sin(f.rot) * f.sc;
              g.globalAlpha = 0.92; g.fillStyle = "#d3dae4";
              for (j = 0; j < 3; j++) {
                var jx = f.x + f.jets[j].ox, jy = f.y + f.jets[j].oy;
                g.beginPath();
                for (i = 0; i < JET.length; i++) {
                  var px = jx + JET[i][0] * c - JET[i][1] * s, py = jy + JET[i][0] * s + JET[i][1] * c;
                  if (i) g.lineTo(px, py); else g.moveTo(px, py);
                }
                g.closePath(); g.fill();
              }
            }
          }
          g.globalAlpha = 1;
        };
        return {
          resize: function () {
            // sparser than before, so the flypast stands out
            var n = Math.round(Math.min(18, Math.max(4, W * H / 72000)));
            while (bits.length < n) bits.push(make(false));
            bits.length = n;
          },
          step: function (dt) {
            for (var i = 0; i < bits.length; i++) {
              var b = bits[i];
              var x = b.bx + Math.sin(t * b.fr + b.ph) * b.amp;
              if (pointer.on) {
                var dx = x - pointer.x, dy = b.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 6400) { var d = Math.sqrt(d2) || 1; b.vx += (dx / d) * (80 - d) * 4 * dt; }
              }
              b.vx *= Math.max(0, 1 - 3 * dt);
              b.bx += b.vx * dt;
              b.y += b.vy * dt;
              b.rot += b.spin * dt;
              if (b.bx < -20) b.bx += W + 40; else if (b.bx > W + 20) b.bx -= W + 40;
              if (b.y > H + 12) { bits[i] = make(true); continue; }
              // a tumbling bit of paper: it narrows, and dims a little, as it turns (never to a hairline)
              var k = 0.35 + 0.65 * Math.abs(Math.cos(t * b.flip + b.ph));
              var c = Math.cos(b.rot), s = Math.sin(b.rot);
              var px = c * b.w / 2, py = s * b.w / 2, qx = -s * b.h / 2 * k, qy = c * b.h / 2 * k;
              g.globalAlpha = b.a * (0.6 + 0.4 * k);
              g.fillStyle = b.c;
              g.beginPath();
              g.moveTo(x - px - qx, b.y - py - qy);
              g.lineTo(x + px - qx, b.y + py - qy);
              g.lineTo(x + px + qx, b.y + py + qy);
              g.lineTo(x - px + qx, b.y - py + qy);
              g.fill();
            }
            g.globalAlpha = 1;
            fly(dt);
          }
        };
      },
      /* Onam: a few flower petals (marigold, yellow, purple, white) tumbling down slowly, half of them near
         the sides, where there is no text; the mouse brushes them aside. Along the very bottom, a group of
         four women dances Thiruvathira from right to left. */
      onam: function () {
        var petals = [];
        var cols = ["#ff8c1a", "#ff8c1a", "#ffb02e", "#ffd23f", "#ffd23f", "#b06ae8", "#fff6e6"];
        /* Thiruvathira: four women in cream kasavu sarees dance in a line along the very bottom of the page,
           clapping in unison (centre, one side, centre, the other side) and leaning into each clap with a
           soft dip; the dock sits above the canvas, so they pass behind it. When they have gone, they come
           back from the right after a pause. */
        var troupe = { x: null, wait: 0 }, GAP = 30, SPEED = 19, BEAT = 2.6;
        var SAREE = "#f4ead2", GOLD = "#d9a521", BLOUSE = "#a8323e", SKIN = "#b7794c", HAIR = "#1a1412";
        /* arm joints [shoulder, elbow, hand] for the left and the right arm: hands together at the chest,
           or clapping at her right side (the left side is its mirror); a pose in between is blended */
        var CLAP = [[-4.3, -31.2, -6.6, -27.4, -0.7, -29.6], [4.3, -31.2, 6.6, -27.4, 0.7, -29.6]];
        var SIDE = [[-4.3, -31.2, 1.2, -27.8, 7.6, -33.2], [4.3, -31.2, 8.8, -29.6, 9, -34.2]];
        var arm = function (k, u) {
          var side = SIDE[k], m = 1, w = Math.abs(u), out = [];
          if (u < 0) { side = SIDE[1 - k]; m = -1; } // the left-side pose is the right one mirrored
          for (var i = 0; i < 6; i += 2) {
            out.push(CLAP[k][i] + (side[i] * m - CLAP[k][i]) * w, CLAP[k][i + 1] + (side[i + 1] - CLAP[k][i + 1]) * w);
          }
          return out;
        };
        /* one dancer standing on (x, y), about 42 px tall at scale 1: simple rounded shapes and no face,
           about 50 canvas calls */
        var dancer = function (x, y, sc, u, dip) {
          var hx = -1.6 * u, a, b;
          g.save();
          g.translate(x, y + dip);
          g.rotate(0.07 * u);
          g.scale(sc, sc);
          // the saree skirt, its hem swinging a little against the lean
          g.fillStyle = SAREE;
          g.beginPath(); g.moveTo(-4.5, -23); g.lineTo(4.5, -23); g.lineTo(7.6 + hx, 0);
          g.quadraticCurveTo(hx, 1.3, -7.6 + hx, 0); g.closePath(); g.fill();
          // the blouse, then the pallu over the left shoulder and across the chest
          g.fillStyle = BLOUSE;
          g.beginPath(); g.moveTo(-4.2, -23); g.lineTo(-4.5, -32); g.lineTo(4.5, -32); g.lineTo(4.2, -23); g.fill();
          g.fillStyle = SAREE;
          g.beginPath(); g.moveTo(-4.7, -32.4); g.lineTo(-1.3, -32.4); g.lineTo(4.4, -25); g.lineTo(4.3, -22.6); g.lineTo(1.6, -22.6); g.fill();
          // the gold kasavu: the hem border, the front pleats and the edge of the pallu
          g.strokeStyle = GOLD; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(-7.3 + hx, -1.2); g.quadraticCurveTo(hx, 0.1, 7.3 + hx, -1.2);
          g.moveTo(0.6, -22.4); g.lineTo(0.9 + hx * 0.8, -1.6);
          g.moveTo(-4.7, -32.2); g.lineTo(1.6, -22.8); g.stroke();
          // both arms in one stroke
          a = arm(0, u); b = arm(1, u);
          g.strokeStyle = SKIN; g.lineWidth = 1.7;
          g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[2], a[3]); g.lineTo(a[4], a[5]);
          g.moveTo(b[0], b[1]); g.lineTo(b[2], b[3]); g.lineTo(b[4], b[5]); g.stroke();
          // the bun with its jasmine strand behind the head, then the head, then the hair over its top
          g.fillStyle = HAIR;
          g.beginPath(); g.arc(3.3, -38.4, 2.4, 0, 6.2832); g.fill();
          g.strokeStyle = "#ffffff"; g.lineWidth = 1.2;
          g.beginPath(); g.arc(3.3, -38.4, 3.2, -1.2, 1.6); g.stroke();
          g.fillStyle = SKIN;
          g.beginPath(); g.arc(0, -35.8, 3.4, 0, 6.2832); g.fill();
          g.fillStyle = HAIR;
          g.beginPath(); g.arc(0, -36.1, 3.7, 3.25, 6.17); g.closePath(); g.fill();
          g.restore();
        };
        var dance = function (dt) {
          var sc = W < 640 ? 0.94 : 1.04;
          if (troupe.wait > 0) { troupe.wait -= dt; return; }
          var th = t * 6.2832 / BEAT, u = Math.sin(th);
          // a little quicker on the step between claps, and a soft dip on each clap
          troupe.x -= SPEED * (1 + 0.35 * Math.cos(2 * th)) * dt;
          var dip = 0.45 * (1 - Math.cos(2 * th));
          if (troupe.x + 3 * GAP * sc < -24) { troupe.x = W + 24; troupe.wait = rand(6, 10); return; }
          g.globalAlpha = 0.92;
          for (var i = 0; i < 4; i++) dancer(troupe.x + i * GAP * sc, H - 3, sc, u, dip);
          g.globalAlpha = 1;
        };
        var make = function (top) {
          var len = rand(3.6, 5.6), edge = Math.random() < 0.5;
          return { bx: edge ? (Math.random() < 0.5 ? rand(0, W * 0.15) : rand(W * 0.85, W)) : rand(0, W),
            y: top ? rand(-40, -10) : rand(0, H), len: len, w: len * rand(0.8, 1), vy: rand(12, 22), vx: 0,
            amp: rand(8, 22), fr: rand(0.3, 0.7), ph: rand(0, 6.28), rot: rand(0, 6.28), spin: rand(-0.7, 0.7),
            fl: rand(1, 2.2), c: pick(cols), a: rand(0.55, 0.8) };
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(16, Math.max(6, W * H / 80000)));
            while (petals.length < n) petals.push(make(false));
            petals.length = n;
            // the first time, the group is already on its way across the right half of the page
            if (troupe.x === null) troupe.x = W * rand(0.5, 0.8);
          },
          step: function (dt) {
            dance(dt);
            for (var i = 0; i < petals.length; i++) {
              var p = petals[i];
              var x = p.bx + Math.sin(t * p.fr + p.ph) * p.amp;
              if (pointer.on) {
                var dx = x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 6400) { var d = Math.sqrt(d2) || 1; p.vx += (dx / d) * (80 - d) * 4 * dt; }
              }
              p.vx *= 0.95;
              p.bx += p.vx * dt;
              p.y += p.vy * dt;
              if (p.bx < -30) p.bx += W + 60; else if (p.bx > W + 30) p.bx -= W + 60;
              if (p.y > H + 12) { petals[i] = make(true); continue; }
              /* a pointed oval that turns as it falls; its width follows the tumble, its back is paler */
              var a = p.rot + t * p.spin, flip = Math.cos(t * p.fl + p.ph);
              var cw = p.w * (0.3 + 0.7 * Math.abs(flip));
              var ux = Math.sin(a) * p.len, uy = -Math.cos(a) * p.len, kx = Math.cos(a) * cw, ky = Math.sin(a) * cw;
              g.fillStyle = rgba(p.c, flip < 0 ? p.a * 0.75 : p.a);
              g.beginPath();
              g.moveTo(x + ux, p.y + uy);
              g.quadraticCurveTo(x + kx, p.y + ky, x - ux, p.y - uy);
              g.quadraticCurveTo(x - kx, p.y - ky, x + ux, p.y + uy);
              g.fill();
            }
          }
        };
      },
      /* Navratri: tiny mirror-work diamonds, mostly near the sides, turning slowly so that now and then
         one catches the light (or the pointer); a few soft garba-coloured dots drift and twinkle. Along the
         very bottom right (clear of the dock at the bottom left), three pairs play dandiya in time with the
         song: they step in to strike each other's sticks on one beat and strike their own on the next, and
         every eight beats each pair circles round to swap places, one pair after another. */
      navratri: function () {
        var mirrors = [], dots = [];
        var cols = ["#ff4d5e", "#ff9a2e", "#2fd27a", "#ff6fb5", "#ffd84a"];
        var BPS = 108 / 60; // the song's beats per second, so the sticks meet on its beats
        var CREAM = "#f6ecd6", HAIR = "#1a1412";
        /* each pair: a woman in chaniya choli with an odhni, a man in kediyu, chorno and safa (turban) */
        var PAIRS = [
          { w: { skirt: "#e8394f", hem: "#ffd23f", choli: "#22b46a", odhni: "#ff9a2e", skin: "#c68a5c", stick: "#ffd23f" },
            m: { top: "#ff9a2e", trim: "#e8394f", safa: "#e8394f", skin: "#b7794c", stick: "#ffd23f" } },
          { w: { skirt: "#ff5fa8", hem: "#2fd27a", choli: "#ffd23f", odhni: "#e8394f", skin: "#b7794c", stick: "#2fd27a" },
            m: { top: "#ffd84a", trim: "#22b46a", safa: "#ff5fa8", skin: "#a86c42", stick: "#2fd27a" } },
          { w: { skirt: "#22b46a", hem: "#ff5fa8", choli: "#e8394f", odhni: "#ffd84a", skin: "#a86c42", stick: "#ff9a2e" },
            m: { top: "#e8394f", trim: "#ffd23f", safa: "#ffd23f", skin: "#c68a5c", stick: "#ff9a2e" } }
        ];
        /* hands and stick tips [front hand, front tip, back hand, back tip] for a figure facing right, feet
           at 0: reaching in to strike the partner's stick (the other one raised behind), or the own two
           sticks crossed in front of the chest; in between, the poses blend */
        var REACH = [5.6, -30, 10.4, -37.2, -4.6, -31.5, -5.8, -40];
        var OWN = [5, -25, 8, -33, 3.2, -26, 10, -30.5];
        var p8 = [0, 0, 0, 0, 0, 0, 0, 0];
        /* arms and sticks for one figure; X and Y map its own units to the page (about 1 px each) */
        var limbs = function (X, Y, d, u, skin, stick) {
          g.strokeStyle = skin; g.lineWidth = 1.5 * u;
          g.beginPath(); g.moveTo(X(2.3), Y(-27.6 + d)); g.lineTo(X(p8[0]), Y(p8[1]));
          g.moveTo(X(-2.3), Y(-27.6 + d)); g.lineTo(X(p8[4]), Y(p8[5])); g.stroke();
          g.strokeStyle = stick; g.lineWidth = 1.3 * u;
          g.beginPath(); g.moveTo(X(p8[0]), Y(p8[1])); g.lineTo(X(p8[2]), Y(p8[3]));
          g.moveTo(X(p8[4]), Y(p8[5])); g.lineTo(X(p8[6]), Y(p8[7])); g.stroke();
        };
        /* the woman, about 37 px tall at u = 1 (sticks raised, 40): simple rounded shapes, no face; s is the
           signed width scale (facing and turning), d the knee dip, sw the skirt's swing, fl its flare */
        var woman = function (o, bx, by, s, u, d, sw, fl, gl) {
          var X = function (x) { return bx + x * s; }, Y = function (y) { return by + y * u; };
          g.fillStyle = o.skirt;
          g.beginPath(); g.moveTo(X(-3.4), Y(-19 + d)); g.lineTo(X(3.4), Y(-19 + d)); g.lineTo(X(8.5 + fl + sw), Y(-0.6));
          g.quadraticCurveTo(X(sw), Y(1.4), X(-8.5 - fl + sw), Y(-0.6)); g.fill();
          g.strokeStyle = o.hem; g.lineWidth = 1.6 * u;
          g.beginPath(); g.moveTo(X(-8 - fl + sw), Y(-1.4)); g.quadraticCurveTo(X(sw), Y(0.5), X(8 + fl + sw), Y(-1.4)); g.stroke();
          g.fillStyle = gl; // mirror work on the chaniya
          g.fillRect(X(-3 + sw * 0.4), Y(-9), 1.3 * u, 1.3 * u); g.fillRect(X(3 + sw * 0.6), Y(-5.5), 1.3 * u, 1.3 * u);
          g.fillStyle = o.choli; g.fillRect(X(-3.2), Y(-29 + d), 6.4 * s, 10 * u);
          // the odhni across the chest from the front shoulder, its end flying out behind
          g.strokeStyle = o.odhni; g.lineWidth = 2 * u;
          g.beginPath(); g.moveTo(X(2.6), Y(-28.6 + d)); g.quadraticCurveTo(X(-2), Y(-24 + d), X(-6.5 - fl * 0.6), Y(-18.5 + d)); g.stroke();
          limbs(X, Y, d, u, o.skin, o.stick);
          // hair with a bun at the back, then the head a little forward so the hair shows above and behind
          g.fillStyle = HAIR;
          g.beginPath(); g.arc(X(0), Y(-32.9 + d), 3.3 * u, 0, 6.2832); g.moveTo(X(-3.2) + 1.8 * u, Y(-32 + d));
          g.arc(X(-3.2), Y(-32 + d), 1.8 * u, 0, 6.2832); g.fill();
          g.fillStyle = o.skin;
          g.beginPath(); g.arc(X(0.5), Y(-32.1 + d), 3 * u, 0, 6.2832); g.fill();
        };
        /* the man, about 38 px tall at u = 1: chorno legs stepping, a kediyu flaring at the hips */
        var man = function (o, bx, by, s, u, d, st, fl, gl) {
          var X = function (x) { return bx + x * s; }, Y = function (y) { return by + y * u; };
          g.strokeStyle = CREAM; g.lineWidth = 2.3 * u;
          g.beginPath(); g.moveTo(X(-1.3), Y(-14 + d)); g.lineTo(X(-2.6 - st), Y(-0.8));
          g.moveTo(X(1.3), Y(-14 + d)); g.lineTo(X(2.6 + st), Y(-0.8)); g.stroke();
          g.fillStyle = o.top;
          g.beginPath(); g.moveTo(X(-3.3), Y(-28.5 + d)); g.lineTo(X(3.3), Y(-28.5 + d)); g.lineTo(X(6.2 + fl), Y(-12.5 + d));
          g.quadraticCurveTo(X(0), Y(-10.6 + d), X(-6.2 - fl), Y(-12.5 + d)); g.fill();
          g.fillStyle = o.trim; g.fillRect(X(-3.6), Y(-21.4 + d), 7.2 * s, 1.6 * u);
          g.fillStyle = gl; // mirror work on the kediyu
          g.fillRect(X(-2.2), Y(-25.5 + d), 1.2 * u, 1.2 * u); g.fillRect(X(2.8), Y(-16 + d), 1.2 * u, 1.2 * u);
          limbs(X, Y, d, u, o.skin, o.stick);
          g.fillStyle = o.skin;
          g.beginPath(); g.arc(X(0.4), Y(-31.6 + d), 3 * u, 0, 6.2832); g.fill();
          // the safa, with its short tail at the back
          g.fillStyle = o.safa;
          g.beginPath(); g.ellipse(X(0), Y(-34.6 + d), 3.9 * Math.abs(s), 2.5 * u, 0, 0, 6.2832);
          g.moveTo(X(-2.6), Y(-35.4 + d)); g.lineTo(X(-6.4), Y(-32 + d)); g.lineTo(X(-3.4), Y(-32.6 + d)); g.fill();
        };
        var dandiya = function () {
          var u = W < 640 ? 0.92 : 1.08, by = H - 5, beat = t * BPS;
          var cb = Math.cos(beat * 3.1416), w = 0.5 + 0.5 * cb; // 1 on even beats (strike the partner), 0 on odd (own sticks)
          var d = 1.1 * (0.5 + 0.5 * Math.cos(beat * 6.2832)); // knees dip into every strike
          var R = u * (9.05 - 1.45 * cb); // half the distance between partners: close for the partner strike
          var sw = 1.5 * Math.sin(beat * 3.1416), fb = beat % 2, flash = fb < 0.35 ? 1 - fb / 0.35 : 0;
          for (var i = 0; i < 8; i++) p8[i] = OWN[i] + (REACH[i] - OWN[i]) * w + (i % 2 ? d : 0);
          g.globalAlpha = 0.92;
          g.lineCap = "round";
          var marks = [];
          for (var n = 0; n < PAIRS.length; n++) {
            // every eight beats the pair circles half round over two beats, one pair after the other
            var c = beat - 2 * n, whole = Math.floor(c / 8), at = c - whole * 8, k = at < 6 ? 0 : (at - 6) / 2;
            var phi = 3.1416 * (whole + k * k * (3 - 2 * k)), cp = Math.cos(phi), sp = Math.sin(phi);
            var m = n % 2 ? -1 : 1, cx = W - u * (40 + n * 60);
            var xw = cx - m * R * cp, xm = cx + m * R * cp, yw = by - 2.2 * u * m * sp, ym = by + 2.2 * u * m * sp;
            var face = m * cp < 0 ? -1 : 1, turn = u * (0.6 + 0.4 * Math.abs(cp)), fl = 2.5 * Math.abs(sp);
            var gl = rgba("#ffffff", 0.5 + 0.4 * Math.sin(t * 4 + n * 2.1));
            var o = PAIRS[n];
            // the one further back is drawn first
            if (yw <= ym) {
              woman(o.w, xw, yw, face * turn, u, d, sw, fl, gl); man(o.m, xm, ym, -face * turn, u, d, sw * 0.8, fl * 0.4, gl);
            } else {
              man(o.m, xm, ym, -face * turn, u, d, sw * 0.8, fl * 0.4, gl); woman(o.w, xw, yw, face * turn, u, d, sw, fl, gl);
            }
            if (flash > 0 && Math.abs(cp) > 0.9) marks.push(cx, by + u * (-33.8 + d));
          }
          // a small glint where the sticks meet
          if (marks.length) {
            var L = 3.6 * u;
            g.strokeStyle = rgba("#fffbe8", flash * 0.9); g.lineWidth = u;
            g.beginPath();
            for (var j = 0; j < marks.length; j += 2) {
              g.moveTo(marks[j] - L, marks[j + 1]); g.lineTo(marks[j] + L, marks[j + 1]);
              g.moveTo(marks[j], marks[j + 1] - L); g.lineTo(marks[j], marks[j + 1] + L);
            }
            g.stroke();
          }
          g.globalAlpha = 1;
        };
        var mkMirror = function () {
          var x = Math.random() < 0.7 ? (Math.random() < 0.5 ? rand(0, W * 0.2) : rand(W * 0.8, W)) : rand(0, W);
          return { x: x, y: rand(0, H), vx: rand(-3, 3), vy: rand(-4, 4), s: rand(2, 3.4), fr: rand(0.35, 0.7),
            ph: rand(0, 6.28), a: rand(0.14, 0.24) };
        };
        var mkDot = function (i) {
          return { x: rand(0, W), y: rand(0, H), vx: rand(-7, 7), vy: rand(-6, 3), r: rand(1.4, 2.6), c: cols[i % cols.length],
            tw: rand(0.8, 1.8), ph: rand(0, 6.28), a: rand(0.22, 0.4) };
        };
        var wrap = function (p, m) {
          if (p.x < -m) p.x += W + 2 * m; else if (p.x > W + m) p.x -= W + 2 * m;
          if (p.y < -m) p.y += H + 2 * m; else if (p.y > H + m) p.y -= H + 2 * m;
        };
        return {
          resize: function () {
            // fewer glints and dots than before, to leave room in the frame budget for the dancers
            var n = Math.round(Math.min(9, Math.max(5, W * H / 130000)));
            while (mirrors.length < n) mirrors.push(mkMirror());
            mirrors.length = n;
            var m = Math.round(Math.min(10, Math.max(5, W * H / 110000)));
            while (dots.length < m) dots.push(mkDot(dots.length));
            dots.length = m;
          },
          step: function (dt) {
            var i, p;
            for (i = 0; i < dots.length; i++) {
              p = dots[i];
              p.x += p.vx * dt; p.y += p.vy * dt;
              wrap(p, 12);
              var a = p.a * (0.55 + 0.45 * Math.sin(t * p.tw + p.ph)), R = p.r * 3;
              var grd = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
              grd.addColorStop(0, rgba(p.c, a));
              grd.addColorStop(0.35, rgba(p.c, a * 0.6));
              grd.addColorStop(1, rgba(p.c, 0));
              g.fillStyle = grd;
              g.beginPath(); g.arc(p.x, p.y, R, 0, 6.2832); g.fill();
            }
            g.lineWidth = 0.8;
            g.lineCap = "round";
            for (i = 0; i < mirrors.length; i++) {
              p = mirrors[i];
              p.x += p.vx * dt; p.y += p.vy * dt;
              wrap(p, 8);
              // the diamond narrows and widens as it turns; facing the light it flashes for about a second
              var turn = Math.cos(t * p.fr + p.ph);
              var lit = Math.max(0, (turn - 0.96) / 0.04);
              if (pointer.on) {
                var dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 14400) lit = Math.max(lit, (1 - Math.sqrt(d2) / 120) * 0.8);
              }
              var w = p.s * (0.35 + 0.65 * Math.abs(turn)), h = p.s * 1.35;
              g.fillStyle = rgba("#e6eefc", Math.min(0.85, p.a + lit * 0.55));
              g.beginPath(); g.moveTo(p.x, p.y - h); g.lineTo(p.x + w, p.y); g.lineTo(p.x, p.y + h); g.lineTo(p.x - w, p.y); g.closePath(); g.fill();
              if (lit > 0.05) {
                var L = p.s * (1.6 + 2.2 * lit);
                g.strokeStyle = rgba("#ffffff", lit * 0.6);
                g.beginPath(); g.moveTo(p.x - L, p.y); g.lineTo(p.x + L, p.y); g.moveTo(p.x, p.y - L); g.lineTo(p.x, p.y + L); g.stroke();
              }
            }
            dandiya();
          }
        };
      },
      /* Autumn: a few leaves tumbling down slowly. Each swings like a falling leaf, tipping into its swing
         and slowing at the ends, turns over now and then and drifts on a soft breeze; the mouse brushes
         them aside. The leaves a click tosses up (BURSTS.autumn.q) are moved and drawn here too. */
      autumn: function () {
        var leaves = [];
        /* [face, back] colour pairs: amber, burnt orange, rust, gold (bright enough not to turn olive
           over the navy page) */
        var COLS = [["#ffad42", "#e0912e"], ["#f5813a", "#c4622a"], ["#d4572f", "#a8402a"], ["#ffd166", "#e6b24a"]];
        /* a maple leaf's right half as x, y pairs, from the tip (0, -1) to the stem (0, .82), mirrored below
           into the whole outline */
        var HALF = [0, -1, 0.38, -0.78, 0.28, -0.36, 0.36, -0.07, 0.68, -0.32, 1.07, -0.04, 0.81, 0.18, 0.92, 0.41, 0.64, 0.61, 0.76, 0.89, 0, 0.82];
        var MAPLE = HALF.slice();
        for (var j = HALF.length - 4; j >= 2; j -= 2) MAPLE.push(-HALF[j], HALF[j + 1]);
        var make = function (top) {
          var s = rand(6, 9);
          return { bx: rand(0, W), y: top ? rand(-50, -20) : rand(-20, H), s: s, maple: Math.random() < 0.4,
            vy: 8 + s * 2 + rand(0, 6), amp: rand(12, 30), fr: rand(1.1, 1.8), ph: rand(0, 6.28),
            rot: rand(-0.6, 0.6), spin: rand(-0.3, 0.3), twirl: 0, fl: rand(0.5, 1.2), fp: rand(0, 6.28),
            vx: 0, lift: 0, c: (Math.random() * COLS.length) | 0, a: 0.36 + s * 0.035 + rand(0, 0.08) };
        };
        /* how far a leaf has turned over: never quite edge on, and the sign says which face shows (both
           outlines are symmetric, so the switch of face is seamless) */
        var turn = function (ph) { var c = Math.cos(ph); return (c < 0 ? -0.3 : 0.3) + 0.7 * c; };
        /* one leaf at (x, y): size s, angle ang, turned by f (1 face up, -1 face down, 0 edge on) */
        var draw = function (x, y, s, ang, f, maple, c, a) {
          var ca = Math.cos(ang) * s, sa = Math.sin(ang) * s, k, u, v;
          g.fillStyle = rgba(COLS[c][f < 0 ? 1 : 0], a);
          g.beginPath();
          if (maple) {
            for (k = 0; k < MAPLE.length; k += 2) {
              u = MAPLE[k] * f; v = MAPLE[k + 1];
              if (k) g.lineTo(x + u * ca - v * sa, y + u * sa + v * ca);
              else g.moveTo(x + u * ca - v * sa, y + u * sa + v * ca);
            }
          } else {
            /* an oval leaf: two curves from the base (0, .75) to the tip (0, -1) */
            u = 0.875 * f;
            g.moveTo(x - 0.75 * sa, y + 0.75 * ca);
            g.quadraticCurveTo(x + u * ca - 0.22 * sa, y + u * sa + 0.22 * ca, x + sa, y - ca);
            g.quadraticCurveTo(x - u * ca - 0.22 * sa, y - u * sa + 0.22 * ca, x - 0.75 * sa, y + 0.75 * ca);
          }
          g.fill();
          /* the stem and midrib in one faint stroke */
          g.strokeStyle = rgba("#ffe9bc", a * 0.5);
          g.beginPath();
          g.moveTo(x - 1.3 * sa, y + 1.3 * ca);
          g.lineTo(x + 0.55 * sa, y - 0.55 * ca);
          g.stroke();
        };
        return {
          resize: function () {
            var n = Math.round(Math.min(11, Math.max(4, W * H / 100000)));
            while (leaves.length < n) leaves.push(make(false));
            leaves.length = n;
          },
          step: function (dt) {
            var breeze = 5 + 6 * Math.sin(t * 0.11), calm = Math.exp(-2.2 * dt);
            g.lineWidth = 0.8;
            g.lineCap = "round";
            for (var i = 0; i < leaves.length; i++) {
              var L = leaves[i], p = t * L.fr + L.ph, x = L.bx + Math.sin(p) * L.amp;
              if (pointer.on) {
                var dx = x - pointer.x, dy = L.y - pointer.y, d2 = dx * dx + dy * dy;
                if (d2 < 8100) {
                  var d = Math.sqrt(d2) || 1, push = (90 - d) / 90;
                  L.vx += (dx / d) * push * 300 * dt;
                  L.lift += (dy / d) * push * 160 * dt;
                  L.twirl += (dx > 0 ? 1 : -1) * push * 3 * dt;
                }
              }
              L.vx *= calm; L.lift *= calm; L.twirl *= calm;
              L.bx += (breeze + L.vx) * dt;
              L.y += (L.vy * (0.55 + 0.45 * Math.abs(Math.cos(p))) + L.lift) * dt;
              L.rot += (L.spin + L.twirl) * dt;
              if (L.bx < -60) L.bx += W + 120; else if (L.bx > W + 60) L.bx -= W + 120;
              if (L.y > H + L.s * 2) { leaves[i] = make(true); continue; }
              draw(x, L.y, L.s, L.rot + Math.cos(p) * 0.45, turn(t * L.fl + L.fp), L.maple, L.c, L.a);
            }
            var q = BURSTS.autumn.q;
            if (!q) return;
            var drag = Math.max(0, 1 - 1.6 * dt);
            for (var b = q.length - 1; b >= 0; b--) {
              var e = q[b];
              e.life -= dt;
              if (e.life <= 0) { q.splice(b, 1); continue; }
              e.vx *= drag; e.vy = e.vy * drag + 60 * dt;
              e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.spin * dt;
              draw(e.x, e.y, e.s, e.rot, turn(t * e.fl + e.fp), false, e.c, Math.min(1, e.life / e.max * 1.6) * 0.85);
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
     Jingle Bells (1857) and Auld Lang Syne (traditional) are in the public domain; the other tunes are
     written for this site.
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
      na: function (t, f, d, v) { hiss(t, v, 0.07, 2100, 3); thump(t, v * 0.5, 420, 330, 0.06); },
      /* Holi: a reedy, shehnai-like lead (the engine's breathy flute plus a few bright overtones that fade
         over the note), a manjeera (small cymbals: an open "ching" or a short "chak", very soft and high)
         and a soft handclap */
      holireed: function (t, f, d, v) { flute(t, f, d, v * 0.75); tone(t, f, v * 0.4, 0.03, Math.max(0.3, d * 0.9), [[2, 0.55], [3, 0.4], [4, 0.18]], "sine", [3600, 1500]); },
      manjira: function (t, f, d, v) { tone(t, 2637, v, 0.002, Math.min(0.5, Math.max(0.07, d)), [[1, 1], [1.47, 0.6], [2.09, 0.35]]); hiss(t, v * 0.5, 0.06, 9500, 2.5); },
      holiclap: function (t, f, d, v) { hiss(t, v * 0.6, 0.02, 1700, 1.4); hiss(t + 0.012, v * 0.8, 0.02, 1550, 1.4); hiss(t + 0.024, v, 0.09, 1400, 1.2); },
      /* a soft music-box chime: a slightly detuned twin of the fundamental makes it shimmer */
      nychime: function (t, f, d, v) { tone(t, f, v, 0.004, Math.max(0.9, d * 1.4), [[1, 1], [1.003, 0.45], [2, 0.22], [4.01, 0.05]], "sine", [5200, 1500]); },
      /* Baisakhi's dhol (the deep dagga side and the crisp tilli side) and a tumbi-like twang */
      dagga: function (t, f, d, v) { thump(t, v, 130, 46, 0.34); hiss(t, v * 0.2, 0.05, 900, 1.5); },
      tilli: function (t, f, d, v) { hiss(t, v, 0.05, 3400, 3.5); thump(t, v * 0.35, 520, 380, 0.05); },
      tumbi: function (t, f, d, v) { tone(t, f, v, 0.003, 0.42, [[1, 1], [2, 0.45], [3, 0.25], [5, 0.08]], "triangle", [4200, 900]); },
      /* Summer: a soft glockenspiel (a few slightly out-of-tune overtones, like a metal bar) */
      glock: function (t, f, d, v) { tone(t, f, v, 0.003, Math.max(1.1, d * 1.6), [[1, 1], [2.76, 0.16], [5.4, 0.04]]); },
      /* Monsoon: a soft, round pluck like a raindrop, with a faint rising "plip" as it lands */
      raindrop: function (t, f, d, v) {
        tone(t, f, v, 0.004, Math.max(0.8, d * 1.4), [[1, 1], [2, 0.12], [3, 0.03]]);
        thump(t, v * 0.1, f * 1.6, f * 2, 0.05);
      },
      /* Monsoon: a slow, soft pad; the faintly detuned copy makes it shimmer */
      rainpad: function (t, f, d, v) { tone(t, f, v, 1.2, d * 2 + 1.5, [[1, 1], [1.003, 0.35], [2, 0.08]]); },
      /* a soft parade snare: a short burst of filtered noise over a small knock */
      parade: function (t, f, d, v) { hiss(t, v, 0.11, 2000, 0.8); thump(t, v * 0.5, 230, 150, 0.05); },
      /* a warm, string-like pad: slow bow-in, a faintly detuned second voice and soft upper partials */
      deshpad: function (t, f, d, v) { tone(t, f, v, 0.7, d + 0.8, [[1, 1], [1.004, 0.5], [2, 0.22], [3, 0.08]], "sine", [2400, 900]); },
      /* the stick side of a chenda, played softly */
      chenda: function (t, f, d, v) { hiss(t, v, 0.05, 2800, 1.6); thump(t, v * 0.5, 540, 380, 0.07); },
      /* ilathalam, the small cymbals that keep time in Kerala drumming */
      ilathalam: function (t, f, d, v) {
        tone(t, f, v, 0.002, 0.5, [[1, 1], [2.76, 0.4], [5.4, 0.16]], "sine", [6000, 2200]);
        hiss(t, v * 0.5, 0.06, 6500, 1);
      },
      /* Navratri: a hand clap (three quick noise bursts close together, as palms never meet all at once) */
      taali: function (t, f, d, v) { hiss(t, v * 0.6, 0.02, 1500, 1.2); hiss(t + 0.011, v * 0.7, 0.02, 1400, 1.2); hiss(t + 0.022, v, 0.11, 1300, 1.1); },
      /* the dry, bright click of two dandiya sticks: a short band of noise and a quick high wooden ping */
      dnclick: function (t, f, d, v) { hiss(t, v, 0.03, 3300, 2.2); tone(t, 1850, v * 0.5, 0.001, 0.045, [[1, 1], [2.3, 0.3]]); },
      /* a reedy, shehnai-like lead: the flute with a few soft upper partials, their brightness closing */
      dnreed: function (t, f, d, v) { flute(t, f, d, v * 0.7); tone(t, f, v * 0.35, 0.025, Math.max(0.25, d * 0.85), [[2, 0.5], [3, 0.35], [5, 0.1]], "sine", [3000, 1400]); },
      /* a soft felt-hammer key for the waltz chords */
      feltkey: function (t, f, d, v) { tone(t, f, v, 0.012, Math.max(1.3, d * 1.4), [[1, 1], [2, 0.16], [3, 0.05]]); }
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
        /* Holi: a joyful tune written for this site, in D with the flattened seventh (C) now and then for
           a Khamaj-like colour. 108 bpm, 12 bars (48 beats): hook, answer, and a higher closing phrase.
           A shehnai-like lead, plucked chord arpeggios, a soft bass, a full dholak keherwa with a fill at
           the end of every four bars, a manjeera on every beat and claps from the fifth bar. */
        var B1 = [["A4", 0.5], ["D5", 0.5], ["F#5", 1], ["E5", 0.5], ["D5", 0.5], ["E5", 1]];
        var mel = [].concat(B1,
          [["F#5", 0.5], ["A5", 0.5], ["G5", 0.5], ["F#5", 0.5], ["E5", 2]],
          [["A4", 0.5], ["D5", 0.5], ["F#5", 1], ["E5", 0.5], ["D5", 0.5], ["B4", 1]],
          [["C5", 0.5], ["B4", 0.5], ["A4", 0.5], ["B4", 0.5], ["D5", 2]],
          B1,
          [["F#5", 0.5], ["A5", 0.5], ["B5", 0.5], ["A5", 0.5], ["F#5", 1], ["E5", 1]],
          [["G5", 0.5], ["F#5", 0.5], ["E5", 0.5], ["D5", 0.5], ["E5", 0.5], ["F#5", 0.5], ["A5", 1]],
          [["G5", 0.5], ["E5", 0.5], ["C5", 0.5], ["E5", 0.5], ["D5", 1.5], [0, 0.5]],
          [["A5", 1], ["A5", 0.5], ["B5", 0.5], ["A5", 0.5], ["F#5", 0.5], ["D5", 1]],
          [["E5", 0.5], ["F#5", 0.5], ["G5", 0.5], ["A5", 0.5], ["F#5", 1], ["D5", 1]],
          [["A5", 1], ["B5", 0.5], ["A5", 0.5], ["G5", 0.5], ["F#5", 0.5], ["E5", 1]],
          [["F#5", 0.5], ["E5", 0.5], ["C5", 0.5], ["B4", 0.5], ["D5", 1.5], [0, 0.5]]);
        var ev = line("holireed", 0.14, mel);
        /* one chord per bar; "CD" is C for two beats, then D */
        var chords = ["D", "A", "D", "CD", "D", "D", "G", "CD", "D", "G", "A", "CD"];
        var ARP = { D: ["D4", "F#4", "A4", "F#4"], A: ["C#4", "E4", "A4", "E4"], G: ["D4", "G4", "B4", "G4"], C: ["C4", "E4", "G4", "E4"] };
        var ROOT = { D: "D3", A: "A2", G: "G2", C: "C3" };
        /* keherwa on the dholak: dha ge na ti | na ka dhi na */
        var theka = [["dha", 0, 0.24], ["ge", 0.5, 0.14], ["na", 1, 0.1], ["na", 1.5, 0.06], ["na", 2, 0.1], ["na", 2.5, 0.06], ["dha", 3, 0.22], ["na", 3.5, 0.1]];
        /* the fills: a short one at bar 4, a longer one at bar 8 and the biggest before the loop */
        var FILLS = {
          3: [3, [["na", 3, 0.1], ["na", 3.25, 0.09], ["na", 3.5, 0.13], ["ge", 3.75, 0.17]]],
          7: [2, [["na", 2, 0.07], ["na", 2.25, 0.08], ["na", 2.5, 0.1], ["na", 2.75, 0.12], ["dha", 3, 0.2], ["ge", 3.333, 0.14], ["ge", 3.667, 0.18]]],
          11: [2, [["na", 2, 0.08], ["na", 2.25, 0.1], ["na", 2.5, 0.12], ["na", 2.75, 0.14], ["dha", 3, 0.22], ["na", 3.25, 0.12], ["dha", 3.5, 0.22], ["ge", 3.75, 0.18]]]
        };
        for (var bar = 0; bar < 12; bar++) {
          var at = bar * 4, ch = chords[bar], first = ch.charAt(0), second = ch.charAt(ch.length - 1);
          var fill = FILLS[bar], end = fill ? fill[0] : 4, i;
          ev.push([at, "bass", freq(ROOT[first]), 1.5, 0.09], [at + 2, "bass", freq(ROOT[second]), 1.5, 0.07]);
          for (i = 0; i < 4; i++) ev.push([at + i + 0.5, "pluck", freq(ARP[i < 2 ? first : second][i]), 0.5, 0.06]);
          for (i = 0; i < theka.length; i++) if (theka[i][1] < end) ev.push([at + theka[i][1], theka[i][0], 0, 0, theka[i][2]]);
          if (bar % 2 === 1 && end === 4) ev.push([at + 2.75, "ge", 0, 0, 0.09]);
          if (fill) for (i = 0; i < fill[1].length; i++) ev.push([at + fill[1][i][1], fill[1][i][0], 0, 0, fill[1][i][2]]);
          // manjeera: an open ching on beats 1 and 3, a short chak on 2 and 4
          ev.push([at, "manjira", 0, 1, 0.03], [at + 1, "manjira", 0, 0.1, 0.022], [at + 2, "manjira", 0, 1, 0.03], [at + 3, "manjira", 0, 0.1, 0.022]);
          if (bar >= 4) ev.push([at + 1, "holiclap", 0, 0, 0.08], [at + 3, "holiclap", 0, 0, 0.08]);
        }
        return { bpm: 108, beats: 48, events: ev };
      },
      /* "Auld Lang Syne", the traditional Scottish melody (public domain), arranged for this site: the
         verse, then the chorus, on a music-box chime in G with a gentle bass; a light shaker on beats two
         and four, and in the chorus eighths and a soft strum. Bars start on beat 1, after the pickup. */
      newyear: function () {
        var B = [["D5", 1.5], ["B4", 0.5], ["B4", 1], ["G4", 1], ["A4", 1.5], ["G4", 0.5], ["A4", 1], ["B4", 1],
          ["G4", 1.5], ["E4", 0.5], ["E4", 1], ["D4", 1], ["G4", 3]];
        var mel = [["D4", 1], ["G4", 1.5], ["G4", 0.5], ["G4", 1], ["B4", 1], ["A4", 1.5], ["G4", 0.5], ["A4", 1], ["B4", 1],
          ["G4", 1.5], ["G4", 0.5], ["B4", 1], ["D5", 1], ["E5", 3], ["E5", 1]].concat(B, [["E5", 1],
          ["D5", 1.5], ["B4", 0.5], ["B4", 1], ["G4", 1], ["A4", 1.5], ["G4", 0.5], ["A4", 1], ["E5", 1],
          ["D5", 1.5], ["B4", 0.5], ["B4", 1], ["D5", 1], ["E5", 3], ["G5", 1]], B);
        var ev = line("nychime", 0.165, mel);
        /* lean on the downbeats, lighter on the short notes, so it lilts */
        for (var i = 0; i < ev.length; i++) ev[i][4] = (ev[i][0] + 3) % 4 === 0 ? 0.19 : ev[i][3] < 1 ? 0.14 : 0.165;
        /* chords by bar; K is C moving to D on the last beat */
        var CH = "GDGCGDKGGDGCGDKG";
        var BASS = { G: ["G2", "D3"], D: ["D3", "A2"], C: ["C3", "G2"] };
        var STRUM = { G: ["B3", "D4"], D: ["F#3", "C4"], C: ["C4", "E4"] };
        var at = function (b) { return b % 64; }; // the last bar's off-beats fall at the top of the loop
        for (var bar = 0; bar < 16; bar++) {
          var s = 1 + bar * 4, k = CH.charAt(bar), first = k === "K" ? "C" : k, last = k === "K" ? "D" : k;
          ev.push([s, "bass", freq(BASS[first][0]), 2, 0.1]);
          if (k === "K") ev.push([s + 2, "bass", freq("C3"), 1, 0.07], [s + 3, "bass", freq("D3"), 1, 0.08]);
          else ev.push([s + 2, "bass", freq(BASS[k][1]), 2, 0.07]);
          if (bar < 8) {
            ev.push([s + 1, "shaker", 0, 0, 0.035], [s + 3, "shaker", 0, 0, 0.035]);
          } else {
            for (var e8 = 0; e8 < 8; e8++) ev.push([at(s + e8 / 2), "shaker", 0, 0, e8 % 2 ? 0.012 : e8 % 4 ? 0.045 : 0.025]);
            ev.push([s + 1, "pluck", freq(STRUM[first][0]), 1, 0.045], [s + 1, "pluck", freq(STRUM[first][1]), 1, 0.045],
              [at(s + 3), "pluck", freq(STRUM[last][0]), 1, 0.045], [at(s + 3), "pluck", freq(STRUM[last][1]), 1, 0.045]);
          }
        }
        /* a little sparkle over each long held note */
        var TW = [[3, "G5", "C6"], [7, "D5", "G5"], [11, "G5", "C6"], [15, "D5", "G5"]];
        for (var w = 0; w < TW.length; w++) {
          var s2 = 1 + TW[w][0] * 4;
          ev.push([s2 + 1, "nychime", freq(TW[w][1]), 1, 0.07], [s2 + 2, "nychime", freq(TW[w][2]), 1, 0.055]);
        }
        return { bpm: 92, beats: 64, events: ev };
      },
      /* Kite festival: a bright, rising D major pentatonic line on the pluck, written for this site,
         over a light dholak and a soft bass. */
      kites: function () {
        var mel = [["D5", 0.5], ["E5", 0.5], ["F#5", 1], ["A5", 1], ["F#5", 0.5], ["E5", 0.5],
          ["D5", 1], ["B4", 1], ["A4", 2],
          ["B4", 0.5], ["D5", 0.5], ["E5", 1], ["F#5", 0.5], ["A5", 0.5], ["B5", 1],
          ["A5", 1], ["F#5", 1], ["E5", 2],
          ["F#5", 0.5], ["A5", 0.5], ["B5", 1], ["A5", 0.5], ["F#5", 0.5], ["E5", 1],
          ["D5", 1], ["E5", 0.5], ["F#5", 0.5], ["E5", 1], ["B4", 1],
          ["A4", 0.5], ["B4", 0.5], ["D5", 1], ["E5", 1], ["F#5", 1],
          ["D5", 3], [0, 1]];
        var ev = line("pluck", 0.18, mel);
        ev.push([0, "bell", freq("A5"), 1, 0.05], [16, "bell", freq("D6"), 1, 0.05]);
        var roots = ["D3", "G2", "B2", "A2", "D3", "G2", "A2", "D3"];
        var drums = [["dha", 0, 0.2], ["na", 1, 0.08], ["ge", 1.5, 0.12], ["na", 2, 0.1], ["dha", 2.5, 0.14], ["na", 3, 0.08], ["na", 3.5, 0.05]];
        for (var bar = 0; bar < 8; bar++) {
          ev.push([bar * 4, "bass", freq(roots[bar]), 2, 0.1], [bar * 4 + 2, "bass", freq(roots[bar]), 2, 0.07]);
          for (var i = 0; i < drums.length; i++) ev.push([bar * 4 + drums[i][1], drums[i][0], 0, 0, drums[i][2]]);
        }
        return { bpm: 112, beats: 32, events: ev };
      },
      /* Basant: a slow, soft bansuri-like line in a Kafi-like scale on D (D E F G A C), written for this
         site, over a D-A drone and a very light tabla pulse. */
      basant: function () {
        var mel = [["A4", 1], ["C5", 0.5], ["D5", 0.5], ["E5", 2],
          ["D5", 1], ["C5", 1], ["A4", 2],
          ["G4", 1], ["A4", 0.5], ["C5", 0.5], ["D5", 1], ["F5", 1],
          ["E5", 3], [0, 1],
          ["F5", 1], ["E5", 0.5], ["D5", 0.5], ["C5", 1], ["D5", 1],
          ["A4", 2], ["G4", 1], ["F4", 1],
          ["E4", 1], ["F4", 0.5], ["G4", 0.5], ["A4", 1], ["C5", 1],
          ["D5", 3], [0, 1]];
        var ev = line("flute", 0.15, mel);
        for (var bar = 0; bar < 8; bar++) {
          ev.push([bar * 4, "drone", freq("D3"), 4.2, 0.045], [bar * 4 + 2, "drone", freq("A3"), 3.2, 0.025]);
          ev.push([bar * 4, "ge", 0, 0, 0.09], [bar * 4 + 2, "na", 0, 0, 0.045]);
        }
        return { bpm: 76, beats: 32, events: ev };
      },
      /* Baisakhi: an energetic bhangra tune written for this site, in G mixolydian (G A B C D E F).
         A tumbi riff (A A' B, four bars each) over a full, swung dhol chaal, with a drum roll closing
         every four bars (short, longer, then a big dagga and tilli run before the loop), a soft bass and
         light plucked stabs on the back beats. */
      baisakhi: function () {
        var A1 = [["G5", 0.5], ["G5", 0.5], ["B5", 0.5], ["A5", 0.5], ["G5", 0.5], ["E5", 0.5], ["G5", 1]];
        var A2 = [["D5", 0.5], ["E5", 0.5], ["G5", 0.5], ["A5", 0.5], ["B5", 1], ["A5", 0.5], ["G5", 0.5]];
        var A3 = [["G5", 0.5], ["G5", 0.5], ["B5", 0.5], ["D6", 0.5], ["C6", 0.5], ["B5", 0.5], ["A5", 1]];
        var mel = [].concat(A1, A2, A3, [["G5", 0.5], ["F5", 0.5], ["E5", 0.5], ["D5", 0.5], ["G5", 1], [0, 1]],
          A1, A2, A3, [["B5", 0.5], ["A5", 0.5], ["G5", 0.5], ["F5", 0.5], ["G5", 1], [0, 1]],
          [["D6", 1], ["B5", 0.5], ["D6", 0.5], ["C6", 0.5], ["B5", 0.5], ["A5", 1]],
          [["B5", 0.5], ["A5", 0.5], ["G5", 0.5], ["A5", 0.5], ["B5", 1], ["G5", 1]],
          [["D6", 1], ["B5", 0.5], ["D6", 0.5], ["E6", 0.5], ["D6", 0.5], ["C6", 1]],
          [["B5", 0.5], ["A5", 0.5], ["G5", 0.5], ["E5", 0.5], ["G5", 1], [0, 1]]);
        var ev = line("tumbi", 0.15, mel);
        var roots = ["G2", "G2", "C3", "G2", "G2", "G2", "C3", "G2", "G2", "D3", "C3", "G2"];
        var STAB = { G2: ["B3", "D4"], C3: ["C4", "E4"], D3: ["D4", "F#4"] };
        /* the chaal, swung: BOOM (ta) ta | ta ta-ka boom | BOOM (ta) ta | ta ta-ka ta */
        var groove = [["dagga", 0, 0.24], ["tilli", 0.67, 0.1], ["tilli", 1, 0.15], ["tilli", 1.33, 0.05], ["dagga", 1.67, 0.14],
          ["dagga", 2, 0.2], ["tilli", 2.67, 0.1], ["tilli", 3, 0.15], ["tilli", 3.33, 0.05], ["tilli", 3.67, 0.1]];
        /* a roll: fast hits six to the beat from `from` to the bar's end, growing louder; every third a dagga when `deep` */
        var roll = function (at, from, deep, v0, v1) {
          var n = Math.round((4 - from) * 6);
          for (var k = 0; k < n; k++) {
            var v = v0 + (v1 - v0) * k / (n - 1);
            ev.push([at + from + k / 6, deep && k % 3 === 2 ? "dagga" : "tilli", 0, 0, deep && k % 3 === 2 ? v + 0.03 : v]);
          }
        };
        for (var bar = 0; bar < 12; bar++) {
          var at = bar * 4, r = roots[bar], end = bar === 3 ? 3 : bar === 7 || bar === 11 ? 2 : 4;
          ev.push([at, "bass", freq(r), 1.5, 0.1], [at + 1.67, "bass", freq(r), 1.2, 0.07], [at + 3, "bass", freq(r), 0.8, 0.06]);
          ev.push([at + 1, "pluck", freq(STAB[r][0]), 0.5, 0.05], [at + 1, "pluck", freq(STAB[r][1]), 0.5, 0.045],
            [at + 3, "pluck", freq(STAB[r][0]), 0.5, 0.05], [at + 3, "pluck", freq(STAB[r][1]), 0.5, 0.045]);
          for (var i = 0; i < groove.length; i++) {
            if (groove[i][1] < end) ev.push([at + groove[i][1], groove[i][0], 0, 0, groove[i][2]]);
          }
          if (bar === 3) roll(at, 3, false, 0.07, 0.17);
          if (bar === 7) { ev.push([at + 2, "dagga", 0, 0, 0.2]); roll(at, 2, false, 0.06, 0.2); }
          if (bar === 11) { ev.push([at + 2, "dagga", 0, 0, 0.22]); roll(at, 2, true, 0.07, 0.22); }
        }
        return { bpm: 104, beats: 48, events: ev };
      },
      /* Summer: a light C major glockenspiel tune, written for this site, over soft plucked arpeggios
         and a quiet bass. */
      summer: function () {
        var mel = [["G5", 1], ["E5", 0.5], ["F5", 0.5], ["A5", 1], ["G5", 1],
          ["D5", 0.5], ["E5", 0.5], ["G5", 1], ["C6", 2],
          ["A5", 1], ["G5", 0.5], ["E5", 0.5], ["F5", 1], ["A5", 1],
          ["G5", 3], [0, 1],
          ["C5", 0.5], ["D5", 0.5], ["E5", 1], ["G5", 0.5], ["E5", 0.5], ["D5", 1],
          ["E5", 0.5], ["F5", 0.5], ["A5", 1], ["G5", 0.5], ["F5", 0.5], ["E5", 1],
          ["D5", 1], ["E5", 0.5], ["G5", 0.5], ["A5", 1], ["B5", 1],
          ["C6", 2], ["G5", 1], [0, 1]];
        var ev = line("glock", 0.15, mel);
        var roots = ["C3", "A2", "F2", "G2", "C3", "F2", "G2", "C3"];
        var ARPS = { C3: ["E4", "G4", "C5", "G4"], A2: ["C4", "E4", "A4", "E4"], F2: ["F4", "A4", "C5", "A4"], G2: ["D4", "G4", "B4", "G4"] };
        for (var bar = 0; bar < 8; bar++) {
          var arp = ARPS[roots[bar]];
          ev.push([bar * 4, "bass", freq(roots[bar]), 3, 0.08]);
          for (var i = 0; i < 4; i++) ev.push([bar * 4 + i + 0.5, "pluck", freq(arp[i]), 0.5, 0.06]);
        }
        return { bpm: 96, beats: 32, events: ev };
      },
      /* Written for this site. It uses the five notes of raga Megh, a monsoon raga (Sa Re Ma Pa komal Ni,
         here on D: D E G A C): raindrop plucks whose held notes drip an echo, over a slow pad of open
         fifths and a quiet bass, changing every two bars (D, C, G, D, C, then G and A back to D). */
      monsoon: function () {
        var mel = [
          ["A4", 0.5], ["D5", 0.5], ["E5", 1], ["G5", 0.5], ["E5", 0.5], ["D5", 1], ["A4", 0.5], ["C5", 0.5], ["D5", 2], [0, 1],
          ["G4", 0.5], ["C5", 0.5], ["D5", 1], ["E5", 0.5], ["D5", 0.5], ["C5", 1], ["A4", 0.5], ["G4", 0.5], ["A4", 2], [0, 1],
          ["D5", 0.5], ["E5", 0.5], ["G5", 1], ["A5", 0.5], ["C6", 0.5], ["A5", 1], ["G5", 0.5], ["A5", 0.5], ["G5", 0.5], ["E5", 0.5], ["D5", 2],
          ["E5", 0.5], ["G5", 0.5], ["A5", 1], ["G5", 0.5], ["E5", 0.5], ["D5", 0.5], ["E5", 0.5], ["D5", 3], [0, 1],
          ["C6", 0.5], [0, 0.5], ["A5", 0.5], [0, 0.5], ["G5", 0.5], ["E5", 0.5], [0, 1], ["D6", 0.5], [0, 0.5], ["C6", 0.5], ["A5", 0.5], ["G5", 2],
          ["E5", 0.5], ["G5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 1], ["D5", 0.5], ["E5", 0.5], ["A4", 3], [0, 1]
        ];
        var ev = line("raindrop", 0.15, mel), n = ev.length;
        for (var i = 0; i < n; i++) {
          var e = ev[i];
          e[4] = e[2] > 1000 ? 0.13 : e[0] % 1 ? 0.14 : 0.16; // a lift on the beat, a touch softer up high
          // a held note drips twice: once more, then an octave up
          if (e[3] >= 2) ev.push([e[0] + 0.75, "raindrop", e[2], 0.5, 0.055], [e[0] + 1.5, "raindrop", e[2] * 2, 0.5, 0.035]);
        }
        // [bass root, bass fifth four beats later, pad low, pad high, beats]
        var chords = [["D3", "A2", "A3", "D4", 8], ["C3", "G2", "G3", "C4", 8], ["G2", "D3", "D3", "G3", 8], ["D3", "A2", "A3", "D4", 8],
          ["C3", "G2", "G3", "C4", 8], ["G2", "", "D3", "G3", 4], ["A2", "", "E3", "A3", 4]];
        for (var c = 0, at = 0; c < chords.length; c++) {
          var ch = chords[c];
          ev.push([at, "bass", freq(ch[0]), 4, 0.085], [at, "rainpad", freq(ch[2]), ch[4], 0.04], [at, "rainpad", freq(ch[3]), ch[4], 0.03]);
          if (ch[1]) ev.push([at + 4, "bass", freq(ch[1]), 4, 0.065]);
          at += ch[4];
        }
        return { bpm: 80, beats: 48, events: ev };
      },
      /* Independence Day: an original, dignified tune in raga Desh, written for this site (it is not
         "Vande Mataram" or any other song). Sa = C: going up C D F G B C (S R m P N S'), coming down
         C Bb A G F E D C (S' n D P m G R S). A flute melody over string-like pads on Sa-Pa and its
         neighbours, a bass on 1 and 3 and a soft march pulse: bass drum on 1, parade snare on 2 and 4.
         12 bars: a rising call that rests on Re, an answer that comes home to Sa, then a climb to the
         upper Re and a slow descent home. */
      independence: function () {
        var mel = [
          ["D5", 1], ["F5", 1], ["G5", 2],                               // R m P
          ["B5", 1.5], ["C6", 0.5], ["C6", 2],                            // N S'
          ["C6", 1], ["Bb5", 1], ["A5", 1], ["G5", 1],                    // S' n D P
          ["F5", 1], ["E5", 0.5], ["D5", 0.5], ["E5", 1], ["D5", 1],      // m G R G R
          ["B4", 0.5], ["C5", 0.5], ["D5", 1], ["F5", 1], ["G5", 1],      // N S R m P
          ["B5", 1], ["C6", 1], ["D6", 1.5], ["C6", 0.5],                 // N S' R' S'
          ["Bb5", 1], ["A5", 1], ["G5", 1], ["F5", 0.5], ["E5", 0.5],     // n D P m G
          ["D5", 1], ["E5", 0.5], ["D5", 0.5], ["C5", 2],                 // R G R S
          ["F5", 1], ["G5", 1], ["B5", 1], ["C6", 1],                     // m P N S'
          ["D6", 1.5], ["C6", 0.5], ["Bb5", 1], ["A5", 1],                // R' S' n D
          ["G5", 1.5], ["F5", 0.5], ["E5", 1], ["D5", 1],                 // P m G R
          ["B4", 1], ["C5", 3]                                            // N S
        ];
        var ev = line("flute", 0.16, mel);
        // a touch more on the downbeats and on the high notes of each phrase, softer between beats
        for (var i = 0; i < ev.length; i++) {
          var e = ev[i];
          e[4] = e[0] % 4 === 0 ? 0.18 : e[0] % 1 ? 0.13 : 0.16;
          if (e[2] > 1100) e[4] = 0.17;
        }
        // a pad of two notes every two bars, and the bass on 1 and 3: | C | F | C | G | C | F | G | C | ... |
        var pads = [["C3", "G3"], ["F3", "C4"], ["C3", "G3"], ["G2", "D3"], ["F3", "C4"], ["C3", "G3"]];
        var roots = ["C3", "C3", "F2", "F2", "C3", "C3", "G2", "D3", "C3", "G2", "F2", "F2",
          "G2", "G2", "C3", "C3", "F2", "C3", "D3", "G2", "G2", "D3", "C3", "C3"];
        for (var p = 0; p < pads.length; p++) {
          ev.push([p * 8, "deshpad", freq(pads[p][0]), 8, 0.05], [p * 8, "deshpad", freq(pads[p][1]), 8, 0.035]);
        }
        for (var h = 0; h < roots.length; h++) ev.push([h * 2, "bass", freq(roots[h]), 1.6, h % 2 ? 0.07 : 0.095]);
        for (var bar = 0; bar < 12; bar++) {
          var b0 = bar * 4;
          ev.push([b0, "ge", 0, 0, 0.12], [b0 + 1, "parade", 0, 0, 0.05], [b0 + 3, "parade", 0, 0, 0.055]);
          // a short roll into the next phrase at the end of bars 4, 8 and 12
          if (bar % 4 === 3) ev.push([b0 + 3.5, "parade", 0, 0, 0.035], [b0 + 3.75, "parade", 0, 0, 0.045]);
          else ev.push([b0 + 2, "ge", 0, 0, 0.06]);
        }
        return { bpm: 88, beats: 48, events: ev };
      },
      onam: function () {
        /* Written for this site: a Madhyamavati-like scale on G (G A C D F) with a 3+3+2 lilt, on a plucked
           string over a soft bass, a light drum (low strokes and chenda taps) and ilathalam on beats 1 and 3. */
        var mel = [
          ["G4", 1.5], ["A4", 1.5], ["C5", 1], ["D5", 1], ["C5", 0.5], ["A4", 0.5], ["G4", 2],
          ["F4", 1.5], ["G4", 1.5], ["A4", 1], ["C5", 1], ["A4", 0.5], ["G4", 0.5], ["F4", 1], ["D4", 1],
          ["C5", 1.5], ["D5", 1.5], ["F5", 1], ["G5", 1], ["F5", 0.5], ["D5", 0.5], ["C5", 2],
          ["D5", 1], ["C5", 0.5], ["A4", 0.5], ["C5", 1], ["A4", 1], ["G4", 3], [0, 1]
        ];
        var ev = line("pluck", 0.17, mel);
        var roots = ["G2", "G2", "F2", "D3", "C3", "C3", "D3", "G2"];
        for (var bar = 0; bar < 8; bar++) {
          var b = bar * 4, root = freq(roots[bar]);
          ev.push([b, "bass", root, 1.5, 0.1], [b + 1.5, "bass", root, 1.5, 0.07]);
          ev.push([b, "dha", 0, 0, 0.2], [b + 1.5, "ge", 0, 0, 0.14], [b + 3, "chenda", 0, 0, 0.11], [b + 3.5, "chenda", 0, 0, 0.06]);
          ev.push([b, "ilathalam", freq("G6"), 0, 0.03], [b + 2, "ilathalam", freq("G6"), 0, 0.02]);
          if (bar % 4 === 3) ev.push([b + 2.5, "chenda", 0, 0, 0.05], [b + 3.25, "chenda", 0, 0, 0.05]); // a small fill
        }
        return { bpm: 96, beats: 32, events: ev };
      },
      /* Navratri: an energetic dandiya tune written for this site, in D with a flat seventh now and then
         (D E F# G A B C, a Khamaj-like colour). At 108 beats a minute each beat is a group of three
         pulses, so a bar of two beats is the lilting 3+3 six-pulse cycle. A reedy lead in four phrases
         (the hook, its answer, a higher turn and a close), stick clicks on every beat, a dhol groove with a
         roll every eight bars (a half-bar one, then a full bar before the loop), a bass and light plucks. */
      navratri: function () {
        var P = 1 / 3;
        var mel = [
          ["A4", 2], ["D5", 1], ["F#5", 2], ["E5", 1], ["D5", 2], ["E5", 1], ["F#5", 3],
          ["G5", 2], ["F#5", 1], ["E5", 2], ["D5", 1], ["E5", 3], ["A4", 2], [0, 1],
          ["A4", 2], ["D5", 1], ["F#5", 2], ["E5", 1], ["D5", 2], ["E5", 1], ["F#5", 1], ["G5", 1], ["A5", 1],
          ["B5", 2], ["A5", 1], ["G5", 2], ["E5", 1], ["D5", 4], [0, 2],
          ["A5", 2], ["A5", 1], ["B5", 2], ["A5", 1], ["G5", 2], ["A5", 1], ["F#5", 3],
          ["G5", 2], ["G5", 1], ["A5", 2], ["G5", 1], ["F#5", 2], ["G5", 1], ["E5", 3],
          ["F#5", 1], ["G5", 1], ["A5", 1], ["C6", 2], ["B5", 1], ["A5", 2], ["G5", 1], ["F#5", 2], ["E5", 1],
          ["D5", 2], ["E5", 1], ["F#5", 2], ["E5", 1], ["D5", 3], [0, 3]];
        for (var k = 0; k < mel.length; k++) mel[k] = [mel[k][0], mel[k][1] * P];
        var ev = line("dnreed", 0.14, mel);
        var roots = ["D3", "D3", "G2", "A2", "D3", "D3", "G2", "D3", "D3", "D3", "C3", "A2", "D3", "A2", "G2", "D3"];
        var CHORD = { D3: ["F#4", "A4"], G2: ["B3", "D4"], A2: ["C#4", "E4"], C3: ["E4", "G4"] };
        /* the dhol over six pulses: DHA na ge | dha na ge, and a light lead-in between the sixth and the next one */
        var groove = [["dha", 0, 0.24], ["na", 1, 0.07], ["ge", 2, 0.13], ["dha", 3, 0.18], ["na", 4, 0.07], ["ge", 5, 0.1], ["na", 5.5, 0.05]];
        /* a roll: strokes on every half pulse from pulse `from` to the end of the bar, growing louder */
        var roll = function (b0, from, v0, v1) {
          var n = (6 - from) * 2;
          for (var j = 0; j < n; j++) {
            var v = v0 + (v1 - v0) * j / (n - 1);
            ev.push([b0 + (from + j / 2) * P, j % 4 === 0 ? "dha" : j % 2 ? "na" : "ge", 0, 0, j % 4 === 0 ? v + 0.03 : v]);
          }
        };
        for (var bar = 0; bar < 16; bar++) {
          var b0 = bar * 2, f = freq(roots[bar]), ch = CHORD[roots[bar]];
          ev.push([b0, "bass", f, 1, 0.1], [b0 + 1, "bass", f * 1.5, 0.6, 0.06], [b0 + 5 * P, "bass", f, P, 0.045]);
          ev.push([b0 + P, "pluck", freq(ch[0]), P, 0.035], [b0 + 2 * P, "pluck", freq(ch[1]), P, 0.03],
            [b0 + 4 * P, "pluck", freq(ch[0]), P, 0.035], [b0 + 5 * P, "pluck", freq(ch[1]), P, 0.03]);
          // the sticks on both beats of every bar; in the second half an extra click lifts the sixth pulse
          ev.push([b0, "dnclick", 0, 0, 0.11], [b0 + 1, "dnclick", 0, 0, 0.09]);
          if (bar >= 8) ev.push([b0 + 5 * P, "dnclick", 0, 0, 0.08]);
          else if (bar % 2) ev.push([b0 + 5 * P, "taali", 0, 0, 0.06]);
          var end = bar === 7 ? 3 : bar === 15 ? 1 : 6;
          for (var i = 0; i < groove.length; i++) if (groove[i][1] < end) ev.push([b0 + groove[i][1] * P, groove[i][0], 0, 0, groove[i][2]]);
          if (bar === 7) roll(b0, 3, 0.06, 0.18);
          if (bar === 15) roll(b0, 1, 0.05, 0.21);
        }
        return { bpm: 108, beats: 32, events: ev };
      },
      autumn: function () {
        /* A slow waltz in G major (3/4, 16 bars), written for this site: a plucked tune over a soft bass
           and felt-key chords. */
        var mel = [["G4", 2], ["A4", 0.5], ["B4", 0.5], ["E5", 2], ["D5", 1], ["B4", 1.5], ["C5", 0.5], ["B4", 1], ["A4", 3],
          ["G4", 2], ["A4", 0.5], ["B4", 0.5], ["G5", 2], ["E5", 1], ["D5", 1.5], ["C5", 0.5], ["A4", 1], ["F#4", 3],
          ["B4", 0.5], ["C5", 0.5], ["D5", 1], ["E5", 1], ["G5", 1.5], ["E5", 0.5], ["C5", 1], ["D5", 2], ["B4", 1], ["A4", 1.5], ["B4", 0.5], ["A4", 1],
          ["E5", 1.5], ["D5", 0.5], ["C5", 1], ["B4", 1], ["C5", 1], ["A4", 1], ["G4", 3], [0, 1], ["D4", 1], ["F#4", 1]];
        var ev = line("pluck", 0.16, mel);
        for (var i = 0; i < ev.length; i++) if (ev[i][0] % 3 === 0) ev[i][4] = 0.18; // lean on each bar's first beat
        /* one chord a bar: the bass on beat 1, then two felt-key notes rising on beats 2 and 3 */
        var bars = [["G2", "B3", "D4"], ["C3", "G3", "E4"], ["E3", "B3", "E4"], ["D3", "A3", "F#4"],
          ["G2", "B3", "D4"], ["C3", "G3", "E4"], ["A2", "C4", "E4"], ["D3", "A3", "D4"],
          ["E3", "B3", "E4"], ["C3", "G3", "E4"], ["G2", "B3", "D4"], ["D3", "A3", "F#4"],
          ["C3", "G3", "E4"], ["D3", "A3", "C4"], ["G2", "B3", "D4"], ["D3", "A3", "C4"]];
        for (var b = 0; b < bars.length; b++) {
          ev.push([b * 3, "bass", freq(bars[b][0]), 3, 0.09],
            [b * 3 + 1, "feltkey", freq(bars[b][1]), 1, 0.055],
            [b * 3 + 2, "feltkey", freq(bars[b][2]), 1, 0.05]);
        }
        return { bpm: 84, beats: 48, events: ev };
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
