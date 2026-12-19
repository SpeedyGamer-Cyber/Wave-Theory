'use strict';
// UI controller. Calculations live in wave-engine.js.
const { solve, number } = WaveEngine;
const MAX = 100;
const $ = (id) => document.getElementById(id);

// Case entry configuration and session state
const modes = {
  none: 'No in-line current',
  auto: 'Uniform current (Auto)',
  annex: 'Uniform current (Annex B)',
  slab: 'Slab current (Figure 5.2)',
  direct: 'Enter apparent period',
};
const shortModes = {
  none: 'No current',
  auto: 'Uniform: Auto',
  annex: 'Uniform: Annex B',
  slab: 'Slab: Figure 5.2',
  direct: 'Enter apparent period',
};
const hints = {
  none: 'Use when the in-line current component is zero. {equal}.',
  auto: 'Uses the shallow approximation, Figure 5.2, or Annex B according to the case.',
  annex:
    'Solves the uniform-current dispersion relation on the propagating branch.',
  slab: 'For a profile uniform over at least the upper 50 m, within the plotted Figure 5.2 range.',
  direct:
    'Enter an independently determined apparent period, e.g. from the Annex B sheared-current solution.',
};
const examples = [
  ['Extreme wave', 20, 100, 14, 'none', 0],
  ['Following current', 2, 100, 14, 'annex', 1],
  ['Shallow nonlinear', 2.5, 5, 16, 'none', 0],
];
let cases = [],
  next = 1,
  results = [];

// DOM and case helpers
const options = (el, items) =>
  el.replaceChildren(...items.map(([v, t]) => new Option(t, v)));
function make([name, h, d, t, mode, extra]) {
  return { id: next++, name, h, d, t, mode, extra };
}
function cell(row, text) {
  const td = row.insertCell();
  if (text !== undefined) td.textContent = text;
  return td;
}
function empty(tbody, message, cols = 7) {
  const td = cell(tbody.insertRow(), message);
  td.colSpan = cols;
}
const caseName = (c) => c.name.trim() || 'Case ' + c.id;
const extraLabel = (mode) =>
  mode === 'direct'
    ? 'Apparent period, Tapp (s)'
    : mode === 'none'
      ? 'Correction input (not used)'
      : 'Signed in-line current, Vi (m/s)';

