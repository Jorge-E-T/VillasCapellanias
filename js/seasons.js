/* =========================================================
   Seasonal touches for the top bar
   - A gentle animation (leaves in fall, snow in winter, …)
   - A matching tint on the top bar, and a greeting on holidays
   Holidays win over seasons. Settings → General → This device.
   ========================================================= */
(function (global) {
  'use strict';

  const KEY = 'vc-season';          // 'on' | 'colors' | 'off'
  const mode = () => { try { return localStorage.getItem(KEY) || 'on'; } catch (_) { return 'on'; } };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dark = () => document.documentElement.getAttribute('data-theme') === 'dark';

  /* ---------- dates ---------- */
  const md = (d) => (d.getMonth() + 1) * 100 + d.getDate();
  const nthWeekday = (y, m, wd, n) => { const d = new Date(y, m - 1, 1); const off = (wd - d.getDay() + 7) % 7; return new Date(y, m - 1, 1 + off + (n - 1) * 7); };
  function easter(y) { // Anonymous Gregorian algorithm
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const within = (d, from, to) => day0(d) >= day0(from) && day0(d) <= day0(to);
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

  /* ---------- themes ----------
     particles: emoji (drawn as-is) or a shape: 'glyph' (coloured text), 'confetti', 'egg', 'spark'
     tint: [left, right] colours blended softly into the top bar (light, dark) */
  const T = {
    newyear: { name: 'New Year', greet: 'Happy New Year!', fx: 'confetti', speed: 1, count: 1.2,
      colors: ['#C08A2E', '#2D5C8A', '#B4386A', '#3E8862'], dcolors: ['#E7C56A', '#8DB7E0', '#E88AB0', '#6FC79A'], tint: ['#E7C56A', '#2D5C8A'] },
    valentine: { name: 'Valentine’s Day', greet: 'Happy Valentine’s Day', fx: 'glyph', glyphs: ['♥', '❤'], speed: 0.8,
      colors: ['#C9466F', '#E07A98', '#B4386A'], dcolors: ['#FF8FA3', '#FFB3C1', '#E7B84F'], tint: ['#F6C9D6', '#E89BB2'] },
    stpatrick: { name: 'St. Patrick’s Day', greet: 'Happy St. Patrick’s Day', fx: 'glyph', glyphs: ['☘'], speed: 0.8, rotate: true,
      colors: ['#2F8A4E', '#4CA66A', '#1F6B3A'], dcolors: ['#6FCF8E', '#9BE0B0', '#4CA66A'], tint: ['#BFE3C9', '#7FC79A'] },
    easter: { name: 'Easter', greet: 'Happy Easter', fx: 'egg', speed: 0.7,
      colors: ['#E8A6C0', '#9CC7E8', '#F2D27A', '#B6DDB0', '#C9B3E6'], dcolors: ['#E8A6C0', '#9CC7E8', '#F2D27A', '#B6DDB0', '#C9B3E6'], tint: ['#F3D9E6', '#D6E8F5'] },
    july4: { name: 'Independence Day', greet: 'Happy Fourth of July', fx: 'glyph', glyphs: ['★', '✦'], speed: 0.4, twinkle: true,
      colors: ['#B22234', '#3C3B6E', '#8E99B5'], dcolors: ['#FF6B7A', '#FFFFFF', '#8DB7E0'], tint: ['#E9B3B9', '#B3BDE0'] },
    halloween: { name: 'Halloween', greet: 'Happy Halloween', fx: 'emoji', emoji: ['🎃', '🦇', '🍂'], speed: 0.8, rotate: true, tint: ['#F2B66A', '#5B4A7A'] },
    thanksgiving: { name: 'Thanksgiving', greet: 'Happy Thanksgiving', fx: 'emoji', emoji: ['🍁', '🍂', '🌰'], speed: 0.9, rotate: true, tint: ['#E8B36A', '#B4563A'] },
    christmas: { name: 'The holidays', greet: 'Happy holidays', fx: 'glyph', glyphs: ['❄', '❅', '✻', '✦'], speed: 0.9,
      colors: ['#8FB1CF', '#B4386A', '#3E8862', '#C08A2E'], dcolors: ['#FFFFFF', '#E6F2FF', '#FF8FA3', '#E7C56A'], tint: ['#C8DAE9', '#E2B7C4'] },
    winter: { name: 'Winter', fx: 'glyph', glyphs: ['❄', '❅', '✻'], speed: 0.9,
      colors: ['#8FB1CF', '#A9C4DC', '#7C9FBE'], dcolors: ['#FFFFFF', '#E6F2FF', '#D8ECFF'], tint: ['#D3E2EE', '#E6EEF4'] },
    spring: { name: 'Spring', fx: 'glyph', glyphs: ['❀', '✿'], speed: 0.8, rotate: true,
      colors: ['#E08AAE', '#F0B8CC', '#D9A441'], dcolors: ['#FFD1DC', '#FFF0F5', '#FFE4A8'], tint: ['#F6DCE6', '#F4E8C8'] },
    summer: { name: 'Summer', fx: 'spark', speed: 0.35, twinkle: true,
      colors: ['#E0A93A', '#F0C35C', '#E58A5A'], dcolors: ['#F5D27A', '#FFE7A8', '#FFB08A'], tint: ['#F6E2B0', '#BFE0E6'] },
    fall: { name: 'Fall', fx: 'emoji', emoji: ['🍂', '🍁'], speed: 1, rotate: true, tint: ['#EFC99A', '#D9A07A'] },
  };

  function themeFor(d = new Date()) {
    const y = d.getFullYear(), m = md(d);
    if (m >= 1230 || m <= 102) return 'newyear';
    if (m >= 207 && m <= 214) return 'valentine';
    if (m >= 314 && m <= 317) return 'stpatrick';
    const e = easter(y); if (within(d, addDays(e, -6), e)) return 'easter';
    if (m >= 701 && m <= 705) return 'july4';
    if (m >= 1024 && m <= 1031) return 'halloween';
    const tg = nthWeekday(y, 11, 4, 4); if (within(d, addDays(tg, -4), addDays(tg, 3))) return 'thanksgiving';
    if (m >= 1218 && m <= 1229) return 'christmas';
    if (m >= 1201 || m <= 319) return 'winter';
    if (m <= 531) return 'spring';
    if (m <= 921) return 'summer';
    return 'fall';
  }

  /* ---------- drawing ---------- */
  let raf = 0, cv = null, offResize = null, preview = null, chip = null;

  function particle(t, dpr) {
    const pool = t.fx === 'emoji' ? t.emoji : (t.glyphs || [0]);
    const cols = (dark() ? t.dcolors : t.colors) || [];
    return { x: Math.random(), y: Math.random() * 1.3 - 0.15, s: 0.65 + Math.random() * 0.75, v: (0.07 + Math.random() * 0.11) * (t.speed || 1),
      w: Math.random() * Math.PI * 2, r: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 2.4,
      i: Math.floor(Math.random() * pool.length), c: cols.length ? cols[Math.floor(Math.random() * cols.length)] : null, dpr };
  }

  function draw(ctx, t, p) {
    const size = 14 * p.s * p.dpr;
    switch (t.fx) {
      case 'confetti':
        ctx.fillStyle = p.c; ctx.scale(1, Math.cos(p.r * 2)); ctx.fillRect(-size * 0.22, -size * 0.38, size * 0.44, size * 0.76); break;
      case 'egg': {
        const w = size * 0.42, h = size * 0.56;
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1, size * 0.08);
        ctx.beginPath(); ctx.moveTo(-w * 0.9, -h * 0.05); ctx.quadraticCurveTo(0, h * 0.25, w * 0.9, -h * 0.05); ctx.stroke(); break;
      }
      case 'spark': {
        const a = size * 0.45; ctx.fillStyle = p.c; ctx.beginPath();
        for (let k = 0; k < 8; k++) { const rr = k % 2 ? a * 0.28 : a; const ang = (k / 8) * Math.PI * 2; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
        ctx.closePath(); ctx.fill(); break;
      }
      case 'emoji':
        ctx.font = `${Math.round(size)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.emoji[p.i], 0, 0); break;
      default:
        ctx.font = `${Math.round(size)}px "Segoe UI Symbol","Apple Symbols",system-ui,sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = p.c; ctx.fillText(t.glyphs[p.i], 0, 0);
    }
  }

  function stopAnim() {
    cancelAnimationFrame(raf); raf = 0;
    if (offResize) { offResize(); offResize = null; }
    if (cv) { cv.remove(); cv = null; }
  }

  function startAnim(t) {
    const bar = document.querySelector('.topbar'); if (!bar) return;
    cv = document.createElement('canvas'); cv.className = 'season-fx'; cv.setAttribute('aria-hidden', 'true');
    bar.prepend(cv);
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let P = [];
    const size = () => {
      cv.width = Math.max(1, bar.clientWidth * dpr); cv.height = Math.max(1, bar.clientHeight * dpr);
      const n = Math.round(Math.max(8, Math.min(24, bar.clientWidth / 58)) * (t.count || 1));
      while (P.length < n) P.push(particle(t, dpr)); P.length = n;
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(bar); offResize = () => ro.disconnect();
    let last = performance.now();
    const tick = (now) => {
      if (!cv) return;
      const dt = Math.min(50, now - last) / 1000; last = now;
      if (document.hidden) { raf = requestAnimationFrame(tick); return; }
      const W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y += p.v * dt; p.w += dt * 1.3; p.r += dt * p.spin;
        if (p.y > 1.2) { Object.assign(p, particle(t, dpr), { y: -0.2 }); }
        const x = (p.x + Math.sin(p.w) * 0.014) * W, y = p.y * H;
        ctx.save(); ctx.translate(x, y);
        if (t.rotate || t.fx === 'confetti') ctx.rotate(t.fx === 'confetti' ? p.r : Math.sin(p.r) * 0.8);
        ctx.globalAlpha = t.twinkle ? 0.45 + Math.sin(p.w * 2.2) * 0.4 : (t.fx === 'emoji' ? 0.82 : 0.78);
        draw(ctx, t, p); ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  function apply() {
    const root = document.documentElement;
    const key = preview || themeFor();
    const t = T[key];
    const m = mode();
    stopAnim();
    if (chip) { chip.remove(); chip = null; }
    if (m === 'off' || !t) { root.removeAttribute('data-season'); return; }
    root.setAttribute('data-season', key);
    root.style.setProperty('--season-a', t.tint[0]);
    root.style.setProperty('--season-b', t.tint[1]);
    const bar = document.querySelector('.topbar');
    if (t.greet && bar) {
      chip = document.createElement('span'); chip.className = 'season-greet'; chip.textContent = t.greet;
      const actions = bar.querySelector('.top-actions'); bar.insertBefore(chip, actions || null);
    }
    if (m === 'on' && !reduced()) startAnim(t);
  }

  // Re-check once an hour so the theme turns over at midnight; redraw on light/dark change.
  setInterval(() => { if (!preview && document.documentElement.getAttribute('data-season') !== themeFor() && mode() !== 'off') apply(); }, 3600 * 1000);
  new MutationObserver(() => { if (cv) apply(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  global.Seasons = {
    THEMES: T, themeFor, current: () => T[preview || themeFor()],
    mode, setMode(v) { try { localStorage.setItem(KEY, v); } catch (_) { /* ignore */ } apply(); },
    preview(key) { preview = key && T[key] ? key : null; apply(); },
    previewing: () => preview,
    start: apply, stop() { stopAnim(); },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})(window);
