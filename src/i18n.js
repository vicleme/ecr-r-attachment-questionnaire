import en from './locales/en.json';
import ptBR from './locales/pt-BR.json';

export const LOCALES = { en, 'pt-BR': ptBR };
export const LANGS = Object.keys(LOCALES);

const LANG_KEY = 'ecr-r-web:lang';

function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage can be blocked, the app works without it */
  }
}

export function detectLang() {
  const saved = safeGet(LANG_KEY);
  if (saved && LANGS.includes(saved)) return saved;
  const nav = (navigator.language || 'en').toLowerCase();
  return nav.startsWith('pt') ? 'pt-BR' : 'en';
}

let current = detectLang();

export function getLang() {
  return current;
}

export function setLang(lang) {
  if (!LANGS.includes(lang)) return;
  current = lang;
  safeSet(LANG_KEY, lang);
  document.documentElement.lang = lang;
}

function lookup(obj, path) {
  return path.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), obj);
}

function interpolate(str, vars) {
  return str.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** Translate a key under `ui`. Arrays are returned as they are. */
export function t(path, vars = {}) {
  const value = lookup(LOCALES[current].ui, path) ?? lookup(LOCALES.en.ui, path);
  if (typeof value === 'string') return interpolate(value, vars);
  return value ?? path;
}

export function itemText(id) {
  return LOCALES[current].items[id - 1];
}

document.documentElement.lang = current;
