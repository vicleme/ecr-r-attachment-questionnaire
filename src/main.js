import './style.css';
import { ITEMS, ITEM_COUNT } from './items.js';
import { score, isComplete, level, region, nearBoundary, round2, SCALE_MIN, SCALE_MAX } from './scoring.js';
import { t, itemText, getLang, setLang, LANGS, LOCALES } from './i18n.js';
import { planeSvg } from './chart.js';

const STATE_KEY = 'ecr-r-web:state:v1';
const SOURCE_URL = 'https://labs.psychology.illinois.edu/~rcfraley/measures/ecrritems.htm';
const REPO_URL = 'https://github.com/vicleme/ecr-r-attachment-questionnaire';

const app = document.getElementById('app');

/* ---------- state ---------- */

function freshState() {
  return { screen: 'intro', order: ITEMS.map((i) => i.id), index: 0, answers: {}, shuffle: false };
}

function isValidOrder(order) {
  if (!Array.isArray(order) || order.length !== ITEM_COUNT) return false;
  return [...order].sort((a, b) => a - b).every((v, i) => v === i + 1);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return freshState();
    const s = JSON.parse(raw);
    if (!isValidOrder(s.order) || typeof s.answers !== 'object' || s.answers === null) {
      return freshState();
    }
    const answers = {};
    for (const [k, v] of Object.entries(s.answers)) {
      const id = Number(k);
      if (Number.isInteger(id) && id >= 1 && id <= ITEM_COUNT && Number.isInteger(v) && v >= SCALE_MIN && v <= SCALE_MAX) {
        answers[id] = v;
      }
    }
    const state = {
      screen: ['intro', 'quiz', 'result'].includes(s.screen) ? s.screen : 'intro',
      order: s.order,
      index: Number.isInteger(s.index) ? Math.min(Math.max(s.index, 0), ITEM_COUNT - 1) : 0,
      answers,
      shuffle: Boolean(s.shuffle),
    };
    if (state.screen === 'result' && !isComplete(state.answers)) state.screen = 'intro';
    return state;
  } catch {
    return freshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* ignore, the app works without storage */
  }
}

