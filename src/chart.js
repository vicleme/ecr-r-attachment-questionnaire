import { SCALE_MIN, SCALE_MAX, MIDPOINT } from './scoring.js';
import { t } from './i18n.js';

const SIZE = 360;
const PAD = 44;
const PLOT = SIZE - PAD * 2;

const pos = (v) => PAD + ((v - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * PLOT;

/** SVG string of the avoidance (x) by anxiety (y) plane with the user's point. */
export function planeSvg(anxiety, avoidance) {
  const x = pos(avoidance);
  const y = SIZE - pos(anxiety);
  const mid = pos(MIDPOINT);
  const midY = SIZE - pos(MIDPOINT);
  const alt = t('chartAlt', {
    avoidance: avoidance.toFixed(2),
    anxiety: anxiety.toFixed(2),
  });

  const ticks = [1, 2, 3, 4, 5, 6, 7]
    .map(
      (v) => `
      <text class="tick" x="${pos(v)}" y="${SIZE - PAD + 18}" text-anchor="middle">${v}</text>
      <text class="tick" x="${PAD - 10}" y="${SIZE - pos(v) + 4}" text-anchor="end">${v}</text>`
    )
    .join('');

  const label = (key, lx, ly, anchor) =>
    `<text class="region-label" x="${lx}" y="${ly}" text-anchor="${anchor}">${t(`regions.${key}.name`)}</text>`;

  return `
<svg viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="${alt}" class="plane">
  <rect class="plane-bg" x="${PAD}" y="${PAD}" width="${PLOT}" height="${PLOT}" rx="6" />
  <rect class="quad quad-a" x="${PAD}" y="${PAD}" width="${mid - PAD}" height="${midY - PAD}" />
  <rect class="quad quad-b" x="${mid}" y="${PAD}" width="${PAD + PLOT - mid}" height="${midY - PAD}" />
  <rect class="quad quad-c" x="${PAD}" y="${midY}" width="${mid - PAD}" height="${PAD + PLOT - midY}" />
  <rect class="quad quad-d" x="${mid}" y="${midY}" width="${PAD + PLOT - mid}" height="${PAD + PLOT - midY}" />
  <line class="mid" x1="${mid}" y1="${PAD}" x2="${mid}" y2="${PAD + PLOT}" />
  <line class="mid" x1="${PAD}" y1="${midY}" x2="${PAD + PLOT}" y2="${midY}" />
  ${label('preoccupied', PAD + 8, PAD + 18, 'start')}
  ${label('fearful', PAD + PLOT - 8, PAD + 18, 'end')}
  ${label('secure', PAD + 8, PAD + PLOT - 10, 'start')}
  ${label('dismissing', PAD + PLOT - 8, PAD + PLOT - 10, 'end')}
  ${ticks}
  <text class="axis" x="${SIZE / 2}" y="${SIZE - 6}" text-anchor="middle">${t('axisAvoidance')}</text>
  <text class="axis" x="12" y="${SIZE / 2}" text-anchor="middle" transform="rotate(-90 12 ${SIZE / 2})">${t('axisAnxiety')}</text>
  <circle class="dot-ring" cx="${x}" cy="${y}" r="13" />
  <circle class="dot" cx="${x}" cy="${y}" r="6" />
  <text class="dot-label" x="${x}" y="${y - 20}" text-anchor="middle">${t('chartYou')}</text>
</svg>`;
}
