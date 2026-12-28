#!/usr/bin/env node
/* Content checks: structure, references, quiz shape, duplicate ids. Run: node scripts/validate.js */
global.window = global;
global.KS = {
  chapters: [], byId: {}, lessons: [],
  chapter(d) { this.chapters.push(d); this.byId[d.id] = d; (d.lessons || []).forEach((l, i) => { l.ch = d.id; l.n = i + 1; this.lessons.push(l); }); },
  lesson(id) { return this.lessons.find(l => l.id === id); }
};
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
require(path.join(root, 'content/refs.js'));
require(path.join(root, 'content/manifest.js'));
require(path.join(root, 'content/sims-manifest.js'));
const MAN = window.KS_MANIFEST, REFS = window.KS_REFS, SIMS = window.KS_SIM_MANIFEST;
for (const m of MAN) {
  const f = path.join(root, 'content', m.id + '.js');
  if (!fs.existsSync(f)) { console.log(`MISSING FILE ${m.id}`); continue; }
  require(f);
}
const problems = [];
const seen = new Set();
let lessons = 0, quizzes = 0, exercises = 0, refUses = 0;
for (const m of MAN) {
  const ch = window.KS.byId[m.id];
  if (!ch) { problems.push(`${m.id}: not registered`); continue; }
  if (!m.title || !m.title.en || !m.title.ar) problems.push(`${m.id}: title missing a language`);
  if (!m.blurb || !m.blurb.en || !m.blurb.ar) problems.push(`${m.id}: blurb missing a language`);
  if ((ch.lessons || []).length !== m.lessons) problems.push(`${m.id}: manifest says ${m.lessons} lessons, file has ${(ch.lessons || []).length}`);
  (ch.lessons || []).forEach(l => {
    lessons++;
    if (seen.has(l.id)) problems.push(`${m.id}: duplicate lesson id ${l.id}`);
    seen.add(l.id);
    ['t', 'ta', 's', 'sa'].forEach(k => { if (!l[k]) problems.push(`${m.id}/${l.id}: missing ${k}`); });
    ['p', 'pa', 'l', 'la'].forEach(k => { if (!Array.isArray(l[k]) || l[k].length !== 4) problems.push(`${m.id}/${l.id}: ${k} must have 4 entries`); });
    (l.p || []).forEach((x, i) => { if (!x || x.length < 20) problems.push(`${m.id}/${l.id}: step ${i + 1} too short`); });
    if (!l.r || l.r.length < 2) problems.push(`${m.id}/${l.id}: needs at least 2 references`);
    (l.r || []).forEach(k => { refUses++; if (!REFS[k]) problems.push(`${m.id}/${l.id}: unknown reference key "${k}"`); });
    if (!l.sc) problems.push(`${m.id}/${l.id}: no scene type`);
  });
  if (!ch.quiz || ch.quiz.length < 5) problems.push(`${m.id}: needs at least 5 quiz questions`);
  (ch.quiz || []).forEach((q, i) => {
    quizzes++;
    if (!q.q || !q.qa) problems.push(`${m.id} q${i + 1}: question missing a language`);
    if (!Array.isArray(q.o) || q.o.length !== 4) problems.push(`${m.id} q${i + 1}: needs exactly 4 options`);
    if (!Array.isArray(q.oa) || q.oa.length !== 4) problems.push(`${m.id} q${i + 1}: needs 4 Arabic options`);
    if (typeof q.a !== 'number' || q.a < 0 || q.a > 3) problems.push(`${m.id} q${i + 1}: bad answer index`);
    if (!q.e || !q.ea) problems.push(`${m.id} q${i + 1}: explanation missing a language`);
  });
  if (!ch.ex) problems.push(`${m.id}: no chapter exercise`);
  else {
    exercises++;
    ['en', 'ar'].forEach(lang => {
      ['title', 'prompt', 'hint'].forEach(k => { if (!ch.ex[k] || !ch.ex[k][lang]) problems.push(`${m.id} ex.${k}: missing ${lang}`); });
    });
    if (!ch.ex.starter || !ch.ex.solution) problems.push(`${m.id}: exercise needs starter and solution code`);
  }
}
SIMS.forEach(s => { if (!window.KS.byId[s.ch]) problems.push(`sim ${s.id}: unknown chapter ${s.ch}`); if (!s.desc || !s.desc.ar) problems.push(`sim ${s.id}: description missing Arabic`); });
MAN.forEach(m => (m.sims || []).forEach(id => { if (!SIMS.some(s => s.id === id)) problems.push(`${m.id}: manifest lists unknown sim ${id}`); }));
console.log(`chapters ${window.KS.chapters.length}/${MAN.length} · lessons ${lessons} · quizzes ${quizzes} · exercises ${exercises} · reference uses ${refUses} · sims ${SIMS.length}`);
if (problems.length) { console.log(`\n${problems.length} problem(s):`); problems.slice(0, 60).forEach(p => console.log(' - ' + p)); process.exit(1); }
console.log('content OK');