// Editable batch inputs
function drawInputs() {
  const body = $('cases');
  body.replaceChildren();
  if (!cases.length)
    empty(body, 'No cases yet. Add a case or load the examples.');
  cases.forEach((c, i) => {
    const row = body.insertRow();
    let extra;
    for (const [key, label] of [
      ['name', 'Case ID'],
      ['h', 'Height (m)'],
      ['d', 'Depth (m)'],
      ['t', 'Stationary period (s)'],
      ['mode', 'Correction method'],
      ['extra', extraLabel(c.mode)],
    ]) {
      const el = document.createElement(key === 'mode' ? 'select' : 'input');
      if (key === 'mode') options(el, Object.entries(modes));
      else if (key === 'name') el.maxLength = 60;
      else {
        el.type = 'number';
        el.step = 'any';
      }
      el.value = c[key];
      el.setAttribute('aria-label', `Row ${i + 1}: ${label}`);
      cell(row).append(el);
      if (key === 'extra') {
        extra = el;
        el.disabled = c.mode === 'none';
      }
      el.addEventListener(key === 'mode' ? 'change' : 'input', () => {
        c[key] = el.value;
        if (key === 'mode') {
          extra.disabled = c.mode === 'none';
          extra.setAttribute(
            'aria-label',
            `Row ${i + 1}: ${extraLabel(c.mode)}`,
          );
        }
        drawResults();
      });
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'compact';
    btn.textContent = 'Remove';
    btn.setAttribute('aria-label', `Remove row ${i + 1}`);
    cell(row).append(btn);
    btn.addEventListener('click', () => {
      cases = cases.filter((a) => a.id !== c.id);
      drawInputs();
      drawResults();
      (
        $('cases').querySelectorAll('button')[Math.min(i, cases.length - 1)] ||
        $('entry').querySelector('button')
      ).focus();
    });
  });
  $('clear').disabled = !cases.length;
}

// Batch results and chart overlays
const fmt = (n, d = 5) =>
  Number.isFinite(n) ? Number(n.toPrecision(d)).toString() : '\u2014';
function drawResults() {
  const focus = $('focus'),
    old = focus.value;
  results = cases.map(solve);
  options(focus, [
    ['', 'All cases'],
    ...cases.map((c, i) => [String(c.id), `${i + 1}. ${caseName(c)}`]),
  ]);
  focus.value = cases.some((c) => String(c.id) === old) ? old : '';
  $('total').textContent = cases.length;
  $('passed').textContent = results.filter((r) => r.level === 'ok').length;
  $('review').textContent = results.filter((r) => r.level !== 'ok').length;
  $('export').disabled = !cases.length;
  focus.disabled = !cases.length;
  drawSelection();
}
function drawSelection() {
  const selected = $('focus').value,
    body = $('output');
  body.replaceChildren();
  if (!cases.length) empty(body, 'Results appear when cases are added.', 10);
  cases.forEach((c, i) => {
    const r = results[i],
      row = body.insertRow();
    if (String(c.id) === selected) row.className = 'selected';
    [
      i + 1 + '. ' + caseName(c),
      fmt(r.app),
      fmt(r.a),
      fmt(r.b),
      fmt(r.r),
      fmt(r.x),
      fmt(r.y),
      fmt(r.ratio, 3),
    ].forEach((v) => cell(row, v));
    const badge = document.createElement('span');
    badge.className = 'pill ' + r.level;
    badge.textContent = r.theory;
    cell(row).append(badge);
    mathText(
      cell(row),
      [r.method, ...r.flags]
        .filter(Boolean)
        .join(' | ')
        .replace('H/Hb > 0.9', '{near}')
        .replace('Relative depth < 0.003', 'Relative depth {shallow}')
        .replace(
          'Enter positive H, d and T',
          'Enter positive {H}, {d} and {T}',
        ),
    );
  });
  const selectedIndex = cases.findIndex((c) => String(c.id) === selected);
  const readout = results[selectedIndex];
  $('current-readout').hidden = !readout;
  if (readout) {
    $('readout-title').textContent =
      `Case ${selectedIndex + 1}: ${caseName(cases[selectedIndex])}`;
    for (const key of ['a', 'b', 'r'])
      $('readout-' + key).textContent = fmt(readout[key]);
    $('readout-note').textContent = readout.p2
      ? 'The dashed guides show the selected marker coordinates.'
      : 'This case has no marker on Figure 5.2.';
  }
  const theoryReadout = results[selectedIndex];
  document.querySelector('.theory-readout').hidden = !theoryReadout;
  if (theoryReadout) {
    $('theory-title').textContent =
      `Case ${selectedIndex + 1}: ${caseName(cases[selectedIndex])}`;
    for (const key of ['x', 'y'])
      $('theory-' + key).textContent = fmt(theoryReadout[key]);
    $('theory-note').textContent = theoryReadout.p3
      ? `${theoryReadout.theory}. Dashed guides mark the x and y coordinates.`
      : `${theoryReadout.theory}. No marker on Figure 5.3.`;
  }
  for (const n of [2, 3]) {
    const svg = $('plot' + n);
    svg.replaceChildren();
    let count = 0;
    if (n === 3 && theoryReadout?.p3) {
      const [x, y] = theoryReadout.p3;
      for (const [x1, y1, x2, y2] of [
        [192, y, x, y],
        [x, y, x, 1066],
      ]) {
        const line = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'line',
        );
        line.setAttribute('class', 'guide');
        for (const [k, v] of Object.entries({ x1, y1, x2, y2 }))
          line.setAttribute(k, v);
        svg.append(line);
      }
    }
    if (n === 2 && selectedIndex >= 0 && readout?.p2) {
      const [x, y] = readout.p2;
      for (const [x1, y1, x2, y2] of [
        [134, y, x, y],
        [x, y, x, 586],
      ]) {
        const line = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'line',
        );
        for (const [k, v] of Object.entries({ x1, y1, x2, y2 }))
          line.setAttribute(k, v);
        line.setAttribute('class', 'guide');
        svg.append(line);
      }
    }
    const order = cases
      .map((c, i) => ({ i, active: String(c.id) === selected }))
      .sort((a, b) => Number(a.active) - Number(b.active));
    for (const { i, active } of order) {
      const p = results[i]['p' + n];
      if (!p) continue;
      count++;
      const add = (tag, attrs, text) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        if (active) el.setAttribute('class', 'active');
        if (text) el.textContent = text;
        svg.append(el);
      };
      add('circle', { cx: p[0], cy: p[1], r: active ? 17 : 13 });
      add('text', { x: p[0], y: p[1] }, String(i + 1));
    }
    const chosen = cases.findIndex((c) => String(c.id) === selected);
    mathText(
      $('legend' + n),
      `${count} of ${cases.length} cases plotted. Markers use batch row numbers.${chosen >= 0 && !results[chosen]['p' + n] ? ' Selected case is not plottable here.' : ''}${n === 2 ? ' Direct {app} entries are not plotted.' : ''}`,
    );
  }
}

