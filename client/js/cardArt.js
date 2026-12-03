'use strict';

/* FATEBOUND — Card artwork
   Deterministic SVG illustrations: one unique drawing per card, consistent
   flat anime-inspired cartoon style, zero external assets. */

const ELEMENT_COLORS = {
  flame:   ['#ef4444', '#f97316', '#fee2e2', '#7f1d1d'],
  tide:    ['#06b6d4', '#22d3ee', '#cffafe', '#0c4a6e'],
  gale:    ['#38bdf8', '#67e8f9', '#eff6ff', '#0c4a6e'],
  stone:   ['#64748b', '#94a3b8', '#f1f5f9', '#1e293b'],
  arcane:  ['#c084fc', '#d8b4fe', '#faf5ff', '#4c1d95'],
  colorless: ['#94a3b8', '#cbd5a1', '#f8fafc', '#334155'],
};

function srci(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  return h;
}
function rng(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    if (seed < 0) seed += 2147483647;
    return (seed - 1) / 2147483646;
  };
}
function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function eyes(r, cx, cy, size, style) {
  const dx = size * 0.55;
  const dy = cy;
  const ex = size * 0.42;
  const parts = [];
  const left = cx - dx, right = cx + dx;
  if (style === 'dots') {
    parts.push(`<circle cx="${left}" cy="${dy}" r="${ex*0.45}" fill="#111827"/>`);
    parts.push(`<circle cx="${right}" cy="${dy}" r="${ex*0.45}" fill="#111827"/>`);
    parts.push(`<circle cx="${left+ex*0.18}" cy="${dy-ex*0.18}" r="${ex*0.18}" fill="#fff"/>`);
    parts.push(`<circle cx="${right+ex*0.18}" cy="${dy-ex*0.18}" r="${ex*0.18}" fill="#fff"/>`);
  } else if (style === 'lashes') {
    parts.push(`<ellipse cx="${left}" cy="${dy-dy*0.03}" rx="${ex*0.95}" ry="${ex*0.5}" fill="#111827"/>`);
    parts.push(`<ellipse cx="${right}" cy="${dy-dy*0.03}" rx="${ex*0.95}" ry="${ex*0.5}" fill="#111827"/>`);
    for (let s = -1; s <= 1; s += 2) {
      parts.push(`<path d="M ${left-ex*0.65} ${dy-ex*0.55} Q ${left} ${dy-ex*0.9} ${left+ex*0.65*s} ${dy-ex*0.55}" fill="none" stroke="#111827" stroke-width="${ex*0.12}" stroke-linecap="round"/>`);
      parts.push(`<path d="M ${right-ex*0.65*s} ${dy-ex*0.55} Q ${right} ${dy-ex*0.9} ${right+ex*0.65} ${dy-ex*0.55}" fill="none" stroke="#111827" stroke-width="${ex*0.12}" stroke-linecap="round"/>`);
    }
    parts.push(`<circle cx="${left}" cy="${dy}" r="${ex*0.3}" fill="#111827"/>`);
    parts.push(`<circle cx="${right}" cy="${dy}" r="${ex*0.3}" fill="#111827"/>`);
    parts.push(`<circle cx="${left+ex*0.14}" cy="${dy-ex*0.14}" r="${ex*0.16}" fill="#fff"/>`);
    parts.push(`<circle cx="${right+ex*0.14}" cy="${dy-ex*0.14}" r="${ex*0.16}" fill="#fff"/>`);
  } else if (style === 'angry') {
    parts.push(`<path d="M ${left-ex*0.75} ${dy-ex*0.6} Q ${left} ${dy-ex*1.1} ${left+ex*0.75} ${dy-ex*0.6}" fill="none" stroke="#7f1d1d" stroke-width="${ex*0.14}" stroke-linecap="round"/>`);
    parts.push(`<path d="M ${right-ex*0.75} ${dy-ex*0.6} Q ${right} ${dy-ex*1.1} ${right+ex*0.75} ${dy-ex*0.6}" fill="none" stroke="#7f1d1d" stroke-width="${ex*0.14}" stroke-linecap="round"/>`);
    parts.push(`<rect x="${left-ex*0.3}" y="${dy-ex*0.14}" width="${ex*0.6}" height="${ex*0.42}" rx="${ex*0.1}" fill="#111827"/>`);
    parts.push(`<rect x="${right-ex*0.3}" y="${dy-ex*0.14}" width="${ex*0.6}" height="${ex*0.42}" rx="${ex*0.1}" fill="#111827"/>`);
  } else if (style === 'sparkle') {
    parts.push(`<circle cx="${left}" cy="${dy}" r="${ex*0.5}" fill="#334155"/>`);
    parts.push(`<circle cx="${right}" cy="${dy}" r="${ex*0.5}" fill="#334155"/>`);
    parts.push(`<circle cx="${left}" cy="${dy}" r="${ex*0.2}" fill="#fff"/>`);
    parts.push(`<circle cx="${right}" cy="${dy}" r="${ex*0.2}" fill="#fff"/>`);
    parts.push(`<path d="M ${left-ex*0.55} ${dy} L ${left+ex*0.55} ${dy} M ${left} ${dy-ex*0.55} L ${left} ${dy+ex*0.55}" fill="none" stroke="#fff" stroke-width="${ex*0.1}" stroke-linecap="round"/>`);
    parts.push(`<path d="M ${right-ex*0.55} ${dy} L ${right+ex*0.55} ${dy} M ${right} ${dy-ex*0.55} L ${right} ${dy+ex*0.55}" fill="none" stroke="#fff" stroke-width="${ex*0.1}" stroke-linecap="round"/>`);
  } else {
    parts.push(`<ellipse cx="${left}" cy="${dy}" rx="${ex*0.9}" ry="${ex*0.5}" fill="#334155"/>`);
    parts.push(`<ellipse cx="${right}" cy="${dy}" rx="${ex*0.9}" ry="${ex*0.5}" fill="#334155"/>`);
    parts.push(`<circle cx="${left+ex*0.2}" cy="${dy-ex*0.12}" r="${ex*0.22}" fill="#fff"/>`);
    parts.push(`<circle cx="${right+ex*0.2}" cy="${dy-ex*0.12}" r="${ex*0.22}" fill="#fff"/>`);
  }
  return parts.join('');
}

