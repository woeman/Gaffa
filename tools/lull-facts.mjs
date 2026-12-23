// Copies a fixed set of facts from a checkout of Lull into js/data-lull-facts.js, so the orb works with no connection.
// Run: node tools/lull-facts.mjs ../lull   (the checkout should be on Lull's main)
// Words and facts are copied as they stand. A station's facts are only taken if the station is live, and each keeps one source.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const LULL = process.argv[2] || '../lull', read = f => readFileSync(LULL + '/' + f, 'utf8');
const run = (code, name) => { const g = {}; new Function('globalThis', 'window', code)(g, g); return g[name]; };
const live = {}; new Function('globalThis', read('wings/live.js'))({ lullCourses: { push: (...a) => a.forEach(c => { live[c.id] = c.name; }) } });

// Which facts, station by station. Warnings, advice and anything that will date are left behind.
const PICK = {
  circuits: ['power', 'F8 F14 F19 F24 F25 F32'], 'electric-drive': ['power', 'F7 F22 F24 F29 F40 F41 F42'],
  'jet-engines': ['power', 'F5 F7 F9 F29 F30 F35 F36 F39 F41 F42 F43 F44 F46'], 'power-grid': ['power', 'F5 F9 F12 F15 F16 F22 F29 F31 F38'],
  'sending-information': ['power', 'F8 F11 F12 F15 F19 F22 F27 F31 F33 F37 F41'],
  'petrol-engines': ['cars', 'F3 F7 F11 F18 F20 F24 F30 F40 F42 F44'], 'wont-start': ['cars', 'F11 F13 F15'], overheating: ['cars', 'F25 F32']
};
const TOPIC = { Astronomy: 'space', Biology: 'nature', Anatomy: 'nature', Physics: 'science', Chemistry: 'science', Mathematics: 'science', Geology: 'earth', Geography: 'earth', Wonders: 'earth', History: 'history', Politics: 'history', Philosophy: 'history', Economics: 'money', Art: 'arts', Film: 'arts', Literature: 'arts', Mythology: 'arts', Music: 'music' };
// Already among Gaffa's own fun facts, near enough.
const TWICE = /^(Octopuses have three|A day on Venus|Australia is wider|Bananas are berries|Sound travels more|The Moon is slowly moving)/;

const almanac = run(read('almanac-data.js'), 'lullAlmanac'), out = [];
for (const [text, subject] of almanac.facts) if (!TWICE.test(text)) { if (!TOPIC[subject]) throw new Error('No topic for ' + subject); out.push([TOPIC[subject], text, subject]); }
for (const wing of readdirSync(LULL + '/wings')) {
  if (!statSync(LULL + '/wings/' + wing).isDirectory()) continue;
  for (const station of readdirSync(LULL + '/wings/' + wing)) {
    if (!PICK[station]) continue; if (!live[station]) throw new Error(station + ' is not live on Lull');
    const pack = JSON.parse(read(`wings/${wing}/${station}/pack.json`)), [topic, ids] = PICK[station];
    for (const id of ids.split(' ')) {
      const f = pack.facts.find(f => f.id === id), s = f?.sources?.find(x => /^https:/.test(x.url));
      if (!f || f.kind !== 'fact' || !s) throw new Error(`${station} ${id} is missing, is not marked as a fact, or has no source`);
      out.push([topic, f.says, live[station], s.publisher, s.url]);
    }
  }
}
const words = almanac.words.map(([w, part, means, root]) => ({ word: w, root, note: means })), at = execFileSync('git', ['-C', LULL, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
writeFileSync(new URL('../js/data-lull-facts.js', import.meta.url), `// Made by tools/lull-facts.mjs from Lull at ${at}. Do not edit by hand.
// Facts: [topic, fact, station, source, link]. Those with no source of their own come from Lull's almanac, written from standard references.
window.LULL_MORE = {
words: [
${words.map(w => JSON.stringify(w)).join(',\n')}
],
facts: [
${out.map(f => JSON.stringify(f)).join(',\n')}
]};
`);
console.log(words.length, 'words and', out.length, 'facts');
