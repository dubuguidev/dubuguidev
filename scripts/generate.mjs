// Renders every README graphic in dark and light: `node scripts/generate.mjs`.
// Fonts are inlined because an SVG loaded through <img> cannot fetch external files.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const readAsset = (path, encoding) => readFileSync(new URL(`assets/${path}`, root), encoding);
const outputDirectory = new URL('assets/ui/', root);
const miraStroke = readAsset('mira.path.svg', 'utf8');

const fontFace = (family, file) =>
  `@font-face{font-family:${family};font-weight:100 800;src:url(data:font/woff2;base64,${readAsset(`fonts/${file}`, 'base64')}) format('woff2')}`;
const fonts = fontFace('Sora', 'sora-latin-variable.woff2') + fontFace('Jakarta', 'plus-jakarta-sans-latin-variable.woff2');

const themes = {
  dark: { background: '#0D0E10', surface: '#141518', line: '#26282E', ink: '#F4F5F7', muted: '#9BA0AA', accent: '#EFAD12', glow: 0.16 },
  light: { background: '#FBFAF7', surface: '#FFFFFF', line: '#E4E0D6', ink: '#16171A', muted: '#5F636C', accent: '#96690A', glow: 0.12 },
};

const motion = `
.draw{stroke-dasharray:1;animation:draw 2.2s cubic-bezier(.65,0,.25,1) both}
.reveal{transform-origin:500px 470px;animation:reveal 1.6s .9s cubic-bezier(.65,0,.25,1) both}
.rise{animation:rise .9s cubic-bezier(.2,.8,.2,1) both}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.6s ease-out infinite}
.breathe{animation:breathe 4s ease-in-out infinite}
.spin{animation:spin 60s linear infinite}
.flow{stroke-dasharray:4 8;animation:flow 1.8s linear infinite}
@keyframes draw{from{stroke-dashoffset:1}}
@keyframes reveal{from{transform:scale(0)}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}}
@keyframes pulse{from{transform:scale(1);opacity:.7}to{transform:scale(3.2);opacity:0}}
@keyframes breathe{50%{opacity:.35}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes flow{to{stroke-dashoffset:-24}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.pulse{opacity:0}}`;

const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function text(x, y, content, { size = 15, weight = 400, fill, family = 'Jakarta', spacing = 0, anchor = 'start', delay } = {}) {
  const animation = delay === undefined ? '' : ` class="rise" style="animation-delay:${delay}s"`;
  return `<text x="${x}" y="${y}" font-family="${family},system-ui,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" letter-spacing="${spacing}" text-anchor="${anchor}"${animation}>${escape(content)}</text>`;
}

const lines = (x, y, rows, lineHeight, options) => rows.map((row, index) => text(x, y + index * lineHeight, row, options)).join('');

const label = (x, y, content, theme, options = {}) =>
  text(x, y, content.toUpperCase(), { size: 11, weight: 700, spacing: 2.4, fill: theme.accent, ...options });

// The studio's sight mark, drawn on a 1000x1000 grid and fitted to the requested centre and radius.
function mira(centerX, centerY, radius, theme, id) {
  const scale = radius / 290;
  return `<g transform="translate(${centerX - 500 * scale},${centerY - 470 * scale}) scale(${scale})">
<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><circle class="reveal" cx="500" cy="470" r="520" fill="#fff"/></mask>
<circle class="draw" pathLength="1" cx="500" cy="470" r="290" fill="none" stroke="${theme.accent}" stroke-width="${Math.max(10.5, 1.4 / scale)}" transform="rotate(-90 500 470)"/>
<g mask="url(#${id})" fill="${theme.accent}">${miraStroke}</g></g>`;
}

function brackets(width, height, theme, size = 16) {
  return `<path d="M1 ${size}V1H${size}M${width - size} ${height - 1}H${width - 1}V${height - size}" fill="none" stroke="${theme.accent}" stroke-width="2"/>`;
}

