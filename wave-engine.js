'use strict';

// Calculation engine. No DOM access; accepts a case and returns values and chart coordinates.
const WaveEngine = (() => {
  const G = 9.81;

  // Shared numerical helpers
  const lerp = (a, b, f) => a + (b - a) * f;
  function interpolate(rows, x, col = 1) {
    for (let i = 1; i < rows.length; i++) {
      if (x <= rows[i][0])
        return lerp(
          rows[i - 1][col],
          rows[i][col],
          (x - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]),
        );
    }
    return rows.at(-1)[col];
  }

  // Figure 5.2: Doppler correction and uniform-current solver
  // Figure 5.2 ordinate samples, read from the supplied chart; columns are depth parameters .01/.02/.04/.10.
  const doppler = [
    [-0.015, 0.85, 0.872, 0.888, 0.895],
    [-0.01, 0.9, 0.916, 0.929, 0.934],
    [-0.005, 0.95, 0.959, 0.963, 0.968],
    [0, 1, 1, 1, 1],
    [0.005, 1.05, 1.04, 1.034, 1.031],
    [0.01, 1.1, 1.08, 1.066, 1.059],
    [0.015, 1.15, 1.119, 1.096, 1.085],
    [0.02, 1.2, 1.156, 1.125, 1.113],
    [0.025, 1.25, 1.193, 1.155, 1.138],
  ];
  const inFig2 = (a, b) =>
    a >= 0.01 - 1e-12 &&
    a <= 0.1 + 1e-12 &&
    b >= -0.015 - 1e-12 &&
    b <= 0.025 + 1e-12;
  function chartRatio(a, b) {
    return interpolate(
      [0.01, 0.02, 0.04, 0.1].map((v, i) => [
        v,
        interpolate(doppler, Math.max(-0.015, Math.min(0.025, b)), i + 1),
      ]),
      Math.max(0.01, Math.min(0.1, a)),
    );
  }
  function bisect(f, lo, hi) {
    for (let i = 0; i < 80; i++) {
      const m = (lo + hi) / 2;
      if (f(m) > 0) hi = m;
      else lo = m;
    }
    return (lo + hi) / 2;
  }
  function uniformPeriod(d, t, u) {
    if (u === 0) return t;
    const omega = (2 * Math.PI) / t,
      c = Math.sqrt(G / d),
      intrinsic = (q) => c * Math.sqrt(q * Math.tanh(q));
    const cg = (q) => {
      if (q === 0) return Math.sqrt(G * d);
      const th = Math.tanh(q);
      return (
        (Math.sqrt(G * d) * (th + q * (1 - th * th))) / (2 * Math.sqrt(q * th))
      );
    };
    const f = (q) => intrinsic(q) + (q * u) / d - omega;
    let hi = 1;
    if (u < 0) {
      if (cg(0) + u <= 0)
        throw Error('Opposing current blocks the propagating branch.');
      while (cg(hi) + u > 0 && hi < 1e14) hi *= 2;
      if (cg(hi) + u > 0)
        throw Error('Unable to bracket the opposing-current branch.');
      hi = bisect((q) => -cg(q) - u, 0, hi);
      if (f(hi) <= 1e-10 * omega)
        throw Error('At or beyond the uniform-current blocking limit.');
    } else {
      while (f(hi) < 0 && hi < 1e14) hi *= 2;
      if (f(hi) < 0) throw Error('Unable to bracket the wave solution.');
    }
    const q = bisect(f, 0, hi),
      sig = intrinsic(q);
    if (!(sig > 0) || Math.abs(f(q)) > 1e-7 * omega)
      throw Error('Dispersion solver did not converge.');
    return (2 * Math.PI) / sig;
  }

  // Figure 5.3: Chart calibration and theory screening
  // Figure 5.3 calibration in source-image pixels. Curves are approximate traced samples.
  const X = (x) => 1107 + 349.5 * Math.log10(x / 0.2),
    Y = (y) => 30 + (1036 / 3) * Math.log10(0.05 / y);
  const breakCurve = [
    [192, 762],
    [240, 715],
    [300, 658],
    [400, 561],
    [500, 463],
    [600, 367],
    [625, 343],
    [650, 318],
    [675, 294],
    [700, 271],
    [750, 229],
    [800, 193],
    [850, 165],
    [900, 144],
    [950, 130],
    [1000, 122],
    [1050, 121],
    [1107, 121],
  ];
  const airy = [
    [443, 1066],
    [500, 995],
    [600, 873],
    [675, 783],
    [700, 750],
    [750, 689],
    [800, 638],
    [850, 598],
    [900, 568],
    [950, 545],
    [1000, 530],
    [1050, 521],
    [1107, 517],
  ];
  const stokes = [
    [674, 489],
    [700, 459],
    [750, 400],
    [800, 340],
    [850, 280],
    [900, 228],
    [950, 189],
    [1000, 162],
    [1050, 147],
    [1107, 142],
  ];
  // Row ordinate then boundaries separating >11/11, 11/9, 9/7, 7/5, and 5/3.
  // Only the part with all five clearly traceable solid curves is automated.
  const sf = [
    [485, 496, 537, 580, 627, 678],
    [500, 487, 529, 572, 618, 664],
    [540, 466, 509, 551, 596, 638],
    [580, 451, 492, 533, 577, 619],
    [620, 437, 477, 519, 561, 603],
    [660, 427, 465, 506, 548, 591],
    [700, 419, 456, 497, 538, 583],
    [735, 414, 451, 492, 533, 577],
    [775, 412, 447, 489, 530, 573],
  ];
  function theory(x, y) {
    const px = X(x),
      py = Y(y),
      flags = [];
    if (px < 192 || px > 1107 || py < 30 || py > 1066)
      return {
        theory: 'Outside Figure 5.3',
        level: 'warn',
        flags: ['No extrapolation; review the design case.'],
      };
    const bp = interpolate(breakCurve, px),
      ratio = 10 ** ((bp - py) / (1036 / 3));
    const p3 = [px, py];
    if (ratio >= 1)
      return {
        theory: 'At / above breaking curve',
        level: 'bad',
        flags: ['Do not select a regular-wave theory from this point.'],
        ratio,
        p3,
      };
    if (ratio > 0.9) flags.push('H/Hb > 0.9; review near-breaking kinematics.');
    if (x < 0.003)
      flags.push('Relative depth < 0.003; review order and applicability.');
    const a = px >= 443 ? interpolate(airy, px) : Infinity,
      s = px >= 674 ? interpolate(stokes, px) : Infinity;
    if (
      Math.abs(py - a) < 9 ||
      Math.abs(py - s) < 9 ||
      (Math.abs(px - 674) < 9 && py >= 480 && py <= 790)
    )
      flags.push('Near a theory boundary; compare adjacent options.');
    let label;
    if (py >= a) label = 'Linear / Airy or SF 3';
    else if (px >= 674 && py >= s) label = 'Stokes V or SF 3';
    else if (py > 775 || py < 485) {
      // Order lines merge near breaking or are dashed at the low end. Require a chart read.
      label = 'Stream Function; read order on chart';
      flags.push('Order not automated in this part of the chart.');
    } else {
      const cuts = [1, 2, 3, 4, 5].map((i) => interpolate(sf, py, i));
      const order = ['>11', '11', '9', '7', '5', '3'][
        cuts.filter((c) => px >= c).length
      ];
      label = 'Stream Function ' + order;
      if (cuts.some((c) => Math.abs(px - c) < 9))
        flags.push('Near an order boundary; check adjacent orders.');
    }
    return {
      theory: label,
      level: flags.length ? 'warn' : 'ok',
      flags,
      ratio,
      p3,
    };
  }

  // Case validation and calculation
  const number = (v) => (String(v).trim() === '' ? NaN : Number(v));
  function solve(c) {
    try {
      const [h, d, t, u] = [c.h, c.d, c.t, c.extra].map(number);
      if (![h, d, t].every((v) => Number.isFinite(v) && v > 0 && v <= 1e5))
        throw Error(
          'Enter positive H, d and T (each at most 100,000 in SI units).',
        );
      if (c.mode !== 'none' && (!Number.isFinite(u) || Math.abs(u) > 1e5))
        throw Error('Enter a finite correction input.');
      const a = d / (G * t * t),
        b = u / (G * t);
      let app = t,
        method = 'No in-line current';
      if (c.mode === 'direct') {
        if (u <= 0) throw Error('Apparent period must be positive.');
        app = u;
        method = 'User-supplied apparent period';
      } else if (c.mode === 'slab') {
        if (d < 50 || !inFig2(a, b))
          throw Error(
            'Slab mode requires depth at least 50 m and a point within Figure 5.2.',
          );
        app = t * chartRatio(a, b);
        method = 'Figure 5.2 (slab approximation)';
      } else if (c.mode === 'annex' || c.mode === 'auto') {
        const exact = uniformPeriod(d, t, u);
        if (c.mode === 'auto' && a < 0.01) {
          app = t * (1 + u / Math.sqrt(G * d));
          method = 'API shallow approximation';
        } else if (c.mode === 'auto' && inFig2(a, b)) {
          app = t * chartRatio(a, b);
          method = 'Figure 5.2 interpolation';
        } else {
          app = exact;
          method = 'Annex B (uniform current)';
        }
      }
      if (!(app > 0) || !Number.isFinite(app))
        throw Error('Apparent period is not physically valid.');
      const x = d / (G * app * app),
        y = h / (G * app * app),
        r = app / t;
      if (!Number.isFinite(x) || !Number.isFinite(y))
        throw Error('Inputs produce non-finite chart coordinates.');
      const p2 =
        c.mode !== 'direct' &&
        inFig2(a, c.mode === 'none' ? 0 : b) &&
        r >= 0.85 - 1e-12 &&
        r <= 1.25 + 1e-12
          ? [
              134 + (824 * ((c.mode === 'none' ? 0 : b) + 0.015)) / 0.04,
              586 - (561 * (r - 0.85)) / 0.4,
            ]
          : null;
      return {
        app,
        x,
        y,
        a,
        b: c.mode === 'direct' ? null : c.mode === 'none' ? 0 : b,
        r,
        method,
        p2,
        ...theory(x, y),
      };
    } catch (e) {
      return {
        theory: 'Invalid / unresolved',
        level: 'bad',
        flags: [e.message],
      };
    }
  }

  return Object.freeze({ solve, number });
})();