function mouth(r, cx, cy, size, style) {
  const mx = cx, my = cy + size * 0.18;
  const w = size * 0.45;
  if (style === 'smile') {
    return `<path d="M ${mx-w*0.45} ${my} Q ${mx} ${my+w*0.42} ${mx+w*0.45} ${my}" fill="none" stroke="${pick(r,['#ef4444','#06b6d4','#c084fc','#fbbf24'])}" stroke-width="${size*0.09}" stroke-linecap="round"/>`;
  }
  if (style === 'grin') {
    return `<path d="M ${mx-w*0.4} ${my-w*0.05} L ${mx-w*0.1} ${my+w*0.12} L ${mx+w*0.4} ${my-w*0.05}" fill="none" stroke="#111827" stroke-width="${size*0.1}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (style === 'fang') {
    return `<path d="M ${mx-w*0.42} ${my} L ${mx} ${my+w*0.35} L ${mx+w*0.42} ${my}" fill="none" stroke="#111827" stroke-width="${size*0.11}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (style === 'small') {
    return `<path d="M ${mx-w*0.25} ${my} L ${mx+w*0.25} ${my}" fill="none" stroke="#111827" stroke-width="${size*0.1}" stroke-linecap="round"/>`;
  }
  return `<path d="M ${mx-w*0.3} ${my+w*0.05} Q ${mx} ${my+w*0.4} ${mx+w*0.3} ${my+w*0.05}" fill="none" stroke="#111827" stroke-width="${size*0.1}" stroke-linecap="round"/>`;
}

