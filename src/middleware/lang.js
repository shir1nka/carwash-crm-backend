import { getLang } from '../i18n/messages.js';

export function detectLang(req, res, next) {
  const fromQuery = req.query?.lang;
  const fromHeaderRaw = req.headers['accept-language'];
  const fromHeader = typeof fromHeaderRaw === 'string' ? fromHeaderRaw : '';

  const headerPrimary = fromHeader.split(',')[0]?.trim()?.toLowerCase() || '';
  const headerLang = headerPrimary.startsWith('uz') ? 'uz' : headerPrimary.startsWith('ru') ? 'ru' : null;

  req.lang = getLang(fromQuery || headerLang || 'ru');
  next();
}

