/* PANEL PANIC! — comic art kit. Every visual is hand-drawn SVG generated
   here: halftone dot screens, speed lines, jagged SFX bursts, the hero,
   a rotating roster of five original rival duelists and the card faces.
   The same markup renders in the browser and in the exported screenshots,
   so what judges see is what players get. */
(function (root) {
  'use strict';
  var Cards = root.PanelPanic.cards;
  var INK = '#16130e', PAPER = '#fff6e0';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function text(x, y, str, size, fill, anchor, weight, extra) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + (fill || INK) +
      '" text-anchor="' + (anchor || 'middle') + '" font-weight="' + (weight || 900) +
      '" font-family="\'DejaVu Sans\', Arial, Helvetica, sans-serif" ' + (extra || '') + '>' + esc(str) + '</text>';
  }

  function defs() {
    return '<defs>' +
      '<pattern id="dots-red" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="3" fill="#e63946" opacity="0.35"/></pattern>' +
      '<pattern id="dots-teal" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="3" fill="#0096a6" opacity="0.35"/></pattern>' +
      '<pattern id="dots-ink" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.4" fill="#16130e" opacity="0.16"/></pattern>' +
      '<pattern id="dots-yellow" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3.6" fill="#f4a900" opacity="0.4"/></pattern>' +
      '<pattern id="dots-green" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="3" fill="#2e9e4f" opacity="0.35"/></pattern>' +
      '<pattern id="dots-pink" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="3" fill="#e75480" opacity="0.38"/></pattern>' +
      '<pattern id="dots-purple" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="3" fill="#7b2d8b" opacity="0.35"/></pattern>' +
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="0.55" stop-color="#fff6e0"/><stop offset="1" stop-color="#ffd9c2"/></linearGradient>' +
      '</defs>';
  }

  /* Jagged starburst polygon (the classic comic impact shape). */
  function burstPoints(cx, cy, rOuter, rInner, spikes, rot) {
    var pts = [];
    for (var i = 0; i < spikes * 2; i++) {
      var r = i % 2 === 0 ? rOuter : rInner;
      var a = (Math.PI * i / spikes) + (rot || 0);
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  function sfxBurst(cx, cy, r, word, fill, textFill, rot, size) {
    return '<g transform="rotate(' + (rot || -8) + ' ' + cx + ' ' + cy + ')">' +
      '<polygon points="' + burstPoints(cx, cy, r, r * 0.72, 12, 0.2) + '" fill="' + fill +
      '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      text(cx, cy + size * 0.36, word, size, textFill || '#fff', 'middle', 900,
        'stroke="' + INK + '" stroke-width="1.5" paint-order="stroke" letter-spacing="1"') + '</g>';
  }

  /* Radiating speed lines from a focal point, clipped by the caller. */
  function speedLines(cx, cy, r0, r1, count, color, opacity) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var a = (Math.PI * 2 * i / count) + (i % 3) * 0.05;
      var w = 2 + (i % 4);
      out += '<line x1="' + (cx + r0 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r0 * Math.sin(a)).toFixed(1) +
        '" x2="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r1 * Math.sin(a)).toFixed(1) +
        '" stroke="' + color + '" stroke-width="' + w + '" opacity="' + opacity + '"/>';
    }
    return out;
  }

  function panel(x, y, w, h, fill, rot) {
    var g = '<rect x="' + (x + 7) + '" y="' + (y + 7) + '" width="' + w + '" height="' + h + '" fill="' + INK + '"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill +
      '" stroke="' + INK + '" stroke-width="5"/>';
    return rot ? '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + g + '</g>' : g;
  }

  /* ---- Original duelists, drawn as bold busts inside a w×h box ---- */
  function pip(x, y, w, h) {
    var cx = x + w / 2, s = w / 120;
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#dots-yellow)"/>' +
      speedLines(cx, y + h * 0.45, w * 0.34, w * 0.72, 18, '#e63946', 0.35) +
      /* scarf + jacket */
      '<path d="M' + (cx - 42 * s) + ' ' + (y + h) + ' L' + (cx - 30 * s) + ' ' + (y + h * 0.72) +
        ' L' + (cx + 30 * s) + ' ' + (y + h * 0.72) + ' L' + (cx + 42 * s) + ' ' + (y + h) + ' Z" fill="#1d6fb8" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M' + (cx - 26 * s) + ' ' + (y + h * 0.7) + ' L' + cx + ' ' + (y + h * 0.86) + ' L' + (cx + 26 * s) + ' ' + (y + h * 0.7) +
        ' L' + (cx + 18 * s) + ' ' + (y + h * 0.62) + ' L' + (cx - 18 * s) + ' ' + (y + h * 0.62) + ' Z" fill="#e63946" stroke="' + INK + '" stroke-width="4"/>' +
      /* face */
      '<ellipse cx="' + cx + '" cy="' + (y + h * 0.42) + '" rx="' + 30 * s + '" ry="' + 34 * s + '" fill="#ffd9b3" stroke="' + INK + '" stroke-width="4"/>' +
      /* spiky hair */
      '<path d="M' + (cx - 32 * s) + ' ' + (y + h * 0.4) + ' L' + (cx - 38 * s) + ' ' + (y + h * 0.12) + ' L' + (cx - 18 * s) + ' ' + (y + h * 0.26) +
        ' L' + (cx - 10 * s) + ' ' + (y + h * 0.02) + ' L' + (cx + 2 * s) + ' ' + (y + h * 0.22) + ' L' + (cx + 16 * s) + ' ' + (y + h * 0.04) +
        ' L' + (cx + 22 * s) + ' ' + (y + h * 0.24) + ' L' + (cx + 38 * s) + ' ' + (y + h * 0.16) + ' L' + (cx + 32 * s) + ' ' + (y + h * 0.42) +
        ' L' + (cx + 14 * s) + ' ' + (y + h * 0.3) + ' L' + cx + ' ' + (y + h * 0.38) + ' L' + (cx - 16 * s) + ' ' + (y + h * 0.3) + ' Z" fill="' + INK + '"/>' +
      /* determined eyes + grin */
      '<path d="M' + (cx - 20 * s) + ' ' + (y + h * 0.42) + ' L' + (cx - 6 * s) + ' ' + (y + h * 0.46) + '" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M' + (cx + 20 * s) + ' ' + (y + h * 0.42) + ' L' + (cx + 6 * s) + ' ' + (y + h * 0.46) + '" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="' + (cx - 12 * s) + '" cy="' + (y + h * 0.5) + '" r="' + 3.4 * s + '" fill="' + INK + '"/>' +
      '<circle cx="' + (cx + 12 * s) + '" cy="' + (y + h * 0.5) + '" r="' + 3.4 * s + '" fill="' + INK + '"/>' +
      '<path d="M' + (cx - 11 * s) + ' ' + (y + h * 0.6) + ' Q' + cx + ' ' + (y + h * 0.7) + ' ' + (cx + 13 * s) + ' ' + (y + h * 0.58) +
        '" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '</g>';
  }

  function halftone(x, y, w, h) {
    var cx = x + w / 2, s = w / 120;
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#dots-red)"/>' +
      speedLines(cx, y + h * 0.45, w * 0.34, w * 0.72, 18, '#7b2d8b', 0.3) +
      /* gown collar */
      '<path d="M' + (cx - 44 * s) + ' ' + (y + h) + ' L' + (cx - 28 * s) + ' ' + (y + h * 0.7) + ' L' + cx + ' ' + (y + h * 0.84) +
        ' L' + (cx + 28 * s) + ' ' + (y + h * 0.7) + ' L' + (cx + 44 * s) + ' ' + (y + h) + ' Z" fill="#7b2d8b" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="' + cx + '" cy="' + (y + h * 0.82) + '" r="' + 7 * s + '" fill="#ffc300" stroke="' + INK + '" stroke-width="3"/>' +
      /* face */
      '<ellipse cx="' + cx + '" cy="' + (y + h * 0.42) + '" rx="' + 28 * s + '" ry="' + 34 * s + '" fill="#ffe3c2" stroke="' + INK + '" stroke-width="4"/>' +
      /* hair sweep + bun */
      '<circle cx="' + (cx + 26 * s) + '" cy="' + (y + h * 0.1) + '" r="' + 15 * s + '" fill="#2b1055" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M' + (cx - 30 * s) + ' ' + (y + h * 0.46) + ' Q' + (cx - 36 * s) + ' ' + (y + h * 0.06) + ' ' + cx + ' ' + (y + h * 0.05) +
        ' Q' + (cx + 36 * s) + ' ' + (y + h * 0.06) + ' ' + (cx + 30 * s) + ' ' + (y + h * 0.46) +
        ' Q' + (cx + 22 * s) + ' ' + (y + h * 0.24) + ' ' + (cx + 4 * s) + ' ' + (y + h * 0.3) +
        ' Q' + (cx - 18 * s) + ' ' + (y + h * 0.36) + ' ' + (cx - 30 * s) + ' ' + (y + h * 0.46) + ' Z" fill="#2b1055"/>' +
      /* domino mask */
      '<path d="M' + (cx - 27 * s) + ' ' + (y + h * 0.42) + ' Q' + cx + ' ' + (y + h * 0.34) + ' ' + (cx + 27 * s) + ' ' + (y + h * 0.42) +
        ' Q' + (cx + 24 * s) + ' ' + (y + h * 0.56) + ' ' + (cx + 10 * s) + ' ' + (y + h * 0.52) +
        ' Q' + cx + ' ' + (y + h * 0.58) + ' ' + (cx - 10 * s) + ' ' + (y + h * 0.52) +
        ' Q' + (cx - 24 * s) + ' ' + (y + h * 0.56) + ' ' + (cx - 27 * s) + ' ' + (y + h * 0.42) + ' Z" fill="#16130e"/>' +
      '<ellipse cx="' + (cx - 13 * s) + '" cy="' + (y + h * 0.46) + '" rx="' + 6 * s + '" ry="' + 3.6 * s + '" fill="#fff"/>' +
      '<ellipse cx="' + (cx + 13 * s) + '" cy="' + (y + h * 0.46) + '" rx="' + 6 * s + '" ry="' + 3.6 * s + '" fill="#fff"/>' +
      '<circle cx="' + (cx - 13 * s) + '" cy="' + (y + h * 0.46) + '" r="' + 2.4 * s + '" fill="' + INK + '"/>' +
      '<circle cx="' + (cx + 13 * s) + '" cy="' + (y + h * 0.46) + '" r="' + 2.4 * s + '" fill="' + INK + '"/>' +
      /* smirk + beauty mark */
      '<path d="M' + (cx - 9 * s) + ' ' + (y + h * 0.64) + ' Q' + (cx + 4 * s) + ' ' + (y + h * 0.7) + ' ' + (cx + 13 * s) + ' ' + (y + h * 0.6) +
        '" fill="none" stroke="#c21847" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="' + (cx + 17 * s) + '" cy="' + (y + h * 0.58) + '" r="' + 2.2 * s + '" fill="' + INK + '"/>' +
      '</g>';
  }

  /* Captain Crosshatch — ink-sea pirate: tricorn, eyepatch, beard. */
  function crosshatch(x, y, w, h) {
    var cx = x + w / 2, s = w / 120;
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#dots-teal)"/>' +
      speedLines(cx, y + h * 0.45, w * 0.34, w * 0.72, 18, '#14365e', 0.3) +
      /* navy coat, shirt V, gold braid */
      '<path d="M' + (cx - 46 * s) + ' ' + (y + h) + ' L' + (cx - 30 * s) + ' ' + (y + h * 0.7) + ' L' + (cx + 30 * s) + ' ' + (y + h * 0.7) +
        ' L' + (cx + 46 * s) + ' ' + (y + h) + ' Z" fill="#14365e" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M' + (cx - 16 * s) + ' ' + (y + h * 0.7) + ' L' + cx + ' ' + (y + h * 0.92) + ' L' + (cx + 16 * s) + ' ' + (y + h * 0.7) +
        ' L' + (cx + 8 * s) + ' ' + (y + h * 0.66) + ' L' + (cx - 8 * s) + ' ' + (y + h * 0.66) + ' Z" fill="#fff6e0" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<path d="M' + (cx - 30 * s) + ' ' + (y + h * 0.74) + ' L' + (cx - 18 * s) + ' ' + (y + h * 0.98) +
        ' M' + (cx + 30 * s) + ' ' + (y + h * 0.74) + ' L' + (cx + 18 * s) + ' ' + (y + h * 0.98) +
        '" stroke="#ffc300" stroke-width="' + 4 * s + '" fill="none"/>' +
      /* beard mass behind the jaw */
      '<path d="M' + (cx - 34 * s) + ' ' + (y + h * 0.38) + ' Q' + (cx - 40 * s) + ' ' + (y + h * 0.78) + ' ' + cx + ' ' + (y + h * 0.8) +
        ' Q' + (cx + 40 * s) + ' ' + (y + h * 0.78) + ' ' + (cx + 34 * s) + ' ' + (y + h * 0.38) +
        ' Q' + (cx + 20 * s) + ' ' + (y + h * 0.58) + ' ' + cx + ' ' + (y + h * 0.6) +
        ' Q' + (cx - 20 * s) + ' ' + (y + h * 0.58) + ' ' + (cx - 34 * s) + ' ' + (y + h * 0.38) + ' Z" fill="#5b3a29" stroke="' + INK + '" stroke-width="4"/>' +
      /* face */
      '<ellipse cx="' + cx + '" cy="' + (y + h * 0.42) + '" rx="' + 29 * s + '" ry="' + 33 * s + '" fill="#f2b183" stroke="' + INK + '" stroke-width="4"/>' +
      /* tricorn hat with gold anchor */
      '<path d="M' + (cx - 26 * s) + ' ' + (y + h * 0.3) + ' Q' + (cx - 24 * s) + ' ' + (y + h * 0.02) + ' ' + cx + ' ' + (y + h * 0.02) +
        ' Q' + (cx + 24 * s) + ' ' + (y + h * 0.02) + ' ' + (cx + 26 * s) + ' ' + (y + h * 0.3) + ' Z" fill="#221d16" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M' + (cx - 48 * s) + ' ' + (y + h * 0.34) + ' Q' + cx + ' ' + (y + h * 0.18) + ' ' + (cx + 48 * s) + ' ' + (y + h * 0.34) +
        ' Q' + cx + ' ' + (y + h * 0.44) + ' ' + (cx - 48 * s) + ' ' + (y + h * 0.34) + ' Z" fill="#221d16" stroke="#ffc300" stroke-width="' + 3.5 * s + '"/>' +
      '<g stroke="#ffc300" stroke-width="' + 3.4 * s + '" fill="none" stroke-linecap="round">' +
      '<circle cx="' + cx + '" cy="' + (y + h * 0.1) + '" r="' + 4 * s + '"/>' +
      '<path d="M' + cx + ' ' + (y + h * 0.13) + ' L' + cx + ' ' + (y + h * 0.26) +
      ' M' + (cx - 7 * s) + ' ' + (y + h * 0.17) + ' L' + (cx + 7 * s) + ' ' + (y + h * 0.17) +
      ' M' + (cx - 10 * s) + ' ' + (y + h * 0.2) + ' Q' + cx + ' ' + (y + h * 0.3) + ' ' + (cx + 10 * s) + ' ' + (y + h * 0.2) + '"/></g>' +
      /* eyepatch + strap, good eye, scar */
      '<path d="M' + (cx - 30 * s) + ' ' + (y + h * 0.34) + ' L' + (cx + 28 * s) + ' ' + (y + h * 0.52) + '" stroke="' + INK + '" stroke-width="' + 5 * s + '"/>' +
      '<circle cx="' + (cx - 13 * s) + '" cy="' + (y + h * 0.47) + '" r="' + 11 * s + '" fill="#16130e" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M' + (cx + 5 * s) + ' ' + (y + h * 0.42) + ' L' + (cx + 21 * s) + ' ' + (y + h * 0.4) + '" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="' + (cx + 13 * s) + '" cy="' + (y + h * 0.48) + '" r="' + 3.6 * s + '" fill="' + INK + '"/>' +
      '<path d="M' + (cx + 20 * s) + ' ' + (y + h * 0.54) + ' L' + (cx + 25 * s) + ' ' + (y + h * 0.62) + '" stroke="#c21847" stroke-width="' + 3 * s + '" stroke-linecap="round"/>' +
      /* toothy grin in the beard + gold earring */
      '<ellipse cx="' + cx + '" cy="' + (y + h * 0.655) + '" rx="' + 13 * s + '" ry="' + 6 * s + '" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M' + (cx - 13 * s) + ' ' + (y + h * 0.655) + ' L' + (cx + 13 * s) + ' ' + (y + h * 0.655) + '" stroke="' + INK + '" stroke-width="' + 2.2 * s + '"/>' +
      '<circle cx="' + (cx - 33 * s) + '" cy="' + (y + h * 0.56) + '" r="' + 6 * s + '" fill="none" stroke="#ffc300" stroke-width="' + 3.5 * s + '"/>' +
      '</g>';
  }

  /* Dr. Doodle — mad margin scientist: goggles, wild hair, lab coat. */
  function doodle(x, y, w, h) {
    var cx = x + w / 2, s = w / 120;
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#dots-green)"/>' +
      speedLines(cx, y + h * 0.45, w * 0.34, w * 0.72, 18, '#2e9e4f', 0.3) +
      /* lab coat + shirt + bowtie */
      '<path d="M' + (cx - 46 * s) + ' ' + (y + h) + ' L' + (cx - 30 * s) + ' ' + (y + h * 0.7) + ' L' + (cx + 30 * s) + ' ' + (y + h * 0.7) +
        ' L' + (cx + 46 * s) + ' ' + (y + h) + ' Z" fill="#f4f1e6" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M' + (cx - 15 * s) + ' ' + (y + h * 0.7) + ' L' + cx + ' ' + (y + h) + ' L' + (cx + 15 * s) + ' ' + (y + h * 0.7) +
        ' L' + (cx + 7 * s) + ' ' + (y + h * 0.66) + ' L' + (cx - 7 * s) + ' ' + (y + h * 0.66) + ' Z" fill="#2e9e4f" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<polygon points="' + (cx - 3 * s) + ',' + (y + h * 0.72) + ' ' + (cx - 18 * s) + ',' + (y + h * 0.66) + ' ' + (cx - 18 * s) + ',' + (y + h * 0.78) +
        '" fill="#e63946" stroke="' + INK + '" stroke-width="3"/>' +
      '<polygon points="' + (cx + 3 * s) + ',' + (y + h * 0.72) + ' ' + (cx + 18 * s) + ',' + (y + h * 0.66) + ' ' + (cx + 18 * s) + ',' + (y + h * 0.78) +
        '" fill="#e63946" stroke="' + INK + '" stroke-width="3"/>' +
      '<rect x="' + (cx + 22 * s) + '" y="' + (y + h * 0.84) + '" width="' + 16 * s + '" height="' + 12 * s + '" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M' + (cx + 27 * s) + ' ' + (y + h * 0.84) + ' L' + (cx + 27 * s) + ' ' + (y + h * 0.78) +
      ' M' + (cx + 33 * s) + ' ' + (y + h * 0.84) + ' L' + (cx + 33 * s) + ' ' + (y + h * 0.79) + '" stroke="#e63946" stroke-width="' + 3.4 * s + '"/>' +
      /* face */
      '<ellipse cx="' + cx + '" cy="' + (y + h * 0.42) + '" rx="' + 28 * s + '" ry="' + 34 * s + '" fill="#d9e6a3" stroke="' + INK + '" stroke-width="4"/>' +
      /* wild hair spikes */
      '<path d="M' + (cx - 30 * s) + ' ' + (y + h * 0.44) + ' L' + (cx - 46 * s) + ' ' + (y + h * 0.3) + ' L' + (cx - 32 * s) + ' ' + (y + h * 0.28) +
        ' L' + (cx - 42 * s) + ' ' + (y + h * 0.1) + ' L' + (cx - 24 * s) + ' ' + (y + h * 0.18) + ' L' + (cx - 22 * s) + ' ' + (y + h * 0.0) +
        ' L' + (cx - 8 * s) + ' ' + (y + h * 0.14) + ' L' + (cx + 2 * s) + ' ' + (y + h * 0.0) + ' L' + (cx + 10 * s) + ' ' + (y + h * 0.15) +
        ' L' + (cx + 26 * s) + ' ' + (y + h * 0.04) + ' L' + (cx + 28 * s) + ' ' + (y + h * 0.2) + ' L' + (cx + 44 * s) + ' ' + (y + h * 0.14) +
        ' L' + (cx + 34 * s) + ' ' + (y + h * 0.3) + ' L' + (cx + 46 * s) + ' ' + (y + h * 0.4) + ' L' + (cx + 30 * s) + ' ' + (y + h * 0.44) +
        ' Q' + cx + ' ' + (y + h * 0.26) + ' ' + (cx - 30 * s) + ' ' + (y + h * 0.44) + ' Z" fill="#e8e4d8" stroke="' + INK + '" stroke-width="3.5"/>' +
      /* pencil behind one ear */
      '<g transform="rotate(24 ' + (cx + 32 * s) + ' ' + (y + h * 0.4) + ')">' +
      '<rect x="' + (cx + 29 * s) + '" y="' + (y + h * 0.26) + '" width="' + 6 * s + '" height="' + 30 * s + '" fill="#ffc300" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<polygon points="' + (cx + 29 * s) + ',' + (y + h * 0.26) + ' ' + (cx + 35 * s) + ',' + (y + h * 0.26) + ' ' + (cx + 32 * s) + ',' + (y + h * 0.2) +
        '" fill="#ffd9b3" stroke="' + INK + '" stroke-width="2.5"/></g>' +
      /* goggles */
      '<path d="M' + (cx - 30 * s) + ' ' + (y + h * 0.44) + ' L' + (cx + 30 * s) + ' ' + (y + h * 0.44) + '" stroke="#8a5a12" stroke-width="' + 6 * s + '"/>' +
      '<circle cx="' + (cx - 14 * s) + '" cy="' + (y + h * 0.45) + '" r="' + 13 * s + '" fill="#bfe8ef" stroke="#8a5a12" stroke-width="' + 5 * s + '"/>' +
      '<circle cx="' + (cx + 14 * s) + '" cy="' + (y + h * 0.45) + '" r="' + 13 * s + '" fill="#bfe8ef" stroke="#8a5a12" stroke-width="' + 5 * s + '"/>' +
      '<circle cx="' + (cx - 14 * s) + '" cy="' + (y + h * 0.46) + '" r="' + 3.4 * s + '" fill="' + INK + '"/>' +
      '<circle cx="' + (cx + 14 * s) + '" cy="' + (y + h * 0.46) + '" r="' + 3.4 * s + '" fill="' + INK + '"/>' +
      '<path d="M' + (cx - 20 * s) + ' ' + (y + h * 0.38) + ' L' + (cx - 12 * s) + ' ' + (y + h * 0.42) +
      ' M' + (cx + 8 * s) + ' ' + (y + h * 0.42) + ' L' + (cx + 16 * s) + ' ' + (y + h * 0.38) + '" stroke="#fff" stroke-width="' + 3 * s + '" stroke-linecap="round"/>' +
      /* manic grin */
      '<path d="M' + (cx - 14 * s) + ' ' + (y + h * 0.62) + ' Q' + cx + ' ' + (y + h * 0.74) + ' ' + (cx + 15 * s) + ' ' + (y + h * 0.6) +
        ' Q' + cx + ' ' + (y + h * 0.66) + ' ' + (cx - 14 * s) + ' ' + (y + h * 0.62) + ' Z" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<path d="M' + (cx - 5 * s) + ' ' + (y + h * 0.65) + ' L' + (cx - 5 * s) + ' ' + (y + h * 0.69) +
      ' M' + (cx + 4 * s) + ' ' + (y + h * 0.65) + ' L' + (cx + 4 * s) + ' ' + (y + h * 0.68) + '" stroke="' + INK + '" stroke-width="' + 2.4 * s + '"/>' +
      '</g>';
  }

  /* Baron von Blot — living inkstain: blob body, one huge eye, crown. */
  function blot(x, y, w, h) {
    var cx = x + w / 2, s = w / 120;
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#dots-purple)"/>' +
      speedLines(cx, y + h * 0.45, w * 0.36, w * 0.74, 18, '#3b2d8f', 0.32) +
      /* purple cape */
      '<path d="M' + (cx - 48 * s) + ' ' + (y + h) + ' L' + (cx - 34 * s) + ' ' + (y + h * 0.66) + ' L' + (cx + 34 * s) + ' ' + (y + h * 0.66) +
        ' L' + (cx + 48 * s) + ' ' + (y + h) + ' Z" fill="#4a1857" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="' + cx + '" cy="' + (y + h * 0.78) + '" r="' + 8 * s + '" fill="#ffc300" stroke="' + INK + '" stroke-width="3"/>' +
      /* ink blob body with drips */
      '<path d="M' + cx + ' ' + (y + h * 0.08) +
        ' C' + (cx + 30 * s) + ' ' + (y + h * 0.08) + ' ' + (cx + 40 * s) + ' ' + (y + h * 0.3) + ' ' + (cx + 38 * s) + ' ' + (y + h * 0.5) +
        ' C' + (cx + 37 * s) + ' ' + (y + h * 0.62) + ' ' + (cx + 30 * s) + ' ' + (y + h * 0.66) + ' ' + (cx + 26 * s) + ' ' + (y + h * 0.6) +
        ' C' + (cx + 24 * s) + ' ' + (y + h * 0.72) + ' ' + (cx + 14 * s) + ' ' + (y + h * 0.74) + ' ' + (cx + 12 * s) + ' ' + (y + h * 0.64) +
        ' C' + (cx + 8 * s) + ' ' + (y + h * 0.76) + ' ' + (cx - 2 * s) + ' ' + (y + h * 0.76) + ' ' + (cx - 4 * s) + ' ' + (y + h * 0.65) +
        ' C' + (cx - 10 * s) + ' ' + (y + h * 0.74) + ' ' + (cx - 20 * s) + ' ' + (y + h * 0.72) + ' ' + (cx - 22 * s) + ' ' + (y + h * 0.61) +
        ' C' + (cx - 30 * s) + ' ' + (y + h * 0.66) + ' ' + (cx - 38 * s) + ' ' + (y + h * 0.6) + ' ' + (cx - 38 * s) + ' ' + (y + h * 0.48) +
        ' C' + (cx - 38 * s) + ' ' + (y + h * 0.28) + ' ' + (cx - 28 * s) + ' ' + (y + h * 0.08) + ' ' + cx + ' ' + (y + h * 0.08) +
        ' Z" fill="#221d2e" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="' + (cx - 20 * s) + '" cy="' + (y + h * 0.24) + '" rx="' + 7 * s + '" ry="' + 13 * s + '" fill="#fff" opacity="0.35" transform="rotate(-18 ' + (cx - 20 * s) + ' ' + (y + h * 0.24) + ')"/>' +
      /* waving tendril */
      '<path d="M' + (cx + 36 * s) + ' ' + (y + h * 0.52) + ' Q' + (cx + 54 * s) + ' ' + (y + h * 0.44) + ' ' + (cx + 50 * s) + ' ' + (y + h * 0.3) +
        '" fill="none" stroke="#221d2e" stroke-width="' + 11 * s + '" stroke-linecap="round"/>' +
      '<circle cx="' + (cx + 50 * s) + '" cy="' + (y + h * 0.28) + '" r="' + 7 * s + '" fill="#221d2e"/>' +
      /* tilted crown */
      '<g transform="rotate(-12 ' + cx + ' ' + (y + h * 0.1) + ')">' +
      '<polygon points="' + (cx - 22 * s) + ',' + (y + h * 0.14) + ' ' + (cx - 22 * s) + ',' + (y + h * 0.02) + ' ' + (cx - 10 * s) + ',' + (y + h * 0.09) +
        ' ' + cx + ',' + (y - h * 0.03) + ' ' + (cx + 11 * s) + ',' + (y + h * 0.09) + ' ' + (cx + 22 * s) + ',' + (y + h * 0.02) + ' ' +
        (cx + 22 * s) + ',' + (y + h * 0.14) + '" fill="#ffc300" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<circle cx="' + cx + '" cy="' + (y + h * 0.1) + '" r="' + 4 * s + '" fill="#e63946" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="' + (cx - 14 * s) + '" cy="' + (y + h * 0.11) + '" r="' + 3 * s + '" fill="#0096a6" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="' + (cx + 14 * s) + '" cy="' + (y + h * 0.11) + '" r="' + 3 * s + '" fill="#0096a6" stroke="' + INK + '" stroke-width="2"/></g>' +
      /* one huge eye, one small, toothy grin */
      '<circle cx="' + (cx - 12 * s) + '" cy="' + (y + h * 0.38) + '" r="' + 15 * s + '" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<circle cx="' + (cx - 9 * s) + '" cy="' + (y + h * 0.4) + '" r="' + 6 * s + '" fill="' + INK + '"/>' +
      '<circle cx="' + (cx - 11 * s) + '" cy="' + (y + h * 0.37) + '" r="' + 2.2 * s + '" fill="#fff"/>' +
      '<circle cx="' + (cx + 17 * s) + '" cy="' + (y + h * 0.34) + '" r="' + 8 * s + '" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="' + (cx + 19 * s) + '" cy="' + (y + h * 0.35) + '" r="' + 3.4 * s + '" fill="' + INK + '"/>' +
      '<path d="M' + (cx - 18 * s) + ' ' + (y + h * 0.55) + ' Q' + cx + ' ' + (y + h * 0.66) + ' ' + (cx + 20 * s) + ' ' + (y + h * 0.53) +
        ' L' + (cx + 12 * s) + ' ' + (y + h * 0.58) + ' L' + (cx + 6 * s) + ' ' + (y + h * 0.54) + ' L' + (cx - 1 * s) + ' ' + (y + h * 0.6) +
        ' L' + (cx - 8 * s) + ' ' + (y + h * 0.55) + ' Z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="' + (cx - 44 * s) + '" cy="' + (y + h * 0.62) + '" r="' + 4 * s + '" fill="#221d2e"/>' +
      '<circle cx="' + (cx + 44 * s) + '" cy="' + (y + h * 0.7) + '" r="' + 3 * s + '" fill="#221d2e"/>' +
      '</g>';
  }

  /* Princess Paste-Up — scrapbook royalty: paper crown, collage dress. */
  function pasteup(x, y, w, h) {
    var cx = x + w / 2, s = w / 120;
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#dots-pink)"/>' +
      speedLines(cx, y + h * 0.45, w * 0.34, w * 0.72, 18, '#e75480', 0.3) +
      /* collage-patch dress with stitch lines */
      '<path d="M' + (cx - 46 * s) + ' ' + (y + h) + ' L' + (cx - 28 * s) + ' ' + (y + h * 0.7) + ' L' + (cx + 28 * s) + ' ' + (y + h * 0.7) +
        ' L' + (cx + 46 * s) + ' ' + (y + h) + ' Z" fill="#e75480" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="' + (cx - 38 * s) + '" y="' + (y + h * 0.8) + '" width="' + 26 * s + '" height="' + 18 * s + '" fill="#ffc300" stroke="' + INK +
        '" stroke-width="3" stroke-dasharray="' + 5 * s + ' ' + 4 * s + '" transform="rotate(-6 ' + (cx - 25 * s) + ' ' + (y + h * 0.86) + ')"/>' +
      '<rect x="' + (cx + 10 * s) + '" y="' + (y + h * 0.76) + '" width="' + 24 * s + '" height="' + 20 * s + '" fill="#0096a6" stroke="' + INK +
        '" stroke-width="3" stroke-dasharray="' + 5 * s + ' ' + 4 * s + '" transform="rotate(7 ' + (cx + 22 * s) + ' ' + (y + h * 0.84) + ')"/>' +
      '<path d="M' + (cx - 14 * s) + ' ' + (y + h * 0.7) + ' L' + cx + ' ' + (y + h * 0.84) + ' L' + (cx + 14 * s) + ' ' + (y + h * 0.7) +
        ' L' + (cx + 7 * s) + ' ' + (y + h * 0.65) + ' L' + (cx - 7 * s) + ' ' + (y + h * 0.65) + ' Z" fill="#fff6e0" stroke="' + INK + '" stroke-width="3.5"/>' +
      /* bob hair behind the face */
      '<path d="M' + (cx - 36 * s) + ' ' + (y + h * 0.66) + ' Q' + (cx - 42 * s) + ' ' + (y + h * 0.08) + ' ' + cx + ' ' + (y + h * 0.06) +
        ' Q' + (cx + 42 * s) + ' ' + (y + h * 0.08) + ' ' + (cx + 36 * s) + ' ' + (y + h * 0.66) +
        ' L' + (cx + 24 * s) + ' ' + (y + h * 0.6) + ' L' + (cx - 24 * s) + ' ' + (y + h * 0.6) + ' Z" fill="#c2185b" stroke="' + INK + '" stroke-width="4"/>' +
      /* face */
      '<ellipse cx="' + cx + '" cy="' + (y + h * 0.42) + '" rx="' + 27 * s + '" ry="' + 33 * s + '" fill="#ffe3c2" stroke="' + INK + '" stroke-width="4"/>' +
      /* fringe */
      '<path d="M' + (cx - 28 * s) + ' ' + (y + h * 0.38) + ' Q' + (cx - 28 * s) + ' ' + (y + h * 0.12) + ' ' + cx + ' ' + (y + h * 0.11) +
        ' Q' + (cx + 28 * s) + ' ' + (y + h * 0.12) + ' ' + (cx + 28 * s) + ' ' + (y + h * 0.38) +
        ' Q' + (cx + 14 * s) + ' ' + (y + h * 0.28) + ' ' + cx + ' ' + (y + h * 0.34) +
        ' Q' + (cx - 14 * s) + ' ' + (y + h * 0.28) + ' ' + (cx - 28 * s) + ' ' + (y + h * 0.38) + ' Z" fill="#c2185b"/>' +
      /* paper crown */
      '<g transform="rotate(6 ' + cx + ' ' + (y + h * 0.1) + ')">' +
      '<polygon points="' + (cx - 24 * s) + ',' + (y + h * 0.16) + ' ' + (cx - 24 * s) + ',' + (y + h * 0.04) + ' ' + (cx - 12 * s) + ',' + (y + h * 0.12) +
        ' ' + cx + ',' + (y - h * 0.02) + ' ' + (cx + 12 * s) + ',' + (y + h * 0.12) + ' ' + (cx + 24 * s) + ',' + (y + h * 0.04) + ' ' +
        (cx + 24 * s) + ',' + (y + h * 0.16) + '" fill="#fff3c4" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<circle cx="' + cx + '" cy="' + (y + h * 0.11) + '" r="' + 4 * s + '" fill="#e75480" stroke="' + INK + '" stroke-width="2"/></g>' +
      /* scissors hairpin */
      '<g stroke="' + INK + '" stroke-width="' + 3 * s + '" fill="none">' +
      '<circle cx="' + (cx + 30 * s) + '" cy="' + (y + h * 0.34) + '" r="' + 5 * s + '"/>' +
      '<circle cx="' + (cx + 38 * s) + '" cy="' + (y + h * 0.3) + '" r="' + 5 * s + '"/>' +
      '<path d="M' + (cx + 30 * s) + ' ' + (y + h * 0.32) + ' L' + (cx + 42 * s) + ' ' + (y + h * 0.18) +
      ' M' + (cx + 37 * s) + ' ' + (y + h * 0.28) + ' L' + (cx + 28 * s) + ' ' + (y + h * 0.16) + '"/></g>' +
      /* wink, lashes, freckles, blush, smile */
      '<path d="M' + (cx - 19 * s) + ' ' + (y + h * 0.47) + ' Q' + (cx - 12 * s) + ' ' + (y + h * 0.51) + ' ' + (cx - 5 * s) + ' ' + (y + h * 0.47) +
        '" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="' + (cx + 12 * s) + '" cy="' + (y + h * 0.47) + '" r="' + 3.6 * s + '" fill="' + INK + '"/>' +
      '<path d="M' + (cx + 17 * s) + ' ' + (y + h * 0.42) + ' L' + (cx + 22 * s) + ' ' + (y + h * 0.39) +
      ' M' + (cx + 15 * s) + ' ' + (y + h * 0.41) + ' L' + (cx + 19 * s) + ' ' + (y + h * 0.37) + '" stroke="' + INK + '" stroke-width="' + 3 * s + '" stroke-linecap="round"/>' +
      '<circle cx="' + (cx - 16 * s) + '" cy="' + (y + h * 0.56) + '" r="' + 7 * s + '" fill="#e75480" opacity="0.45"/>' +
      '<circle cx="' + (cx + 17 * s) + '" cy="' + (y + h * 0.56) + '" r="' + 7 * s + '" fill="#e75480" opacity="0.45"/>' +
      '<g fill="#b06a3b"><circle cx="' + (cx - 8 * s) + '" cy="' + (y + h * 0.55) + '" r="' + 1.8 * s + '"/>' +
      '<circle cx="' + (cx - 3 * s) + '" cy="' + (y + h * 0.57) + '" r="' + 1.8 * s + '"/>' +
      '<circle cx="' + (cx + 6 * s) + '" cy="' + (y + h * 0.55) + '" r="' + 1.8 * s + '"/></g>' +
      '<path d="M' + (cx - 9 * s) + ' ' + (y + h * 0.63) + ' Q' + cx + ' ' + (y + h * 0.71) + ' ' + (cx + 11 * s) + ' ' + (y + h * 0.62) +
        '" fill="none" stroke="#c21847" stroke-width="4" stroke-linecap="round"/>' +
      '</g>';
  }

  /* ---- Rival roster: five original enemies, rotated match to match.
     Purely cosmetic — every rival shares the same deck, HP and brain,
     so balance never changes with the face across the gutter. ---- */
  var ENEMIES = [
    { id: 'halftone', name: 'MADAME HALFTONE', title: 'Queen of the Gutter',
      accent: '#4a1857', draw: halftone, winLine: 'keeps her crown…' },
    { id: 'crosshatch', name: 'CAPTAIN CROSSHATCH', title: 'Terror of the Margin Seas',
      accent: '#0b5563', draw: crosshatch, winLine: 'sails off with the issue!' },
    { id: 'doodle', name: 'DR. DOODLE', title: 'Mad Margin Scientist',
      accent: '#1e6b34', draw: doodle, winLine: 'cackles over the sketchbook!' },
    { id: 'blot', name: 'BARON VON BLOT', title: 'The Living Inkstain',
      accent: '#3b2d8f', draw: blot, winLine: 'splatters across the page!' },
    { id: 'pasteup', name: 'PRINCESS PASTE-UP', title: 'Royalty of the Scrapbook',
      accent: '#a4135c', draw: pasteup, winLine: 'pastes the win away!' }
  ];
  function enemyByIndex(i) {
    var n = ENEMIES.length;
    return ENEMIES[((i || 0) % n + n) % n];
  }
  function enemyPortrait(i, x, y, w, h) { return enemyByIndex(i).draw(x, y, w, h); }

  /* ---- Suit / kind icons, centred on (cx,cy) with radius r ---- */
  function icon(kind, cx, cy, r, color) {
    var s = r / 30;
    if (kind === 'strike' || kind === 'surge') { /* fist */
      return '<g fill="' + color + '" stroke="' + INK + '" stroke-width="' + 4 * s + '" stroke-linejoin="round">' +
        '<path d="M' + (cx - 20 * s) + ' ' + (cy + 22 * s) + ' L' + (cx - 20 * s) + ' ' + (cy - 4 * s) +
        ' Q' + (cx - 20 * s) + ' ' + (cy - 18 * s) + ' ' + (cx - 8 * s) + ' ' + (cy - 16 * s) +
        ' L' + (cx - 8 * s) + ' ' + (cy - 22 * s) + ' Q' + (cx - 2 * s) + ' ' + (cy - 28 * s) + ' ' + (cx + 4 * s) + ' ' + (cy - 22 * s) +
        ' L' + (cx + 4 * s) + ' ' + (cy - 16 * s) + ' Q' + (cx + 14 * s) + ' ' + (cy - 24 * s) + ' ' + (cx + 18 * s) + ' ' + (cy - 14 * s) +
        ' Q' + (cx + 26 * s) + ' ' + (cy - 8 * s) + ' ' + (cx + 22 * s) + ' ' + (cy + 4 * s) +
        ' L' + (cx + 20 * s) + ' ' + (cy + 22 * s) + ' Z"/></g>' +
        '<path d="M' + (cx - 8 * s) + ' ' + (cy - 14 * s) + ' L' + (cx - 8 * s) + ' ' + (cy + 2 * s) +
        ' M' + (cx + 4 * s) + ' ' + (cy - 16 * s) + ' L' + (cx + 4 * s) + ' ' + (cy + 2 * s) +
        ' M' + (cx + 15 * s) + ' ' + (cy - 12 * s) + ' L' + (cx + 14 * s) + ' ' + (cy + 2 * s) +
        '" stroke="' + INK + '" stroke-width="' + 3 * s + '" fill="none"/>' +
        '<path d="M' + (cx - 20 * s) + ' ' + (cy + 12 * s) + ' L' + (cx + 21 * s) + ' ' + (cy + 12 * s) + '" stroke="' + INK + '" stroke-width="' + 3.5 * s + '"/>';
    }
    if (kind === 'pierce' || kind === 'draw') { /* lightning */
      return '<polygon points="' + (cx + 6 * s) + ',' + (cy - 28 * s) + ' ' + (cx - 16 * s) + ',' + (cy + 4 * s) + ' ' +
        (cx - 1 * s) + ',' + (cy + 4 * s) + ' ' + (cx - 7 * s) + ',' + (cy + 28 * s) + ' ' + (cx + 18 * s) + ',' + (cy - 6 * s) + ' ' +
        (cx + 2 * s) + ',' + (cy - 6 * s) + '" fill="' + color + '" stroke="' + INK + '" stroke-width="' + 4 * s + '" stroke-linejoin="round"/>';
    }
    if (kind === 'guard') { /* shield */
      return '<path d="M' + cx + ' ' + (cy - 28 * s) + ' L' + (cx + 22 * s) + ' ' + (cy - 18 * s) + ' L' + (cx + 22 * s) + ' ' + (cy + 2 * s) +
        ' Q' + (cx + 22 * s) + ' ' + (cy + 20 * s) + ' ' + cx + ' ' + (cy + 30 * s) +
        ' Q' + (cx - 22 * s) + ' ' + (cy + 20 * s) + ' ' + (cx - 22 * s) + ' ' + (cy + 2 * s) +
        ' L' + (cx - 22 * s) + ' ' + (cy - 18 * s) + ' Z" fill="' + color + '" stroke="' + INK + '" stroke-width="' + 4 * s + '" stroke-linejoin="round"/>' +
        '<polygon points="' + burstPoints(cx, cy, 13 * s, 6 * s, 5, -Math.PI / 2) + '" fill="#fff" stroke="' + INK + '" stroke-width="' + 2.5 * s + '" stroke-linejoin="round"/>';
    }
    if (kind === 'heal') { /* heart */
      return '<path d="M' + cx + ' ' + (cy + 26 * s) + ' C' + (cx - 34 * s) + ' ' + (cy + 2 * s) + ' ' + (cx - 24 * s) + ' ' + (cy - 24 * s) + ' ' +
        (cx - 9 * s) + ' ' + (cy - 24 * s) + ' C' + (cx - 3 * s) + ' ' + (cy - 24 * s) + ' ' + cx + ' ' + (cy - 18 * s) + ' ' + cx + ' ' + (cy - 13 * s) +
        ' C' + cx + ' ' + (cy - 18 * s) + ' ' + (cx + 3 * s) + ' ' + (cy - 24 * s) + ' ' + (cx + 9 * s) + ' ' + (cy - 24 * s) +
        ' C' + (cx + 24 * s) + ' ' + (cy - 24 * s) + ' ' + (cx + 34 * s) + ' ' + (cy + 2 * s) + ' ' + cx + ' ' + (cy + 26 * s) +
        ' Z" fill="' + color + '" stroke="' + INK + '" stroke-width="' + 4 * s + '" stroke-linejoin="round"/>';
    }
    /* ink drop */
    return '<path d="M' + cx + ' ' + (cy - 30 * s) + ' C' + (cx + 16 * s) + ' ' + (cy - 6 * s) + ' ' + (cx + 22 * s) + ' ' + (cy + 4 * s) + ' ' +
      (cx + 22 * s) + ' ' + (cy + 12 * s) + ' A' + 22 * s + ' ' + 20 * s + ' 0 1 1 ' + (cx - 22 * s) + ' ' + (cy + 12 * s) +
      ' C' + (cx - 22 * s) + ' ' + (cy + 4 * s) + ' ' + (cx - 16 * s) + ' ' + (cy - 6 * s) + ' ' + cx + ' ' + (cy - 30 * s) +
      ' Z" fill="' + color + '" stroke="' + INK + '" stroke-width="' + 4 * s + '" stroke-linejoin="round"/>' +
      '<ellipse cx="' + (cx - 8 * s) + '" cy="' + (cy + 10 * s) + '" rx="' + 5 * s + '" ry="' + 8 * s + '" fill="#fff" opacity="0.75"/>';
  }

  /* ---- One card face. Design space 150×210, scaled to w. ---- */
  function cardFace(card, x, y, w, opts) {
    opts = opts || {};
    var h = w * 1.4, k = w / 150;
    var suit = Cards.SUITS[card.suit];
    var dim = opts.unplayable ? ' opacity="0.55"' : '';
    var out = '<g transform="translate(' + x + ' ' + y + ') rotate(' + (opts.rot || 0) + ' ' + (w / 2) + ' ' + (h / 2) + ')"' + dim + '>';
    out += '<rect x="' + 5 * k + '" y="' + 6 * k + '" width="' + w + '" height="' + h + '" rx="' + 12 * k + '" fill="' + INK + '"/>';
    out += '<rect width="' + w + '" height="' + h + '" rx="' + 12 * k + '" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="' + 4.5 * k + '"/>';
    /* art window */
    out += '<rect x="' + 9 * k + '" y="' + 34 * k + '" width="' + 132 * k + '" height="' + 84 * k + '" fill="' + suit.color + '" stroke="' + INK + '" stroke-width="' + 3.5 * k + '"/>';
    out += '<rect x="' + 9 * k + '" y="' + 34 * k + '" width="' + 132 * k + '" height="' + 84 * k + '" fill="url(#dots-ink)"/>';
    out += speedLines(75 * k, 76 * k, 34 * k, 78 * k, 14, '#ffffff', 0.5);
    out += icon(card.kind, 75 * k, 76 * k, 34 * k, '#ffffff');
    /* name banner */
    out += '<rect x="' + 9 * k + '" y="' + 8 * k + '" width="' + 132 * k + '" height="' + 22 * k + '" fill="' + INK + '"/>';
    var nameSize = card.name.length > 18 ? 9 : (card.name.length > 14 ? 10.5 : (card.name.length > 11 ? 12.5 : 14.5));
    out += text(75 * k, 24 * k, card.name.toUpperCase(), nameSize * k, '#fff', 'middle', 900,
      'textLength="' + Math.min(124, card.name.length * nameSize * 0.72) * k + '" lengthAdjust="spacingAndGlyphs"');
    /* cost drop */
    out += '<circle cx="' + 24 * k + '" cy="' + 52 * k + '" r="' + 17 * k + '" fill="#ffc300" stroke="' + INK + '" stroke-width="' + 4 * k + '"/>';
    out += text(24 * k, 60 * k, card.cost, 22 * k, INK);
    out += text(24 * k, 82 * k, 'INK', 9 * k, '#fff', 'middle', 900, 'stroke="' + INK + '" stroke-width="' + 2.4 * k + '" paint-order="stroke"');
    /* power burst */
    out += '<polygon points="' + burstPoints(122 * k, 98 * k, 24 * k, 18 * k, 10, 0.3) + '" fill="#fff" stroke="' + INK + '" stroke-width="' + 3 * k + '" stroke-linejoin="round"/>';
    out += text(122 * k, 107 * k, card.power, 24 * k, suit.dark);
    /* suit tag + rules text */
    out += '<rect x="' + 9 * k + '" y="' + 124 * k + '" width="' + 62 * k + '" height="' + 18 * k + '" fill="' + suit.color + '" stroke="' + INK + '" stroke-width="' + 3 * k + '"/>';
    out += text(40 * k, 138 * k, suit.name, 12 * k, '#fff');
    out += text(141 * k, 138 * k, suit.sfx, 11 * k, suit.dark, 'end', 900, 'font-style="italic"');
    card.lines.forEach(function (line, i) {
      out += text(75 * k, (162 + i * 19) * k, line, 13.5 * k, INK, 'middle', 700);
    });
    if (opts.hotkey) {
      out += '<rect x="' + 58 * k + '" y="' + 188 * k + '" width="' + 34 * k + '" height="' + 17 * k + '" fill="#fff" stroke="' + INK + '" stroke-width="' + 2.5 * k + '"/>';
      out += text(75 * k, 201 * k, 'KEY ' + opts.hotkey, 10.5 * k, INK);
    }
    if (opts.tag) {
      out += '<g transform="rotate(-10 ' + 112 * k + ' ' + 40 * k + ')"><rect x="' + 74 * k + '" y="' + 28 * k + '" width="' + 76 * k + '" height="' + 24 * k +
        '" fill="#ffc300" stroke="' + INK + '" stroke-width="' + 3.5 * k + '"/>' +
        text(112 * k, 45 * k, opts.tag, 14 * k, INK) + '</g>';
    }
    if (opts.selected) {
      out += '<rect x="' + -4 * k + '" y="' + -4 * k + '" width="' + (w + 8 * k) + '" height="' + (h + 8 * k) + '" rx="' + 14 * k +
        '" fill="none" stroke="#ffc300" stroke-width="' + 6 * k + '"/>';
    }
    return out + '</g>';
  }

  function speechBubble(x, y, w, lines, tailX, tailY, fill) {
    var h = 26 + lines.length * 24;
    var out = '<polygon points="' + (x + w * 0.3) + ',' + (y + h - 4) + ' ' + (x + w * 0.52) + ',' + (y + h - 4) + ' ' + tailX + ',' + tailY +
      '" fill="' + (fill || '#fff') + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="26" fill="' + (fill || '#fff') +
      '" stroke="' + INK + '" stroke-width="4"/>';
    lines.forEach(function (line, i) {
      out += text(x + w / 2, y + 36 + i * 24, line, 17, INK, 'middle', 800);
    });
    return out;
  }

  var api = { INK: INK, PAPER: PAPER, esc: esc, text: text, defs: defs, burstPoints: burstPoints,
              sfxBurst: sfxBurst, speedLines: speedLines, panel: panel, pip: pip, halftone: halftone,
              crosshatch: crosshatch, doodle: doodle, blot: blot, pasteup: pasteup,
              ENEMIES: ENEMIES, enemyByIndex: enemyByIndex, enemyPortrait: enemyPortrait,
              icon: icon, cardFace: cardFace, speechBubble: speechBubble };
  root.PanelPanic = root.PanelPanic || {};
  root.PanelPanic.art = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
