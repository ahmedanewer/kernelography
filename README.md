# Kernelography

A field guide to how computers actually run: operating systems, hardware and systems security, in English and Arabic.

A free, static course on how computers actually run: the operating system core, the hardware underneath it, and the systems security work that follows from both. 24 chapters, 170 lessons, 19 interactive simulations, a quiz and a coding lab for every chapter, in English and Arabic.

**Live site:** https://ahmedanewer.github.io/kernelography/

## What is in it

- **24 chapters** in three tracks: operating system core (1–12), computer hardware (13–20), systems security and labs (21–24).
- **170 lessons**. Every lesson has a summary, four explanation steps, an animated diagram of the mechanism, and references to primary sources (OSTEP, the xv6 book, MIT 6.1810, Intel and Arm manuals, Linux kernel documentation, man pages).
- **19 simulations** that run in the browser with no dependencies: process state machine, CPU scheduling, MLFQ, page replacement, TLB walk, demand paging, address spaces, heap allocation, file system layout, I/O scheduling, syscall tracing, IPC cost, containers, pipelines, caches, MESI coherence, race conditions, bounded buffers, deadlock.
- **Per chapter**: a quiz with explanations for every answer, and a coding lab with starter code, a hint and a full solution.
- **Bilingual**: English is primary, with a complete Arabic translation and right-to-left layout. Dark and light themes. Progress is saved in the browser only.
- **Keyboard**: `/` search, `j`/`k` previous and next lesson, `t` theme, `l` language, `p` progress, `?` shortcuts.

## Run it locally

No build step and no dependencies for the site itself:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Layout

```
index.html            generated from index.template.html
brand.json            site name, tagline, repository, author
build.py              injects brand.json into the template and writes brand.js
content/              refs.js, manifest.js, sims-manifest.js, glossary.js, ch01..ch24.js
assets/css/app.css    design system, both themes, RTL rules
assets/js/app.js      routing, language, search, progress, quiz engine
assets/js/scenes.js   the animated lesson diagrams
assets/js/sims.js     simulations for chapters 2–6
assets/js/sims2.js    simulations for chapters 7–15
scripts/validate.js   content checks: structure, references, quiz shape, ids
```

`node scripts/validate.js` checks every chapter: four steps per lesson, at least two known references per lesson, four options and a valid answer index per quiz question, starter and solution code per lab, no duplicate ids.

## Editing

- **Change the site name**: edit `brand.json`, run `python3 build.py`. The name lives in one place.
- **Add a chapter**: create `content/chNN.js`, add it to `content/manifest.js` and to the script list in `index.template.html`, then run the validator.
- **Add a reference**: add the key and URL to `content/refs.js`, then cite the key from a lesson.

## Accuracy

Every reference link was checked when the site was published. Content aims at what a kernel or hardware manual actually says, not at analogy. If you find an error, open an issue with the source that contradicts it.

## Licence

MIT © 2026 Ahmed Anwar. Reuse the text and the code, keep the attribution.