function blush(r, cx, cy, size, color) {
  return `<ellipse cx="${cx-size*0.5}" cy="${cy+size*0.28}" rx="${size*0.22}" ry="${size*0.11}" fill="${color}" opacity="0.55" filter="blur(2px)"/><ellipse cx="${cx+size*0.5}" cy="${cy+size*0.28}" rx="${size*0.22}" ry="${size*0.11}" fill="${color}" opacity="0.55" filter="blur(2px)"/>`;
}

function accessory(r, cx, cy, size, motif, accent) {
  const a = [];
  if (motif === 'fox' || motif === 'drake' || motif === 'tyrant') {
    a.push(`<path d="M ${cx-size*0.35} ${cy-size*0.55} Q ${cx-size*0.5} ${cy-size*1.15} ${cx-size*0.1} ${cy-size*0.4} L ${cx-size*0.05} ${cy-size*0.35} Q ${cx} ${cy-size*0.9} ${cx+size*0.1} ${cy-size*0.4} L ${cx+size*0.35} ${cy-size*0.55} Q ${cx+size*0.5} ${cy-size*1.15} ${cx+size*0.35} ${cy-size*0.45}" fill="${accent}"/>`);
  } else if (motif === 'sword' || motif === 'dagger' || motif === 'blade' || motif === 'mace') {
    a.push(`<rect x="${cx-size*0.05}" y="${cy-size*0.95}" width="${size*0.1}" height="${size*0.45}" rx="${size*0.03}" fill="#cbd5a1"/><rect x="${cx-size*0.12}" y="${cy-size*0.55}" width="${size*0.24}" height="${size*0.06}" rx="${size*0.02}" fill="#94a3b8"/>`);
  } else if (motif === 'staff') {
    a.push(`<rect x="${cx-size*0.06}" y="${cy-size*0.9}" width="${size*0.12}" height="${size*0.5}" rx="${size*0.04}" fill="#78716c"/><circle cx="${cx}" cy="${cy-size*0.45}" r="${size*0.14}" fill="${accent}"/>`);
  } else if (motif === 'shield') {
    a.push(`<path d="M ${cx} ${cy-size*0.75} L ${cx-size*0.4} ${cy-size*0.15} Q ${cx-size*0.45} ${cy+size*0.05} ${cx} ${cy+size*0.1} Q ${cx+size*0.45} ${cy+size*0.05} ${cx+size*0.4} ${cy-size*0.15} Z" fill="#94a3b8"/>`);
  } else if (motif === 'wings') {
    a.push(`<path d="M ${cx-size*0.5} ${cy-size*0.2} Q ${cx-size*0.9} ${cy-size*0.7} ${cx-size*0.35} ${cy-size*0.35}" fill="none" stroke="${accent}" stroke-width="${size*0.09}" stroke-linecap="round"/>`);
    a.push(`<path d="M ${cx+size*0.5} ${cy-size*0.2} Q ${cx+size*0.9} ${cy-size*0.7} ${cx+size*0.35} ${cy-size*0.35}" fill="none" stroke="${accent}" stroke-width="${size*0.09}" stroke-linecap="round"/>`);
  } else if (motif === 'leaves') {
    a.push(`<ellipse cx="${cx-size*0.45}" cy="${cy-size*0.55}" rx="${size*0.18}" ry="${size*0.3}" fill="#16a34a" transform="rotate(-20 ${cx-size*0.45} ${cy-size*0.55})"/>`);
    a.push(`<ellipse cx="${cx+size*0.45}" cy="${cy-size*0.55}" rx="${size*0.18}" ry="${size*0.3}" fill="#16a34a" transform="rotate(20 ${cx+size*0.45} ${cy-size*0.55})"/>`);
  } else if (motif === 'hat') {
    a.push(`<path d="M ${cx-size*0.45} ${cy-size*0.35} L ${cx} ${cy-size*0.85} L ${cx+size*0.45} ${cy-size*0.35} Z" fill="#7f1d1d"/>`);
    a.push(`<rect x="${cx-size*0.55}" y="${cy-size*0.32}" width="${size*1.1}" height="${size*0.05}" rx="${size*0.02}" fill="#fbbf24"/>`);
  } else if (motif === 'tail') {
    a.push(`<path d="M ${cx+size*0.4} ${cy+size*0.25} Q ${cx+size*0.85} ${cy+size*0.6} ${cx+size*0.5} ${cy+size*0.8}" fill="none" stroke="${accent}" stroke-width="${size*0.14}" stroke-linecap="round"/>`);
  } else if (motif === 'horns') {
    a.push(`<path d="M ${cx-size*0.3} ${cy-size*0.35} Q ${cx-size*0.5} ${cy-size*0.95} ${cx-size*0.1} ${cy-size*0.1}" fill="none" stroke="#475569" stroke-width="${size*0.12}" stroke-linecap="round"/>`);
    a.push(`<path d="M ${cx+size*0.3} ${cy-size*0.35} Q ${cx+size*0.5} ${cy-size*0.95} ${cx+size*0.1} ${cy-size*0.1}" fill="none" stroke="#475569" stroke-width="${size*0.12}" stroke-linecap="round"/>`);
  } else if (motif === 'rain') {
    for (let i = 0; i < 4; i++) {
      const ox = (i - 1.5) * size * 0.28;
      a.push(`<rect x="${cx+ox-size*0.03}" y="${cy-size*0.6}" width="${size*0.06}" height="${size*0.22}" rx="${size*0.02}" fill="#22d3ee"/>`);
    }
  }
  return a.join('');
}

