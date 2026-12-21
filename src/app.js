import { COURSE } from './data/course.js'

const KEY = `wright:${COURSE.meta.id}:v1`
const $ = (s, r = document) => r.querySelector(s)
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const fmt = (n) => new Intl.NumberFormat().format(n)

const ALL_LESSONS = COURSE.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title })))

function load() {
  let s = {}
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}') } catch { s = {} }
  const today = new Date().toISOString().slice(0, 10)
  const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  s.done ||= {}; s.quiz ||= {}; s.cards ||= {}; s.labs ||= {}; s.xp ||= 0; s.streak ||= 0; s.lastDay ||= ''
  if (s.lastDay !== today) { s.streak = s.lastDay === yest ? s.streak + 1 : 1; s.lastDay = today }
  return s
}
let state = load()
const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); paintChrome() }
const addXp = (n) => { state.xp += n; save() }
const doneLessons = () => ALL_LESSONS.filter((l) => state.done[l.id]).length
const level = () => Math.floor(state.xp / 150) + 1
const badges = () => {
  const d = doneLessons(), q = Object.keys(state.quiz).length, c = Object.keys(state.cards).filter((k) => state.cards[k] === 'known').length, l = Object.keys(state.labs).length
  return [
    { id: 'start', label: 'First Step', ok: d >= 1, desc: 'Complete a lesson' },
    { id: 'five', label: 'Momentum', ok: d >= 5, desc: '5 lessons complete' },
    { id: 'half', label: 'Deep Diver', ok: d >= Math.ceil(ALL_LESSONS.length / 2), desc: 'Half the course complete' },
    { id: 'all', label: 'Course Finisher', ok: d >= ALL_LESSONS.length, desc: 'All lessons complete' },
    { id: 'quiz', label: 'Quiz Master', ok: q >= 6, desc: 'Score on 6 quizzes' },
    { id: 'cards', label: 'Spaced Repetition', ok: c >= 15, desc: '15 flashcards known' },
    { id: 'lab', label: 'Hands-On', ok: l >= 3, desc: '3 labs completed' },
    { id: 'streak', label: 'Streak Builder', ok: state.streak >= 3, desc: '3-day learning streak' },
    { id: 'xp', label: `Level ${level()}`, ok: true, desc: `${fmt(state.xp)} XP earned` },
  ]
}

function brandMark(size = 34) { return `<img class="brand-logo" src="./assets/logo.svg" alt="" width="${size}" height="${size}">` }