function clearState() {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

const state = loadState();
// A quiz in progress is offered as "resume" on the intro screen instead of dropping the person in mid-way.
if (state.screen === 'quiz') state.screen = 'intro';

const answeredCount = () => Object.keys(state.answers).length;
const canResume = () => answeredCount() > 0 && !isComplete(state.answers);

/* ---------- helpers ---------- */

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function shuffled(ids) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pct(v) {
  return ((v - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
}

/* ---------- views ---------- */

function headerHtml() {
  const buttons = LANGS.map(
    (l) =>
      `<button type="button" class="lang-btn" data-lang="${l}" aria-pressed="${l === getLang()}" lang="${l}">${esc(LOCALES[l].meta.short)}</button>`
  ).join('');
  return `
  <header class="top">
    <div>
      <h1>${esc(t('title'))}</h1>
      <p class="subtitle">${esc(t('subtitle'))}</p>
    </div>
    <div class="lang" role="group" aria-label="${esc(t('langLabel'))}">${buttons}</div>
  </header>`;
}

function footerHtml() {
  return `
  <footer class="foot">
    <p>${esc(t('footerInstrument'))}</p>
    <p>${esc(t('footerTranslation'))}</p>
    <p class="links">
      <a href="${SOURCE_URL}" target="_blank" rel="noopener noreferrer">${esc(t('footerSource'))}</a>
      <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${esc(t('footerCode'))}</a>
    </p>
  </footer>`;
}

function introHtml() {
  const notices = t('notices').map((n) => `<li>${esc(n)}</li>`).join('');
  const resume = canResume()
    ? `<button type="button" class="btn secondary" id="resume">${esc(t('resume'))} (${answeredCount()}/${ITEM_COUNT})</button>`
    : '';
  return `
  <main class="card" id="main" tabindex="-1">
    <p class="lead">${esc(t('introLead'))}</p>
    <p>${esc(t('instructions'))}</p>
    <h2>${esc(t('noticeTitle'))}</h2>
    <ul class="notices">${notices}</ul>
    <label class="check">
      <input type="checkbox" id="shuffle" ${state.shuffle ? 'checked' : ''} />
      <span>${esc(t('shuffleLabel'))}</span>
    </label>
    <div class="actions">
      <button type="button" class="btn primary" id="start">${esc(t('start'))}</button>
      ${resume}
    </div>
  </main>`;
}

function quizHtml() {
  const id = state.order[state.index];
  const current = state.answers[id];
  const isLast = state.index === ITEM_COUNT - 1;
  const done = state.index;
  const options = [1, 2, 3, 4, 5, 6, 7]
    .map(
      (n) => `
      <label class="opt">
        <input type="radio" name="answer" value="${n}" ${current === n ? 'checked' : ''} aria-label="${esc(t('scaleNumberLabel', { n }))}" />
        <span aria-hidden="true">${n}</span>
      </label>`
    )
    .join('');
  return `
  <main class="card" id="main">
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${ITEM_COUNT}" aria-valuenow="${done}" aria-label="${esc(t('progress', { current: state.index + 1, total: ITEM_COUNT }))}">
      <div class="progress-fill" style="width:${(done / ITEM_COUNT) * 100}%"></div>
    </div>
    <p class="count">${esc(t('progress', { current: state.index + 1, total: ITEM_COUNT }))}</p>
    <fieldset class="question" id="question" tabindex="-1">
      <legend>${esc(itemText(id))}</legend>
      <div class="opts">${options}</div>
      <div class="ends"><span>${esc(t('scaleLow'))}</span><span>${esc(t('scaleHigh'))}</span></div>
    </fieldset>
    <div class="actions between">
      <button type="button" class="btn secondary" id="back" ${state.index === 0 ? 'disabled' : ''}>${esc(t('back'))}</button>
      <button type="button" class="btn primary" id="next" ${current === undefined ? 'disabled' : ''}>${esc(isLast ? t('seeResult') : t('next'))}</button>
    </div>
  </main>`;
}

function dimensionCard(key, value) {
  const lv = level(value);
  return `
  <section class="dim">
    <div class="dim-head">
      <h3>${esc(t(`dimensions.${key}.name`))}</h3>
      <p class="dim-score"><strong>${round2(value).toFixed(2)}</strong><span>${esc(t(`levels.${lv}`))}</span></p>
    </div>
    <div class="meter" aria-hidden="true"><div class="meter-fill ${key}" style="width:${pct(value)}%"></div></div>
    <p class="muted">${esc(t(`dimensions.${key}.about`))}</p>
    <p>${esc(t(`readings.${key}.${lv}`))}</p>
  </section>`;
}

function resultHtml() {
  const { anxiety, avoidance } = score(state.answers);
  const reg = region(anxiety, avoidance);
  const shaky = nearBoundary(anxiety) || nearBoundary(avoidance);
  const caveats = t('caveats').map((c) => `<li>${esc(c)}</li>`).join('');
  return `
  <main class="card" id="main" tabindex="-1">
    <h2>${esc(t('resultTitle'))}</h2>
    <p class="muted">${esc(t('resultLead'))}</p>
    <div class="dims">
      ${dimensionCard('anxiety', anxiety)}
      ${dimensionCard('avoidance', avoidance)}
    </div>
    <h3>${esc(t('chartTitle'))}</h3>
    <div class="plane-wrap">${planeSvg(anxiety, avoidance)}</div>
    <h3>${esc(t('regionsTitle'))}</h3>
    <p class="muted">${esc(t('regionsIntro'))}</p>
    <div class="region-box">
      <strong>${esc(t(`regions.${reg}.name`))}</strong>
      <p>${esc(t(`regions.${reg}.text`))}</p>
      ${shaky ? `<p class="note">${esc(t('boundaryNote'))}</p>` : ''}
    </div>
    <h3>${esc(t('caveatsTitle'))}</h3>
    <ul class="notices">${caveats}</ul>
    <div class="actions wrap no-print">
      <button type="button" class="btn secondary" id="copy">${esc(t('copy'))}</button>
      <button type="button" class="btn secondary" id="download">${esc(t('download'))}</button>
      <button type="button" class="btn secondary" id="print">${esc(t('print'))}</button>
      <button type="button" class="btn ghost" id="restart">${esc(t('restart'))}</button>
    </div>
  </main>`;
}

/* ---------- render and events ---------- */

function render(focusMain = true) {
  document.title = `${t('title')} | ECR-R`;
  const body =
    state.screen === 'quiz' ? quizHtml() : state.screen === 'result' ? resultHtml() : introHtml();
  app.innerHTML = `<div class="shell">${headerHtml()}${body}${footerHtml()}</div>`;
  bind();
  if (focusMain) {
    const target =
      state.screen === 'quiz' ? document.getElementById('question') : document.getElementById('main');
    target?.focus({ preventScroll: false });
  }
}

function go(screen) {
  state.screen = screen;
  saveState();
  render();
  window.scrollTo({ top: 0 });
}

function startFresh() {
  const shuffleBox = document.getElementById('shuffle');
  state.shuffle = shuffleBox ? shuffleBox.checked : state.shuffle;
  const ids = ITEMS.map((i) => i.id);
  state.order = state.shuffle ? shuffled(ids) : ids;
  state.answers = {};
  state.index = 0;
  go('quiz');
}

function summaryText() {
  const { anxiety, avoidance } = score(state.answers);
  const line = (key, v) =>
    t('summaryLine', { name: t(`dimensions.${key}.name`), value: round2(v).toFixed(2), level: t(`levels.${level(v)}`).toLowerCase() });
  return [t('summaryHeader'), line('anxiety', anxiety), line('avoidance', avoidance)].join('\n');
}

async function copySummary(btn) {
  const text = summaryText();
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      /* nothing else to try */
    }
    ta.remove();
  }
  const original = btn.textContent;
  btn.textContent = t('copied');
  setTimeout(() => {
    btn.textContent = original;
  }, 1500);
}

function downloadAnswers() {
  const { anxiety, avoidance } = score(state.answers);
  const payload = {
    tool: 'ecr-r-attachment-questionnaire',
    instrument: 'ECR-R (Fraley, Waller & Brennan, 2000)',
    date: new Date().toISOString(),
    language: getLang(),
    scores: { anxiety: round2(anxiety), avoidance: round2(avoidance) },
    answers: Object.fromEntries(ITEMS.map((i) => [i.id, state.answers[i.id]])),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ecr-r-result.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let advanceTimer = null;

function selectAnswer(value) {
  const id = state.order[state.index];
  state.answers[id] = value;
  saveState();
  const next = document.getElementById('next');
  if (next) next.disabled = false;
  document.querySelectorAll('input[name="answer"]').forEach((r) => {
    r.checked = Number(r.value) === value;
  });
  clearTimeout(advanceTimer);
  if (state.index < ITEM_COUNT - 1) {
    advanceTimer = setTimeout(() => advance(), 220);
  }
}

function advance() {
  clearTimeout(advanceTimer);
  const id = state.order[state.index];
  if (state.answers[id] === undefined) return;
  if (state.index < ITEM_COUNT - 1) {
    state.index += 1;
    saveState();
    render();
  } else if (isComplete(state.answers)) {
    go('result');
  }
}

function back() {
  clearTimeout(advanceTimer);
  if (state.index > 0) {
    state.index -= 1;
    saveState();
    render();
  }
}

function bind() {
  document.querySelectorAll('.lang-btn').forEach((b) =>
    b.addEventListener('click', () => {
      setLang(b.dataset.lang);
      render(false);
    })
  );
  document.getElementById('start')?.addEventListener('click', startFresh);
  document.getElementById('resume')?.addEventListener('click', () => {
    const firstOpen = state.order.findIndex((id) => state.answers[id] === undefined);
    state.index = firstOpen === -1 ? ITEM_COUNT - 1 : firstOpen;
    go('quiz');
  });
  document.getElementById('shuffle')?.addEventListener('change', (e) => {
    state.shuffle = e.target.checked;
  });
  document.querySelectorAll('input[name="answer"]').forEach((r) =>
    r.addEventListener('change', () => selectAnswer(Number(r.value)))
  );
  document.getElementById('next')?.addEventListener('click', advance);
  document.getElementById('back')?.addEventListener('click', back);
  document.getElementById('copy')?.addEventListener('click', (e) => copySummary(e.currentTarget));
  document.getElementById('download')?.addEventListener('click', downloadAnswers);
  document.getElementById('print')?.addEventListener('click', () => window.print());
  document.getElementById('restart')?.addEventListener('click', () => {
    if (window.confirm(t('confirmRestart'))) {
      Object.assign(state, freshState());
      clearState();
      render();
      window.scrollTo({ top: 0 });
    }
  });
}

document.addEventListener('keydown', (e) => {
  if (state.screen !== 'quiz' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[1-7]$/.test(e.key)) {
    selectAnswer(Number(e.key));
  }
});

render(false);