// Form labels and mathematical notation
function mathText(el, text) {
  el.replaceChildren();
  for (const part of text.split(/(\{[a-z]+\})/)) {
    const key = part.slice(1, -1);
    if (part.startsWith('{') && Object.hasOwn(mathMarkup, key)) {
      const span = document.createElement('span');
      span.className = 'math';
      span.innerHTML = mathMarkup[key];
      el.append(span);
    } else el.append(part);
  }
}
function entryMode() {
  const m = $('mode').value;
  mathText(
    $('extra-text'),
    m === 'direct'
      ? 'Apparent period, {app} ({s})'
      : m === 'none'
        ? extraLabel(m)
        : 'Signed in-line current, {vi} ({speed})',
  );
  $('extra').disabled = m === 'none';
  mathText($('method-hint'), hints[m]);
}

// Form and batch event handlers
options($('mode'), Object.entries(shortModes));
entryMode();
$('mode').addEventListener('change', entryMode);
$('entry').addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = $('input-status');
  msg.textContent = '';
  if (cases.length >= MAX) {
    msg.textContent = 'Batch limit: 100 cases.';
    return;
  }
  const c = make(
    ['name', 'h', 'd', 't', 'mode', 'extra'].map((k) => $(k).value),
  );
  const r = solve(c);
  if (r.app === undefined) {
    mathText(
      msg,
      r.flags[0].replace(
        'Enter positive H, d and T',
        'Enter positive {H}, {d} and {T}',
      ),
    );
    return;
  }
  cases.push(c);
  $('name').value = '';
  drawInputs();
  drawResults();
  $('name').focus();
});
$('examples').addEventListener('click', () => {
  if (cases.length + examples.length > MAX) {
    $('input-status').textContent =
      'Not enough room to add the three examples.';
    return;
  }
  cases.push(...examples.map(make));
  $('input-status').textContent = '';
  drawInputs();
  drawResults();
});
$('clear').addEventListener('click', () => {
  if (!window.confirm('Clear all cases in this session?')) return;
  cases = [];
  $('input-status').textContent = '';
  drawInputs();
  drawResults();
  $('name').focus();
});
$('focus').addEventListener('change', drawSelection);

// CSV export
$('export').addEventListener('click', () => {
  const rows = [
    [
      'Case',
      'H (m)',
      'd (m)',
      'T (s)',
      'Correction mode',
      'Vi (m/s)',
      'Supplied Tapp (s)',
      'Tapp (s)',
      'd/(gT^2)',
      'Vi/(gT)',
      'Tapp/T',
      'd/(gTapp^2)',
      'H/(gTapp^2)',
      'H/Hb approx',
      'Theory',
      'Status',
      'Method',
      'Checks',
    ],
  ];
  cases.forEach((c, i) => {
    const r = results[i];
    const safe = caseName(c).replace(/^[\s]*[=+@-]/, (m) => "'" + m);
    rows.push([
      safe,
      number(c.h),
      number(c.d),
      number(c.t),
      modes[c.mode],
      c.mode === 'direct' ? '' : c.mode === 'none' ? 0 : number(c.extra),
      c.mode === 'direct' ? number(c.extra) : '',
      r.app,
      r.a,
      r.b,
      r.r,
      r.x,
      r.y,
      r.ratio,
      r.theory,
      r.level,
      r.method,
      r.flags.join(' | '),
    ]);
  });
  const csv = rows
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            String(
              v == null || (typeof v === 'number' && !Number.isFinite(v))
                ? ''
                : v,
            ).replaceAll('"', '""') +
            '"',
        )
        .join(','),
    )
    .join('\r\n');
  const url = URL.createObjectURL(
    new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wave-theory-results.csv';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// Logo and initial render
const logo = $('logo');
function showLogo() {
  logo.hidden = false;
  $('logo-placeholder').hidden = true;
}
logo.addEventListener('load', showLogo);
if (logo.complete && logo.naturalWidth) showLogo();
typeset();
cases = examples.map(make);
drawInputs();
drawResults();
