// Extrai perguntas, respostas e textos-prova do Breve Catecismo de Westminster (HTML) para JSON.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const html = fs.readFileSync(path.join(ROOT, '.cache/raw/misc/tws_wsc.html'), 'utf8');
const dec = (s) => s.replace(/<[^>]+>/g, '').replace(/&rsquo;|&#8217;/g, '’').replace(/&lsquo;|&#8216;/g, '‘').replace(/&ldquo;|&#8220;/g, '“').replace(/&rdquo;|&#8221;/g, '”').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8211;/g, '–').trim();
const out = []; let cur = null;
for (const m of html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
  const s = dec(m[1]);
  const q = s.match(/^Q\.\s*(\d+)\.\s*([\s\S]*?)\s*\n?A\.\s*([\s\S]*)$/);
  if (q) { cur = { n: +q[1], q: q[2].trim(), a: q[3].trim(), proofs: '' }; out.push(cur); continue; }
  if (cur && !cur.proofs && /^[1-3]?\s?[A-Z][a-z]+\.? ?\d/.test(s)) cur.proofs = s;
}
fs.mkdirSync(path.join(ROOT, '.cache/parsed'), { recursive: true });
fs.writeFileSync(path.join(ROOT, '.cache/parsed/wsc_tws.json'), JSON.stringify(out));
console.log('BCW:', out.length, 'perguntas');
