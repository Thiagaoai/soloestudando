// Confissões adicionais em formato Creeds.json, a partir de textos de domínio público:
// - 39 Artigos (Book of Common Prayer 1863, via Wikisource)
// - Artigos Irlandeses (1615), Artigos de Lambeth (1595) e alterações da Declaração de Savoy (1658)
//   segundo P. Schaff, Creeds of Christendom, vol. III (1877, via CCEL)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW = path.join(ROOT, '.cache/raw');
const out = (name, meta, data) =>
  fs.writeFileSync(path.join(RAW, 'creeds', `${name}.json`), JSON.stringify({ Metadata: meta, Data: data }));
const unwrap = (s) => s.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- 39 Artigos
{
  const t = fs.readFileSync(path.join(RAW, 'misc/39.txt'), 'utf8');
  const parts = t.split(/\n(?=[IVXL]+\. Of )/).slice(1);
  const data = parts.map((p) => {
    const [head, ...rest] = p.split('\n');
    const m = head.match(/^([IVXL]+)\. (.*)$/);
    const paras = rest.join('\n').split(/\n\s*\n/);
    const stop = paras.findIndex((x, i) => i > 0 && (/^\s*[A-Z][A-Z .,']{8,}\s*$/.test(x) || /^\s*Of [A-Z][^.]*\.\s+Of /.test(x)));
    return { Article: m[1], Title: m[2].replace(/\.$/, ''), Content: unwrap((stop > 0 ? paras.slice(0, stop) : paras).join('\n\n')).replace(/\s*\u200b?\s*The Ratification\.[\s\S]*$/, '') };
  });
  out('thirty_nine_articles', {
    Title: 'Thirty-Nine Articles of Religion', Year: '1571', Authors: ['Church of England'], CreedFormat: 'Canon',
    SourceAttribution: 'Public Domain (Book of Common Prayer, 1863, via Wikisource)', SourceUrl: 'https://en.wikisource.org/wiki/Book_of_Common_Prayer_(1863)/Articles_of_Religion',
  }, data);
  console.log('39 Artigos:', data.length);
}

const schaff = fs.readFileSync(path.join(RAW, 'lib/schaff-creeds3.txt'), 'utf8').split('\n');
const slice = (startRe, endRe) => {
  const s = schaff.findIndex((l) => startRe.test(l));
  const e = schaff.findIndex((l, i) => i > s && endRe.test(l));
  return schaff.slice(s, e).join('\n');
};

// ---------------------------------------------------------------- Artigos Irlandeses
{
  const t = slice(/THE IRISH ARTICLES OF RELIGION\. A\.D\. 1615/, /ARTICULI ARMINIANI/);
  const body = t.slice(t.indexOf('OF THE HOLY SCRIPTURE AND THE THREE CREEDS'));
  const data = [];
  let title = '';
  for (const block of body.split(/\n\s*\n/)) {
    const b = block.trim();
    if (!b) continue;
    if (/^[A-Z][A-Z ,'’.()-]{6,}$/.test(b.replace(/\n/g, ' '))) { title = unwrap(b).toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()); continue; }
    const m = b.match(/^(\d{1,3})\. ([\s\S]*)$/);
    if (m && +m[1] === data.length + 1) data.push({ Article: m[1], Title: title, Content: unwrap(m[2]) });
    else if (data.length && !/^\[|^_{5,}/.test(b)) data[data.length - 1].Content += ' ' + unwrap(b);
  }
  out('irish_articles', {
    Title: 'Irish Articles of Religion', Year: '1615', Authors: ['James Ussher (provável)'], CreedFormat: 'Canon',
    SourceAttribution: 'Public Domain (P. Schaff, Creeds of Christendom III, 1877)', SourceUrl: 'https://ccel.org/ccel/schaff/creeds3.iv.xiv.html',
  }, data);
  console.log('Artigos Irlandeses:', data.length);
}

// ---------------------------------------------------------------- Artigos de Lambeth (texto inglês de Fuller, em Schaff)
{
  const en = [
    'God from eternity hath predestinated certain men unto life; certain men he hath reprobated.',
    'The moving or efficient cause of predestination unto life is not the foresight of faith, or of perseverance, or of good works, or of any thing that is in the person predestinated, but only the good will and pleasure of God.',
    'There is predetermined a certain number of the predestinate, which can neither be augmented nor diminished.',
    'Those who are not predestinated to salvation shall be necessarily damned for their sins.',
    'A true, living, and justifying faith, and the Spirit of God justifying [sanctifying], is not extinguished, falleth not away; it vanisheth not away in the elect, either finally or totally.',
    'A man truly faithful, that is, such a one who is endued with a justifying faith, is certain, with the full assurance of faith, of the remission of his sins and of his everlasting salvation by Christ.',
    'Saving grace is not given, is not granted, is not communicated to all men, by which they may be saved if they will.',
    'No man can come unto Christ unless it shall be given unto him, and unless the Father shall draw him; and all men are not drawn by the Father, that they may come to the Son.',
    'It is not in the will or power of every one to be saved.',
  ];
  out('lambeth_articles', {
    Title: 'The Lambeth Articles', Year: '1595', Authors: ['William Whitaker', 'John Whitgift'], CreedFormat: 'Canon',
    SourceAttribution: 'Public Domain (P. Schaff, Creeds of Christendom III, 1877)', SourceUrl: 'https://ccel.org/ccel/schaff/creeds3.iv.xii.html',
  }, en.map((c, i) => ({ Article: String(i + 1), Title: '', Content: c })));
  console.log('Lambeth: 9');
}

// ---------------------------------------------------------------- Savoy (modificações em relação a Westminster)
{
  const t = slice(/THE SAVOY DECLARATION OF THE CONGREGATIONAL CHURCHES/, /THE DECLARATION OF THE CONGREGATIONAL UNION OF ENGLAND/);
  const paras = t.split(/\n\s*\n/).map(unwrap).filter((p) => p && !/^_{5,}|^Page facsimile/.test(p));
  const data = [];
  let cur = null;
  for (const p of paras.slice(1)) {
    const ch = p.match(/^(In )?Chap(?:ter|\.)\s*([IVXL]+)\.?,?\s*(.*)$/i);
    if (ch || !cur) {
      cur = { Article: ch ? ch[2] : String(data.length + 1), Title: ch ? `Cap. ${ch[2]}` : 'Introdução', Content: p };
      data.push(cur);
    } else cur.Content += '\n\n' + p;
  }
  out('savoy_schaff', {
    Title: 'Savoy Declaration — modifications of the Westminster Confession', Year: '1658', Authors: ['Savoy Assembly (Owen, Goodwin et al.)'], CreedFormat: 'Canon',
    SourceAttribution: 'Public Domain (P. Schaff, Creeds of Christendom III, 1877)', SourceUrl: 'https://ccel.org/ccel/schaff/creeds3.v.i.i.html',
  }, data);
  console.log('Savoy (Schaff):', data.length, 'seções');
}