function aura(size, accent) {
  return `<circle cx="50%" cy="50%" r="${size*0.62}" fill="${accent}" opacity="0.14"/><circle cx="50%" cy="50%" r="${size*0.42}" fill="${accent}" opacity="0.08"/>`;
}

function elementPattern(accent) {
  return `<rect width="100%" height="100%" fill="url(#elem-pat)"/><defs><pattern id="elem-pat" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="2" fill="${accent}" opacity="0.07"/></pattern></defs>`;
}

export function cardArt(card) {
  const s = srci(card.id + '|' + (card.code || ''));
  const r = rng(s);
  const [accent, accentLight, accentBg, accentDark] = ELEMENT_COLORS[card.element] || ELEMENT_COLORS.colorless;
  const size = 120;
  const cx = size / 2, cy = size / 2 + 4;

  const eyeStyles = ['dots', 'gentle', 'lashes', 'angry', 'sparkle'];
  const mouthStyles = ['smile', 'grin', 'fang', 'small', 'neutral'];
  const eyeStyle = pick(r, eyeStyles);
  const mouthStyle = pick(r, mouthStyles);
  const head = size * 0.42;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur"/>
        <feOffset in="blur" dx="0" dy="2" result="offsetBlur"/>
        <feComponentTransfer><feFuncA type="linear" slope="0.45"/></feComponentTransfer>
        <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    ${elementPattern(accentBg)}
    <circle cx="${cx}" cy="${cy}" r="${size*0.55}" fill="${accent}" opacity="0.10"/>
    <circle cx="${cx}" cy="${cy}" r="${size*0.28}" fill="rgba(255,255,255,0.85)"/>
    <circle cx="${cx}" cy="${cy}" r="${size*0.22}" fill="#ffffff"/>
    <circle cx="${cx-head*0.45}" cy="${cy-head*0.55}" r="${head*0.5}" fill="#ffffff" filter="url(#soft-shadow)"/>
    <circle cx="${cx+head*0.45}" cy="${cy-head*0.55}" r="${head*0.5}" fill="#ffffff" filter="url(#soft-shadow)"/>
    ${accessory(r, cx, cy, size, card.artwork.motif, accent)}
    ${eyes(r, cx, cy - 2, head, eyeStyle)}
    ${mouth(r, cx, cy, head, mouthStyle)}
    ${blush(r, cx, cy, head, '#f472b6')}
    <circle cx="${cx-head*0.45}" cy="${cy-head*0.55-head*0.12}" r="${head*0.07}" fill="#111827" opacity="0.8"/>
    <circle cx="${cx+head*0.45}" cy="${cy-head*0.55-head*0.12}" r="${head*0.07}" fill="#111827" opacity="0.8"/>
  </svg>`;
}