function paintChrome() {
  $('#xpLabel').textContent = `${fmt(state.xp)} XP · Lv ${level()}`
  $('#streakLabel').textContent = `🔥 ${state.streak}d`
  const pct = Math.round((doneLessons() / ALL_LESSONS.length) * 100)
  $('#progressFill').style.width = `${pct}%`
  $('#progressPct').textContent = `${pct}%`
  $('#sideProgress').style.width = `${pct}%`
  document.querySelectorAll('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.route === (location.hash || '#/').split('/').slice(0, 2).join('/') || (a.dataset.route === '#/' && (!location.hash || location.hash === '#/'))))
}

function layout(inner) {
  return `<main class="page" id="main">${inner}</main>`
}

function renderHome() {
  const d = doneLessons(), pct = Math.round((d / ALL_LESSONS.length) * 100)
  return layout(`
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">${esc(COURSE.meta.eyebrow)}</span>
        <h1>${esc(COURSE.meta.title)}</h1>
        <p class="lede">${esc(COURSE.meta.description)}</p>
        <div class="hero-actions">
          <a class="btn primary" href="#/lesson/${ALL_LESSONS[0].id}">Start learning →</a>
          <a class="btn ghost" href="#/labs">Browse labs</a>
        </div>
        <div class="hero-stats">
          <div><b>${COURSE.modules.length}</b><span>modules</span></div>
          <div><b>${ALL_LESSONS.length}</b><span>deep lessons</span></div>
          <div><b>${COURSE.labs.length}</b><span>hands-on labs</span></div>
          <div><b>${COURSE.flashcards.length}</b><span>flashcards</span></div>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="hero-card">
          <div class="hc-top">${brandMark(28)}<span>${esc(COURSE.meta.title)}</span></div>
          <div class="hc-ring"><span>${pct}%</span></div>
          <div class="hc-meta">${d} of ${ALL_LESSONS.length} lessons complete</div>
          <div class="hero-bar"><i style="width:${pct}%"></i></div>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="section-head"><div><span class="eyebrow">Who this is for</span><h2>Built for working engineers</h2></div></div>
      <div class="info-grid">
        ${COURSE.meta.audience.map((a) => `<article class="info-card"><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p></article>`).join('')}
      </div>
    </section>
    <section class="section">
      <div class="section-head"><div><span class="eyebrow">Curriculum</span><h2>${COURSE.modules.length} modules · ${ALL_LESSONS.length} lessons</h2></div><a class="text-link" href="#/curriculum">View full curriculum →</a></div>
      <div class="module-grid">
        ${COURSE.modules.map((m, i) => {
          const md = m.lessons.filter((l) => state.done[l.id]).length
          return `<a class="module-card" href="#/module/${m.id}">
            <div class="mc-top"><span class="module-num">${String(i + 1).padStart(2, '0')}</span><span class="tag">${m.lessons.length} lessons</span></div>
            <h3>${esc(m.title)}</h3><p>${esc(m.blurb)}</p>
            <div class="mc-foot"><span>${md}/${m.lessons.length} complete</span><div class="mini-bar"><i style="width:${Math.round((md / m.lessons.length) * 100)}%"></i></div></div>
          </a>`
        }).join('')}
      </div>
    </section>
    <section class="section">
      <div class="section-head"><div><span class="eyebrow">Career value</span><h2>What you will be able to do</h2></div></div>
      <div class="outcome-grid">${COURSE.meta.outcomes.map((o) => `<div class="outcome"><span>✓</span><p>${esc(o)}</p></div>`).join('')}</div>
    </section>
    <section class="section highlight-section">
      <div class="section-head"><div><span class="eyebrow">Practice</span><h2>Labs, flashcards & capstones</h2></div></div>
      <div class="info-grid">
        <a class="info-card link-card" href="#/labs"><h3>🧪 ${COURSE.labs.length} hands-on labs</h3><p>Step-by-step production exercises with deliverables and acceptance criteria.</p><span class="card-cta">Open labs →</span></a>
        <a class="info-card link-card" href="#/cards"><h3>🃏 ${COURSE.flashcards.length} flashcards</h3><p>Spaced-repetition recall for interviews, design reviews and on-call.</p><span class="card-cta">Review cards →</span></a>
        <a class="info-card link-card" href="#/capstones"><h3>🏗️ ${COURSE.capstones.length} capstone projects</h3><p>Portfolio-grade builds with architecture constraints and a grading rubric.</p><span class="card-cta">See capstones →</span></a>
      </div>
    </section>`)
}

function renderCurriculum() {
  return layout(`
    <header class="page-head"><span class="eyebrow">Curriculum</span><h1>${esc(COURSE.meta.title)}</h1><p>${esc(COURSE.meta.curriculumNote)}</p></header>
    <div class="curriculum-list">
      ${COURSE.modules.map((m, i) => `<section class="module-block">
        <div class="mb-head"><div><span class="module-num">${String(i + 1).padStart(2, '0')}</span><h2>${esc(m.title)}</h2></div><a class="btn ghost sm" href="#/module/${m.id}">Module overview</a></div>
        <p class="mb-blurb">${esc(m.blurb)}</p>
        <div class="lesson-rows">
          ${m.lessons.map((l) => `<a class="lesson-row" href="#/lesson/${l.id}"><span class="lr-check ${state.done[l.id] ? 'ok' : ''}">${state.done[l.id] ? '✓' : ''}</span><span class="lr-main"><b>${esc(l.title)}</b><small>${esc(l.summary)}</small></span><span class="lr-meta"><span class="tag">${esc(l.level)}</span><span>${l.minutes} min</span></span></a>`).join('')}
        </div>
      </section>`).join('')}
    </div>`)
}

function renderModule(id) {
  const m = COURSE.modules.find((x) => x.id === id)
  if (!m) return notFound()
  return layout(`
    <header class="page-head"><a class="crumb" href="#/curriculum">← Curriculum</a><span class="eyebrow">Module</span><h1>${esc(m.title)}</h1><p>${esc(m.blurb)}</p></header>
    <div class="lesson-rows">
      ${m.lessons.map((l) => `<a class="lesson-row" href="#/lesson/${l.id}"><span class="lr-check ${state.done[l.id] ? 'ok' : ''}">${state.done[l.id] ? '✓' : ''}</span><span class="lr-main"><b>${esc(l.title)}</b><small>${esc(l.summary)}</small></span><span class="lr-meta"><span class="tag">${esc(l.level)}</span><span>${l.minutes} min</span></span></a>`).join('')}
    </div>`)
}

function sectionHtml(sec) {
  return `<section class="content-section">
    <h2>${esc(sec.h)}</h2>
    ${(sec.p || []).map((x) => `<p>${esc(x)}</p>`).join('')}
    ${sec.bullets ? `<ul class="deep-list">${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
    ${sec.table ? `<div class="table-wrap"><table><thead><tr>${sec.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${sec.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
    ${sec.callout ? `<aside class="callout"><b>${esc(sec.callout.title)}</b><p>${esc(sec.callout.body)}</p></aside>` : ''}
  </section>`
}

function renderLesson(id) {
  const idx = ALL_LESSONS.findIndex((l) => l.id === id)
  if (idx < 0) return notFound()
  const l = ALL_LESSONS[idx]; const prev = ALL_LESSONS[idx - 1], next = ALL_LESSONS[idx + 1]
  const done = !!state.done[l.id]
  return layout(`
    <div class="lesson-layout">
      <article class="lesson-article">
        <header class="lesson-head">
          <a class="crumb" href="#/module/${l.moduleId}">← ${esc(l.moduleTitle)}</a>
          <div class="meta-row"><span class="tag amber">${esc(l.level)}</span><span class="tag">${l.minutes} min</span><span class="tag">${esc(l.moduleTitle)}</span></div>
          <h1>${esc(l.title)}</h1>
          <p class="lede">${esc(l.summary)}</p>
        </header>
        ${l.focus ? `<section class="focus-box"><span class="eyebrow">Focus on this</span><h2>Key information to remember</h2><ul>${l.focus.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></section>` : ''}
        ${l.sections.map(sectionHtml).join('')}
        ${l.scenario ? `<section class="scenario"><span class="eyebrow">Production reality</span><h2>${esc(l.scenario.title)}</h2>${l.scenario.body.map((p) => `<p>${esc(p)}</p>`).join('')}${l.scenario.takeaways ? `<ul>${l.scenario.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</section>` : ''}
        ${l.interview ? `<section class="interview"><span class="eyebrow">Interview room</span><h2>Real interview questions</h2>${l.interview.map((qa) => `<div class="qa-card"><div class="qtext">“${esc(qa.q)}”</div><span class="tag violet">${esc(qa.context)}</span><details><summary>Model answer</summary><p>${esc(qa.answer)}</p></details></div>`).join('')}</section>` : ''}
        ${l.quiz ? `<section class="quiz-box" data-quiz="${l.id}"><span class="eyebrow">Checkpoint</span><h2>Quiz — ${l.quiz.length} questions</h2>${l.quiz.map((q, qi) => `<div class="quiz-q" data-q="${qi}"><p><b>${qi + 1}.</b> ${esc(q.q)}</p><div class="opts">${q.options.map((o, oi) => `<label><input type="radio" name="q-${l.id}-${qi}" value="${oi}"><span>${esc(o)}</span></label>`).join('')}</div><div class="q-feedback"></div></div>`).join('')}<button class="btn primary" id="checkQuiz">Check answers</button><div class="quiz-result" id="quizResult"></div></section>` : ''}
        <div class="lesson-actions">
          <button class="btn ${done ? 'done' : 'primary'}" id="markDone">${done ? '✓ Completed — click to undo' : 'Mark lesson complete (+20 XP)'}</button>
          <div class="prev-next">${prev ? `<a class="btn ghost sm" href="#/lesson/${prev.id}">← ${esc(prev.title.slice(0, 28))}</a>` : ''}${next ? `<a class="btn ghost sm" href="#/lesson/${next.id}">${esc(next.title.slice(0, 28))} →</a>` : ''}</div>
        </div>
      </article>
      <aside class="lesson-aside">
        <div class="aside-card"><span class="eyebrow">In this module</span>${COURSE.modules.find((m) => m.id === l.moduleId).lessons.map((x) => `<a class="aside-link ${x.id === l.id ? 'current' : ''}" href="#/lesson/${x.id}"><span>${state.done[x.id] ? '✓' : '○'}</span>${esc(x.title)}</a>`).join('')}</div>
        <div class="aside-card"><span class="eyebrow">Your progress</span><div class="big-stat">${doneLessons()}<small>/${ALL_LESSONS.length} lessons</small></div><div class="hero-bar"><i style="width:${Math.round((doneLessons() / ALL_LESSONS.length) * 100)}%"></i></div><p class="aside-note">${fmt(state.xp)} XP · Level ${level()} · ${state.streak}-day streak</p></div>
      </aside>
    </div>`)
}

function bindLesson(id) {
  const l = ALL_LESSONS.find((x) => x.id === id)
  $('#markDone')?.addEventListener('click', () => {
    if (state.done[id]) { delete state.done[id]; state.xp = Math.max(0, state.xp - 20) } else { state.done[id] = true; state.xp += 20 }
    save(); render()
  })
  $('#checkQuiz')?.addEventListener('click', () => {
    if (!l.quiz) return
    let correct = 0
    l.quiz.forEach((q, qi) => {
      const wrap = document.querySelector(`.quiz-q[data-q="${qi}"]`)
      const picked = wrap.querySelector('input:checked')
      const fb = wrap.querySelector('.q-feedback')
      wrap.querySelectorAll('label').forEach((lab, li) => lab.classList.toggle('correct', li === q.answer))
      if (picked && Number(picked.value) === q.answer) { correct++; fb.className = 'q-feedback ok'; fb.textContent = `✓ Correct — ${q.explain}` }
      else { fb.className = 'q-feedback bad'; fb.textContent = `✗ ${picked ? 'Not quite' : 'Pick an answer'} — ${q.explain}` }
    })
    const pct = Math.round((correct / l.quiz.length) * 100)
    const prevBest = state.quiz[id] || 0
    $('#quizResult').textContent = `Score: ${correct}/${l.quiz.length} (${pct}%)${pct > prevBest ? ' — new best!' : ''}`
    if (pct > prevBest) { state.quiz[id] = pct; addXp(10 + correct * 3) } else save()
  })
}

function renderLabs() {
  return layout(`
    <header class="page-head"><span class="eyebrow">Hands-on</span><h1>Labs & exercises</h1><p>Each lab mirrors a real ticket or production incident. Complete the deliverable, then tick it off to bank XP.</p></header>
    <div class="filter-row" id="levelFilter"><button class="chip active" data-level="all">All levels</button>${[...new Set(COURSE.labs.map((x) => x.level))].map((lv) => `<button class="chip" data-level="${esc(lv)}">${esc(lv)}</button>`).join('')}</div>
    <div class="lab-grid" id="labGrid">${COURSE.labs.map((lab) => labCard(lab)).join('')}</div>`)
}
function labCard(lab) {
  const done = !!state.labs[lab.id]
  return `<article class="lab-card ${done ? 'is-done' : ''}" data-level="${esc(lab.level)}">
    <div class="lab-top"><span class="tag amber">${esc(lab.level)}</span><span class="tag">${esc(lab.time)}</span><span class="tag">${esc(lab.track || 'Lab')}</span></div>
    <h3>${esc(lab.title)}</h3><p>${esc(lab.goal)}</p>
    <details><summary>Steps & deliverable</summary><ol>${lab.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><div class="deliverable"><b>Deliverable:</b> ${esc(lab.deliverable)}</div><div class="deliverable"><b>Done when:</b> ${esc(lab.acceptance)}</div></details>
    <button class="btn ${done ? 'done' : 'ghost'} sm lab-toggle" data-lab="${lab.id}">${done ? '✓ Lab complete' : 'Mark lab complete (+25 XP)'}</button>
  </article>`
}
function bindLabs() {
  $('#levelFilter')?.addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return
    $('#levelFilter').querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b))
    const lv = b.dataset.level
    $('#labGrid').querySelectorAll('.lab-card').forEach((c) => { c.style.display = lv === 'all' || c.dataset.level === lv ? '' : 'none' })
  })
  document.querySelectorAll('.lab-toggle').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.lab
    if (state.labs[id]) { delete state.labs[id]; state.xp = Math.max(0, state.xp - 25) } else { state.labs[id] = true; state.xp += 25 }
    save(); render()
  }))
}

function renderCards() {
  const tags = [...new Set(COURSE.flashcards.map((c) => c.tag))]
  const known = COURSE.flashcards.filter((c) => state.cards[c.id] === 'known').length
  return layout(`
    <header class="page-head"><span class="eyebrow">Spaced repetition</span><h1>Flashcards</h1><p>Click a card to flip. Mark “Known” only if you could explain it out loud in an interview. ${known}/${COURSE.flashcards.length} known.</p></header>
    <div class="filter-row" id="tagFilter"><button class="chip active" data-tag="all">All topics</button>${tags.map((t) => `<button class="chip" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="card-grid" id="cardGrid">${COURSE.flashcards.map((c) => flashcardHtml(c)).join('')}</div>`)
}
function flashcardHtml(c) {
  const st = state.cards[c.id]
  return `<div class="flash-card ${st || ''}" data-tag="${esc(c.tag)}" data-card="${c.id}">
    <div class="flash-inner"><div class="flash-face front"><span class="tag">${esc(c.tag)}</span><p>${esc(c.front)}</p><small>Click to reveal</small></div><div class="flash-face back"><p>${esc(c.back)}</p><small>Click to hide</small></div></div>
    <div class="flash-actions"><button class="btn ghost sm" data-mark="again" data-id="${c.id}">Review again</button><button class="btn ${st === 'known' ? 'done' : 'ghost'} sm" data-mark="known" data-id="${c.id}">Known (+2 XP)</button></div>
  </div>`
}
function bindCards() {
  $('#tagFilter')?.addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return
    $('#tagFilter').querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b))
    const tag = b.dataset.tag
    $('#cardGrid').querySelectorAll('.flash-card').forEach((c) => { c.style.display = tag === 'all' || c.dataset.tag === tag ? '' : 'none' })
  })
  document.querySelectorAll('.flash-card').forEach((card) => {
    card.addEventListener('click', (e) => { if (e.target.closest('button')) return; card.classList.toggle('flipped') })
  })
  document.querySelectorAll('[data-mark]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation()
    const id = b.dataset.id, prev = state.cards[id]
    if (b.dataset.mark === 'known') { if (prev !== 'known') { state.cards[id] = 'known'; state.xp += 2 } }
    else state.cards[id] = 'again'
    save(); render()
  }))
}

function renderCapstones() {
  return layout(`
    <header class="page-head"><span class="eyebrow">Portfolio</span><h1>Capstone projects</h1><p>Resume-grade builds that force trade-offs, evidence and operational thinking — the same way senior engineers present work in design reviews.</p></header>
    <div class="capstone-grid">${COURSE.capstones.map((c, i) => `<article class="capstone-card"><span class="capstone-num">Capstone ${i + 1}</span><h2>${esc(c.title)}</h2><p>${esc(c.brief)}</p><div class="cap-cols"><div><h3>Requirements</h3><ul>${c.requirements.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div><div><h3>Rubric</h3><ul>${c.rubric.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div></div></article>`).join('')}</div>`)
}

function renderProgress() {
  const bs = badges(), d = doneLessons(), quizCount = Object.keys(state.quiz).length
  return layout(`
    <header class="page-head"><span class="eyebrow">Progress</span><h1>Your learning cockpit</h1><p>Everything stays in your browser via localStorage. Export a backup before switching devices.</p></header>
    <div class="stat-row">
      <div class="stat-card"><span>Lessons</span><b>${d}/${ALL_LESSONS.length}</b></div>
      <div class="stat-card"><span>XP / Level</span><b>${fmt(state.xp)} · Lv ${level()}</b></div>
      <div class="stat-card"><span>Streak</span><b>${state.streak} day(s)</b></div>
      <div class="stat-card"><span>Quizzes passed</span><b>${quizCount}/${ALL_LESSONS.filter((l) => l.quiz).length}</b></div>
      <div class="stat-card"><span>Labs done</span><b>${Object.keys(state.labs).length}/${COURSE.labs.length}</b></div>
      <div class="stat-card"><span>Cards known</span><b>${Object.keys(state.cards).filter((k) => state.cards[k] === 'known').length}/${COURSE.flashcards.length}</b></div>
    </div>
    <section class="section"><div class="section-head"><div><span class="eyebrow">Achievements</span><h2>Badges</h2></div></div><div class="badge-grid">${bs.map((b) => `<div class="badge ${b.ok ? 'on' : ''}"><span class="badge-dot">${b.ok ? '★' : '☆'}</span><div><b>${esc(b.label)}</b><small>${esc(b.desc)}</small></div></div>`).join('')}</div></section>
    <section class="section"><div class="section-head"><div><span class="eyebrow">Lesson mastery</span><h2>Completion map</h2></div></div><div class="mastery-grid">${ALL_LESSONS.map((l) => `<a class="mastery ${state.done[l.id] ? 'done' : ''}" href="#/lesson/${l.id}"><span>${state.done[l.id] ? '✓' : '○'}</span><div><b>${esc(l.title)}</b><small>${esc(l.moduleTitle)}${state.quiz[l.id] ? ` · quiz ${state.quiz[l.id]}%` : ''}</small></div></a>`).join('')}</div></section>
    <section class="section"><div class="section-head"><div><span class="eyebrow">Backup</span><h2>Export / import progress</h2></div></div><div class="backup-box"><textarea id="backupData" rows="5" spellcheck="false" placeholder="Click Export to see your progress JSON, or paste an export here and click Import."></textarea><div class="hero-actions"><button class="btn primary sm" id="exportBtn">Export</button><button class="btn ghost sm" id="importBtn">Import</button><button class="btn ghost sm" id="resetBtn">Reset</button></div></div></section>`)
}
function bindProgress() {
  $('#exportBtn')?.addEventListener('click', () => { $('#backupData').value = JSON.stringify(state, null, 2) })
  $('#importBtn')?.addEventListener('click', () => {
    try { const data = JSON.parse($('#backupData').value); if (!data || typeof data !== 'object') throw new Error('bad'); state = { ...load(), ...data }; save(); render() } catch { alert('Invalid progress JSON') }
  })
  $('#resetBtn')?.addEventListener('click', () => { if (confirm('Reset all progress on this device?')) { localStorage.removeItem(KEY); state = load(); save(); render() } })
}

function renderSearch(q) {
  const needle = q.toLowerCase().trim()
  if (!needle) return layout(`<header class="page-head"><span class="eyebrow">Search</span><h1>Search the course</h1><p>Type a keyword, service name, framework, case study or interview concept.</p></header>`)
  const hits = []
  ALL_LESSONS.forEach((l) => {
    const hay = `${l.title} ${l.summary} ${l.sections.map((s) => s.h + ' ' + (s.p || []).join(' ') + ' ' + (s.bullets || []).join(' ')).join(' ')} ${(l.interview || []).map((x) => x.q + ' ' + x.answer).join(' ')}`.toLowerCase()
    if (hay.includes(needle)) hits.push({ kind: 'Lesson', title: l.title, sub: l.moduleTitle, href: `#/lesson/${l.id}` })
  })
  COURSE.labs.forEach((x) => { if (`${x.title} ${x.goal}`.toLowerCase().includes(needle)) hits.push({ kind: 'Lab', title: x.title, sub: x.level, href: '#/labs' }) })
  COURSE.flashcards.forEach((x) => { if (`${x.front} ${x.back}`.toLowerCase().includes(needle)) hits.push({ kind: 'Card', title: x.front, sub: x.tag, href: '#/cards' }) })
  return layout(`<header class="page-head"><span class="eyebrow">Search</span><h1>${hits.length} result(s) for “${esc(q)}”</h1></header><div class="search-results">${hits.map((h) => `<a class="search-hit" href="${h.href}"><span class="tag">${h.kind}</span><div><b>${esc(h.title)}</b><small>${esc(h.sub)}</small></div></a>`).join('') || '<p>No matches. Try a broader term.</p>'}</div>`)
}
function notFound() { return layout(`<header class="page-head"><h1>Not found</h1><p><a class="text-link" href="#/">Back to overview</a></p></header>`) }

let searchQuery = ''
function render() {
  const hash = location.hash || '#/'
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const view = parts[0] || ''
  let html = '', binder = null
  if (view === '') html = renderHome()
  else if (view === 'curriculum') html = renderCurriculum()
  else if (view === 'module') html = renderModule(parts[1])
  else if (view === 'lesson') { html = renderLesson(parts[1]); binder = () => bindLesson(parts[1]) }
  else if (view === 'labs') { html = renderLabs(); binder = bindLabs }
  else if (view === 'cards') { html = renderCards(); binder = bindCards }
  else if (view === 'capstones') html = renderCapstones()
  else if (view === 'progress') { html = renderProgress(); binder = bindProgress }
  else if (view === 'search') html = renderSearch(searchQuery)
  else html = notFound()
  $('#app').innerHTML = html
  binder?.()
  paintChrome()
  if (view === 'search') { const inp = $('#searchInput'); inp.value = searchQuery }
  window.scrollTo({ top: 0, behavior: 'instant' })
}

function boot() {
  document.body.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <a class="brand" href="#/">${brandMark(38)}<div><b>${esc(COURSE.meta.title)}</b><span>${esc(COURSE.meta.series)}</span></div></a>
        <div class="side-progress"><div class="sp-row"><span>Course progress</span><b id="progressPct">0%</b></div><div class="track"><i id="sideProgress"></i></div></div>
        <nav class="side-nav" aria-label="Primary">
          <a class="nav-link" data-route="#/" href="#/"><span>◎</span>Overview</a>
          <a class="nav-link" data-route="#/curriculum" href="#/curriculum"><span>▤</span>Curriculum</a>
          <a class="nav-link" data-route="#/labs" href="#/labs"><span>⚗</span>Labs</a>
          <a class="nav-link" data-route="#/cards" href="#/cards"><span>▣</span>Flashcards</a>
          <a class="nav-link" data-route="#/capstones" href="#/capstones"><span>◆</span>Capstones</a>
          <a class="nav-link" data-route="#/progress" href="#/progress"><span>◉</span>Progress</a>
        </nav>
        <div class="side-modules"><span class="side-label">Modules</span>${COURSE.modules.map((m, i) => `<a href="#/module/${m.id}"><i>${String(i + 1).padStart(2, '0')}</i>${esc(m.title)}</a>`).join('')}</div>
        <div class="side-foot"><span class="side-label">${esc(COURSE.meta.footerNote || 'Zero dependencies · offline-friendly')}</span></div>
      </aside>
      <div class="main-col">
        <header class="topbar">
          <a class="mobile-brand" href="#/">${brandMark(28)}<b>${esc(COURSE.meta.title)}</b></a>
          <form class="search" id="searchForm" role="search"><span>⌕</span><input id="searchInput" type="search" placeholder="Search lessons, services, labs…" aria-label="Search course"></form>
          <div class="top-meta"><span class="pill" id="streakLabel">🔥 1d</span><span class="pill accent" id="xpLabel">0 XP</span><button class="icon-btn" id="themeBtn" type="button" aria-label="Toggle light or dark theme" title="Toggle theme">◐</button></div>
        </header>
        <div class="top-progress"><i id="progressFill"></i></div>
        <div id="app"></div>
        <footer class="site-footer"><div>${brandMark(24)}<span><b>${esc(COURSE.meta.title)}</b> · ${esc(COURSE.meta.series)}</span></div><p>${esc(COURSE.meta.disclaimer)}</p></footer>
      </div>
    </div>`
  $('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); searchQuery = $('#searchInput').value; location.hash = '#/search' })
  const themeKey = `wright:${COURSE.meta.id}:theme`
  const setTheme = (t) => { document.documentElement.dataset.theme = t; localStorage.setItem(themeKey, t) }
  setTheme(localStorage.getItem(themeKey) || COURSE.meta.themeDefault || 'light')
  $('#themeBtn').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'))
  window.addEventListener('hashchange', render)
  render()
}
boot()