function frame(width, height, title, theme, body, { fill = theme.surface, corners = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(title)}">
<title>${escape(title)}</title><style>${fonts}${motion}</style>
<defs><radialGradient id="glow"><stop offset="0" stop-color="${theme.accent}" stop-opacity="${theme.glow}"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></radialGradient>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${theme.muted}" fill-opacity=".22"/></pattern>
<clipPath id="card"><rect width="${width}" height="${height}" rx="3"/></clipPath></defs>
<g clip-path="url(#card)"><rect width="${width}" height="${height}" fill="${fill}"/>${body}</g>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="3" fill="none" stroke="${theme.line}"/>${corners ? brackets(width, height, theme) : ''}</svg>`;
}

const backdrop = (width, height, glowX, glowY, radius) =>
  `<rect width="${width}" height="${height}" fill="url(#dots)"/><circle class="breathe" cx="${glowX}" cy="${glowY}" r="${radius}" fill="url(#glow)"/>`;

const axes = (x, y, width, height, theme) =>
  `<path d="M0 ${y}H${width}M${x} 0V${height}" stroke="${theme.line}" fill="none"/>`;

const heroTitle = 'Gabriel Brandão Costa — Full-Stack Developer';

const heroWide = (theme) => frame(830, 440, heroTitle, theme, `
${backdrop(830, 440, 650, 200, 300)}${axes(650, 200, 830, 440, theme)}
<circle class="spin" style="transform-origin:650px 200px" cx="650" cy="200" r="150" fill="none" stroke="${theme.muted}" stroke-opacity=".45" stroke-dasharray="1 10"/>
${mira(650, 200, 96, theme, 'sight')}
${label(44, 58, 'Full-Stack Developer', theme)}
${text(786, 58, '12.97° S  38.50° W', { size: 11, weight: 600, spacing: 1.5, fill: theme.muted, anchor: 'end' })}
${text(40, 172, 'Gabriel', { size: 92, weight: 800, family: 'Sora', spacing: -4, fill: theme.ink, delay: 0.15 })}
${text(40, 262, 'Brandão', { size: 92, weight: 800, family: 'Sora', spacing: -4, fill: theme.ink, delay: 0.3 })}
${text(42, 340, 'Systems that hold up', { size: 30, weight: 300, family: 'Sora', spacing: -0.5, fill: theme.muted, delay: 0.5 })}
${text(42, 380, 'in production.', { size: 30, weight: 600, family: 'Sora', spacing: -0.5, fill: theme.accent, delay: 0.65 })}
${text(786, 380, 'Salvador, Brazil', { size: 13, weight: 600, fill: theme.ink, anchor: 'end' })}
${text(786, 402, 'Founder @ Vértice Studio', { size: 13, fill: theme.muted, anchor: 'end' })}`, { fill: theme.background });

const heroNarrow = (theme) => frame(390, 520, heroTitle, theme, `
${backdrop(390, 520, 195, 135, 220)}${axes(195, 135, 390, 250, theme)}
${mira(195, 135, 72, theme, 'sight')}
${label(195, 285, 'Full-Stack Developer', theme, { anchor: 'middle' })}
${text(195, 350, 'Gabriel', { size: 68, weight: 800, family: 'Sora', spacing: -3, fill: theme.ink, anchor: 'middle', delay: 0.15 })}
${text(195, 418, 'Brandão', { size: 68, weight: 800, family: 'Sora', spacing: -3, fill: theme.ink, anchor: 'middle', delay: 0.3 })}
${text(195, 460, 'Systems that hold up', { size: 22, weight: 300, family: 'Sora', fill: theme.muted, anchor: 'middle', delay: 0.5 })}
${text(195, 490, 'in production.', { size: 22, weight: 600, family: 'Sora', fill: theme.accent, anchor: 'middle', delay: 0.65 })}`, { fill: theme.background });

// Each project gets its own small diagram, centred on (0,0) in a box of roughly 110x90.
const glyphs = {
  korvo: (t) => [-1, 0, 1].flatMap((column) => [-1, 0, 1].map((row) =>
    `<rect class="breathe" style="animation-delay:${((column + 1) + (row + 1)) * 0.45}s" x="${column * 44 - 18}" y="${row * 44 - 18}" width="36" height="36" rx="3" fill="${column === 0 && row === 0 ? t.accent : 'none'}" stroke="${t.accent}" stroke-width="1.5"/>`)).join(''),
  plancash: (t) => [26, 44, 34, 62, 78].map((height, index) =>
    `<rect class="rise" style="animation-delay:${index * 0.12}s" x="${index * 20 - 48}" y="${38 - height}" width="11" height="${height}" fill="${index === 4 ? t.accent : t.muted}" fill-opacity="${index === 4 ? 1 : 0.4}"/>`).join('') +
    `<path d="M-54 39H50" stroke="${t.muted}"/>`,
  vertice: (t) => `<g stroke="${t.accent}" stroke-width="7">${mira(-4, 0, 34, t, 'glyph')}</g>`,
  beckys: (t) => [96, 70, 46, 22].map((width, index) =>
    `<rect class="rise" style="animation-delay:${index * 0.15}s" x="${-width / 2}" y="${index * 20 - 38}" width="${width}" height="12" rx="2" fill="${index === 3 ? t.accent : 'none'}" stroke="${t.accent}" stroke-width="1.5"/>`).join(''),
  globalmicro: (t) => `<g fill="none" stroke="${t.accent}" stroke-width="1.5"><rect x="-46" y="-36" width="56" height="56" rx="4"/><rect x="-10" y="-16" width="56" height="56" rx="4"/></g><rect class="breathe" x="-10" y="-16" width="20" height="36" fill="${t.accent}"/>`,
  calibre: (t) => `<circle r="42" fill="none" stroke="${t.muted}" stroke-width="1.5"/><circle r="35" fill="none" stroke="${t.accent}" stroke-width="5" stroke-dasharray="1.5 16.8"/>
<path d="M0 0L-17 -11M0 0L9 -25" stroke="${t.ink}" stroke-width="3" stroke-linecap="round"/><path class="spin" style="animation-duration:12s" d="M0 8V-32" stroke="${t.accent}" stroke-width="1.5"/><circle r="3.5" fill="${t.accent}"/>`,
  sefip: (t) => `<g fill="none" stroke="${t.muted}" stroke-width="1.5"><path d="M-48 -38H-20L-10 -28V32H-48Z"/><path d="M-40 -14H-18M-40 -2H-18M-40 10H-26"/></g>
<path class="flow" d="M-4 -2H26" stroke="${t.accent}" stroke-width="2"/><rect x="28" y="-20" width="30" height="36" rx="3" fill="none" stroke="${t.accent}" stroke-width="1.5"/><path d="M35 -2L41 4L51 -8" fill="none" stroke="${t.accent}" stroke-width="2.5"/>`,
};

const projects = [
  { id: 'plancash', name: 'PlanCash', status: 'Production', pitch: ['Personal finance with shared', 'household budgets, invite links', 'and credit-card logic.'], stack: 'Next.js 16 · React 19 · Prisma · PostgreSQL' },
  { id: 'vertice', name: 'Vértice Studio', status: 'Live', pitch: ['Studio website and lead-driven', 'portfolio, with an admin space', 'for leads and page models.'], stack: 'Vite 6 · React 18 · Tailwind · Neon' },
  { id: 'beckys', name: 'TheBeckys Clube', status: 'Production', pitch: ['Landing page plus internal CRM:', 'lead pipeline, buyer history', 'and server-side permissions.'], stack: 'React 18 · Vite · Neon · Vercel Functions' },
  { id: 'globalmicro', name: 'GlobalMicro', status: 'Active', pitch: ['Two micro-SaaS on one app with', 'shared auth, billing, admin and', 'LGPD data export and deletion.'], stack: 'Next.js 16 · Supabase · Mercado Pago' },
  { id: 'calibre', name: 'Calibre', status: 'In development', pitch: ['Social network for watch', 'collectors: collection, appraisers,', 'daily quiz and championships.'], stack: 'Next.js 16 · Prisma 7 · PostgreSQL 17 · Stripe' },
  { id: 'sefip', name: 'SEFIP Intel', status: 'In development', pitch: ['Payroll platform: PDF extraction,', 'operator approval, SEFIP 8.4', 'files and a full audit trail.'], stack: 'Python 3.14 · Django · PostgreSQL 17 · Docker' },
];

function statusBadge(x, y, status, theme) {
  const isShipped = status !== 'In development';
  const dot = isShipped
    ? `<circle class="pulse" cx="${x}" cy="${y - 4}" r="3.5" fill="${theme.accent}"/><circle cx="${x}" cy="${y - 4}" r="3.5" fill="${theme.accent}"/>`
    : `<circle cx="${x}" cy="${y - 4}" r="3" fill="none" stroke="${theme.accent}" stroke-width="1.5"/>`;
  return dot + label(x + 12, y, status, theme, { size: 10, fill: theme.muted });
}

const projectCard = (project) => (theme) => frame(410, 270, `${project.name} — ${project.pitch.join(' ')}`, theme, `
<circle cx="335" cy="70" r="120" fill="url(#glow)"/>
<g transform="translate(334,66) scale(.82)">${glyphs[project.id](theme)}</g>
${statusBadge(30, 37, project.status, theme)}
${text(26, 108, project.name, { size: 29, weight: 700, family: 'Sora', spacing: -0.8, fill: theme.ink })}
${lines(26, 146, project.pitch, 24, { size: 16, fill: theme.muted })}
<path d="M26 222H384" stroke="${theme.line}"/>
${text(26, 248, project.stack, { size: 12, weight: 600, fill: theme.ink })}`);

const korvoTitle = 'KORVO — White-label, multi-company storefront platform';

const korvoWide = (theme) => frame(830, 330, korvoTitle, theme, `
${backdrop(830, 330, 660, 165, 260)}
<g transform="translate(660,165) scale(1.45)">${glyphs.korvo(theme)}</g>
${statusBadge(48, 48, 'Active · Featured', theme)}
${text(40, 132, 'KORVO', { size: 72, weight: 800, family: 'Sora', spacing: -2, fill: theme.ink })}
${lines(44, 178, ['White-label storefront platform. Each business gets', 'a branded catalog and an admin panel, and closes', 'the sale on WhatsApp.'], 26, { size: 17, fill: theme.muted })}
${text(44, 266, 'Enforced plan limits · 2FA Super Admin · Tenant isolation · Audit log', { size: 13, weight: 700, fill: theme.accent })}
${text(44, 298, 'Angular 22 · TypeScript · PostgreSQL · Vercel Functions · Playwright', { size: 12, weight: 600, fill: theme.ink })}`);

const korvoNarrow = (theme) => frame(390, 430, korvoTitle, theme, `
${backdrop(390, 430, 300, 90, 180)}
<g transform="translate(306,88) scale(.82)">${glyphs.korvo(theme)}</g>
${statusBadge(30, 40, 'Active · Featured', theme)}
${text(24, 184, 'KORVO', { size: 58, weight: 800, family: 'Sora', spacing: -2, fill: theme.ink })}
${lines(26, 224, ['White-label storefront platform. Each', 'business gets a branded catalog and', 'an admin panel, and closes the sale', 'on WhatsApp.'], 26, { size: 17, fill: theme.muted })}
${lines(26, 340, ['Plan limits · 2FA Super Admin', 'Tenant isolation · Audit log'], 22, { size: 14, weight: 700, fill: theme.accent })}
${text(26, 402, 'Angular 22 · TypeScript · PostgreSQL', { size: 13, weight: 600, fill: theme.ink })}`);

const stack = [
  ['Languages', ['TypeScript · JavaScript · Python · SQL']],
  ['Front-end', ['Angular · React · Next.js · Vite', 'Tailwind · Framer Motion']],
  ['Back-end', ['Node.js · NestJS · Django · Prisma · Zod']],
  ['Data', ['PostgreSQL · Supabase · Neon · Redis']],
  ['Infra & QA', ['Docker · Podman · Nginx · Vercel · Git', 'Playwright · Vitest · GitHub Actions']],
];
const stackTitle = `Stack: ${stack.map(([name, rows]) => `${name}: ${rows.join(' · ')}`).join('; ')}`;

function stackSheet(theme, { width, isNarrow }) {
  let y = 0;
  const rows = stack.map(([name, items], index) => {
    const top = y;
    y += isNarrow ? 56 + items.length * 26 : 40 + items.length * 30;
    const separator = index ? `<path d="M24 ${top}H${width - 24}" stroke="${theme.line}"/>` : '';
    return separator + label(28, top + (isNarrow ? 32 : 42), name, theme) +
      (isNarrow
        ? lines(28, top + 62, items, 26, { size: 16, weight: 500, family: 'Sora', fill: theme.ink })
        : lines(210, top + 45, items, 30, { size: 21, weight: 400, family: 'Sora', fill: theme.ink }));
  });
  return frame(width, y, stackTitle, theme, rows.join(''));
}

const stages = ['Front-end', 'Full-stack', 'Backend architecture', 'Scalable systems'];
const pathTitle = 'Path: front-end, full-stack, backend architecture (current), scalable systems (next)';

function vertexDot(x, y, index, theme) {
  if (index === 2) return `<circle class="pulse" cx="${x}" cy="${y}" r="9" fill="${theme.accent}"/><circle cx="${x}" cy="${y}" r="9" fill="${theme.accent}"/>`;
  return `<circle cx="${x}" cy="${y}" r="6" fill="${index < 2 ? theme.accent : theme.surface}" stroke="${theme.accent}" stroke-width="2"/>`;
}
const stageNote = ['done', 'done', 'you are here', 'next'];

function pathWide(theme) {
  const points = [[80, 150], [290, 120], [530, 88], [730, 55]];
  return frame(830, 220, pathTitle, theme, `
<path class="draw" pathLength="1" d="M80 150L290 120L530 88" fill="none" stroke="${theme.accent}" stroke-width="2"/>
<path class="flow" d="M530 88L730 55" fill="none" stroke="${theme.muted}" stroke-width="2"/>
${points.map(([x, y], index) => vertexDot(x, y, index, theme) +
    text(x, y + 36, stages[index], { size: 15, weight: 700, family: 'Sora', fill: theme.ink, anchor: 'middle' }) +
    label(x, y + 56, stageNote[index], theme, { size: 9, anchor: 'middle', fill: index === 2 ? theme.accent : theme.muted })).join('')}`);
}

function pathNarrow(theme) {
  return frame(390, 320, pathTitle, theme, `
<path class="draw" pathLength="1" d="M48 50V194" stroke="${theme.accent}" stroke-width="2" fill="none"/>
<path class="flow" d="M48 194V266" stroke="${theme.muted}" stroke-width="2"/>
${stages.map((stage, index) => vertexDot(48, 50 + index * 72, index, theme) +
    text(80, 50 + index * 72, stage, { size: 19, weight: 700, family: 'Sora', fill: theme.ink }) +
    label(80, 72 + index * 72, stageNote[index], theme, { size: 10, fill: index === 2 ? theme.accent : theme.muted })).join('')}`);
}

const footerTitle = "Let's build something that holds up. Email Gabriel";
const footer = (theme, { width, isNarrow }) => {
  const center = width / 2;
  const size = isNarrow ? 27 : 38;
  return frame(width, 310, footerTitle, theme, `
${backdrop(width, 310, center, 80, 240)}
${mira(center, 82, 38, theme, 'sight')}
${text(center, 180, "Let's build something", { size, weight: 300, family: 'Sora', spacing: -0.8, fill: theme.ink, anchor: 'middle' })}
${text(center, 180 + size * 1.3, 'that holds up.', { size, weight: 800, family: 'Sora', spacing: -0.8, fill: theme.accent, anchor: 'middle' })}
${label(center, 280, 'Get in touch →', theme, { anchor: 'middle', fill: theme.muted })}`, { fill: theme.background });
};

const buttons = { portfolio: 'Portfolio', studio: 'Vértice Studio', linkedin: 'LinkedIn', email: 'Email' };
const button = (name) => (theme) => frame(184, 46, name, theme, `
${text(20, 29, name, { size: 14, weight: 700, fill: theme.ink })}
${text(164, 29, '↗', { size: 15, weight: 700, fill: theme.accent, anchor: 'end' })}`, { corners: false });

const sectionTitle = (number, title, ruleStart, width) => (theme) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="64" viewBox="0 0 ${width} 64" role="img" aria-label="${title}"><style>${fonts}</style>
${label(0, 40, number, theme, { size: 13 })}${text(42, 43, title, { size: 28, weight: 700, family: 'Sora', spacing: -0.8, fill: theme.ink })}
<path d="M${ruleStart} 34H${width}" stroke="${theme.muted}" stroke-opacity=".3"/><path d="M${width - 8} 26V42M${width - 16} 34H${width}" stroke="${theme.accent}" stroke-width="1.5" fill="none"/></svg>`;

const graphics = {
  hero: heroWide,
  'hero-narrow': heroNarrow,
  korvo: korvoWide,
  'korvo-narrow': korvoNarrow,
  ...Object.fromEntries(projects.map((project) => [project.id, projectCard(project)])),
  stack: (theme) => stackSheet(theme, { width: 830, isNarrow: false }),
  'stack-narrow': (theme) => stackSheet(theme, { width: 390, isNarrow: true }),
  path: pathWide,
  'path-narrow': pathNarrow,
  footer: (theme) => footer(theme, { width: 830, isNarrow: false }),
  'footer-narrow': (theme) => footer(theme, { width: 390, isNarrow: true }),
  ...Object.fromEntries(Object.entries(buttons).map(([id, name]) => [`button-${id}`, button(name)])),
  ...Object.fromEntries([['work', '01', 'Selected work', 270], ['stack', '02', 'Stack', 140], ['path', '03', 'Direction', 200]]
    .flatMap(([id, number, title, ruleStart]) => [
      [`title-${id}`, sectionTitle(number, title, ruleStart, 830)],
      [`title-${id}-narrow`, sectionTitle(number, title, ruleStart, 390)],
    ])),
};

mkdirSync(outputDirectory, { recursive: true });
for (const [name, render] of Object.entries(graphics)) {
  for (const [themeName, theme] of Object.entries(themes)) {
    writeFileSync(new URL(`${name}-${themeName}.svg`, outputDirectory), render(theme));
  }
}
