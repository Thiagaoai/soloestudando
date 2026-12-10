// Baixa comentários de domínio público da Free Use Bible API (bible.helloao.org)
// para .cache/raw/commentaries/{id}/{BOOK}/{ch}.json. Reexecutável (pula o que já existe).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, '.cache/raw/commentaries');
const IDS = (process.argv[2] || 'john-calvin,matthew-henry,john-gill,keil-delitzsch,geneva,jamieson-fausset-brown').split(',');
const CONC = 6;

async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise((res) => setTimeout(res, 1000 * (i + 1)));
    }
  }
}

const list = await getJson('https://bible.helloao.org/api/available_commentaries.json');
for (const id of IDS) {
  const meta = list.commentaries.find((c) => c.id === id);
  if (!meta) { console.log('skip', id); continue; }
  const books = await getJson(`https://bible.helloao.org/api/c/${id}/books.json`);
  fs.mkdirSync(path.join(OUT, id), { recursive: true });
  fs.writeFileSync(path.join(OUT, id, '_meta.json'), JSON.stringify({ meta, books: books.books }, null, 1));
  const jobs = [];
  for (const b of books.books) {
    for (let c = b.firstChapterNumber ?? 1; c <= (b.lastChapterNumber ?? b.numberOfChapters); c++) {
      jobs.push([b.id, c]);
    }
  }
  let done = 0;
  async function worker() {
    while (jobs.length) {
      const [bk, ch] = jobs.shift();
      const f = path.join(OUT, id, bk, `${ch}.json`);
      if (fs.existsSync(f)) { done++; continue; }
      const d = await getJson(`https://bible.helloao.org/api/c/${id}/${bk}/${ch}.json`).catch((e) => { console.log('ERR', id, bk, ch, e.message); return null; });
      if (d) {
        fs.mkdirSync(path.dirname(f), { recursive: true });
        fs.writeFileSync(f, JSON.stringify(d.chapter));
      }
      done++;
      if (done % 200 === 0) console.log(id, done);
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  console.log('done', id, done);
}
