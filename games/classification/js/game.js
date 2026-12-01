/* ============================================================
   game.js — Classification game engine

   Flow (per round):
     • A random object image fills the screen.
     • Three two-choice questions, one at a time:
         Q1  Optical or Infrared?        (band)
         Q2  What kind of object?        (type)   correct + 1 random wrong
         Q3  Which instrument took it?   (instr)  correct + 1 random wrong
     • Get all three right → the picture is awarded to the collection.
   Depends on: catalog.js (CL_*), collection.js (window.SubaruCollection).
   ============================================================ */

(function () {
  'use strict';

  // ── Pools for random wrong answers, built from the catalog ──
  const typeKeys  = Object.keys(CL_TYPES);
  const instrKeys = Object.keys(CL_INSTRUMENTS);

  const el = id => document.getElementById(id);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick    = a => a[Math.random() * a.length | 0];
  const other   = (pool, not) => pick(pool.filter(x => x !== not));

  // ── State ──
  let obj = null;          // current object
  let qIndex = 0;          // 0..2
  let results = [];        // correctness per question
  let questions = [];      // built per round
  let locked = false;      // ignore clicks during feedback

  // Pick a wrong Q2 answer that never contradicts the correct one.
  // The generic "Galaxy" is a superset of the three galaxy subtypes,
  // so it must not be offered opposite a subtype (a Spiral Galaxy IS a
  // galaxy) nor a subtype opposite the generic (the image might be that
  // subtype). Distinct subtypes are mutually exclusive, so pairing them
  // is fine and makes a good question.
  function wrongTypeFor(o) {
    let pool = typeKeys.filter(k => k !== o.type);
    if (o.type === 'galaxy') {
      pool = pool.filter(k => !CL_GALAXY_SUBTYPES.includes(k));
    } else if (CL_GALAXY_SUBTYPES.includes(o.type)) {
      pool = pool.filter(k => k !== 'galaxy');
    }
    return pick(pool);
  }

  // Build the questions for the current object. The instrument question
  // (Q3) is included only when the image has a listed instrument (o.instr);
  // otherwise the round is just two questions — band + object type.
  function buildQuestions(o) {
    const wrongType = wrongTypeFor(o);
    const qs = [
      {
        prompt: 'Is this an optical or an infrared image?',
        correct: o.band,
        options: shuffle([o.band, other(CL_BANDS, o.band)]),
        label: v => v,
      },
      {
        prompt: 'What kind of object is this?',
        correct: CL_TYPES[o.type],
        options: shuffle([CL_TYPES[o.type], CL_TYPES[wrongType]]),
        label: v => v,
      },
    ];
    if (o.instr) {
      const wrongInstr = other(instrKeys, o.instr);
      qs.push({
        prompt: 'Which instrument took this image?',
        correct: CL_INSTRUMENTS[o.instr],
        options: shuffle([CL_INSTRUMENTS[o.instr], CL_INSTRUMENTS[wrongInstr]]),
        label: v => v,
      });
    }
    return qs;
  }

  // Prefer an object the player has not yet collected, and balance the
  // selection by instrument. The catalog holds many more HSC pictures than
  // anything else, so a plain random pick would show HSC almost every time
  // and the instrument answer would always be "HSC". Instead we pick an
  // instrument group first — each group equally likely whether it holds 30
  // pictures or 1 — then a random picture within it, so the player actually
  // has to think. Pictures with no listed instrument form their own group.
  function nextObject() {
    const have = window.SubaruCollection.get('classification');
    const fresh = CL_CATALOG.filter(o => !have.includes(o.id));
    let from = fresh.length ? fresh : CL_CATALOG;
    // Avoid immediately repeating the same image (unless it is the only one)
    if (obj) {
      const noRepeat = from.filter(o => o.id !== obj.id);
      if (noRepeat.length) from = noRepeat;
    }
    // Group the candidates by instrument, pick a group, then a picture.
    const groups = {};
    from.forEach(o => {
      const k = o.instr || 'none';
      (groups[k] = groups[k] || []).push(o);
    });
    const keys = Object.keys(groups);
    // Weighted group pick: weight = (group size) ** GROUP_BIAS. Bigger
    // groups (HSC) come up more often, but heavily dampened — 0 would make
    // every instrument equally likely (HSC ~11%, but its 34 pictures become
    // slow to collect), 1 would be raw count (HSC ~68%, drowning the rest).
    // 0.4 keeps HSC around 30% of rounds — common enough that its pictures
    // stay collectable, rare enough that the player must still think.
    const GROUP_BIAS = 0.4;
    const weights = keys.map(k => Math.pow(groups[k].length, GROUP_BIAS));
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    let gi = 0;
    while (gi < keys.length - 1 && (r -= weights[gi]) >= 0) gi++;
    return pick(groups[keys[gi]]);
  }

  // ── Rendering ──
  function startRound() {
    obj = nextObject();
    qIndex = 0;
    results = [];
    questions = buildQuestions(obj);
    locked = false;

    // Background image (with graceful fallback if the file is missing)
    const stage = el('cl-stage');
    stage.classList.remove('is-ready');
    const img = new Image();
    img.onload  = () => { stage.style.backgroundImage = `url("${obj.img}")`; stage.classList.add('is-ready'); };
    img.onerror = () => { stage.style.backgroundImage = 'none'; stage.classList.add('is-ready', 'is-missing'); };
    stage.classList.toggle('is-missing', false);
    img.src = obj.img;

    el('cl-result').classList.remove('show');
    el('cl-quiz').classList.add('show');
    renderQuestion();
  }

  function renderQuestion() {
    const q = questions[qIndex];
    el('cl-step').textContent = `Question ${qIndex + 1} of ${questions.length}`;
    // progress dots — one per question (2 or 3)
    el('cl-dots').innerHTML = questions.map((_, i) => {
      let cls = 'cl-dot';
      if (i < results.length) cls += results[i] ? ' good' : ' bad';
      else if (i === qIndex) cls += ' current';
      return `<span class="${cls}"></span>`;
    }).join('');

    el('cl-prompt').textContent = q.prompt;

    const box = el('cl-options');
    box.innerHTML = '';
    q.options.forEach(val => {
      const b = document.createElement('button');
      b.className = 'cl-opt';
      b.type = 'button';
      b.textContent = q.label(val);
      b.onclick = () => answer(val, b);
      box.appendChild(b);
    });
  }

  function answer(val, btn) {
    if (locked) return;
    locked = true;
    const q = questions[qIndex];
    const isRight = val === q.correct;
    results.push(isRight);

    // Reveal correct / wrong on the buttons
    Array.from(el('cl-options').children).forEach(b => {
      b.disabled = true;
      if (b.textContent === q.correct) b.classList.add('correct');
      else if (b === btn) b.classList.add('wrong');
    });

    setTimeout(() => {
      qIndex++;
      locked = false;
      if (qIndex < questions.length) renderQuestion();
      else finishRound();
    }, 1000);
  }

  function finishRound() {
    const allRight = results.every(Boolean);
    el('cl-quiz').classList.remove('show');

    let awarded = false;
    if (allRight) awarded = window.SubaruCollection.award(obj.id, 'classification');

    const res = el('cl-result');
    res.className = 'cl-result show ' + (allRight ? 'win' : 'lose');
    res.innerHTML = `
      <div class="cl-result-card">
        <div class="cl-result-head">${allRight ? 'Correct — picture collected!' : 'Not quite'}</div>
        <div class="cl-result-name">${obj.name}</div>
        <div class="cl-answers">
          ${answerRow('Image',      results[0], obj.band)}
          ${answerRow('Object',     results[1], CL_TYPES[obj.type])}
          ${obj.instr ? answerRow('Instrument', results[2], CL_INSTRUMENTS[obj.instr]) : ''}
        </div>
        ${allRight
          ? `<div class="cl-result-note">${awarded ? 'Added to your collection.' : 'Already in your collection.'}</div>`
          : `<div class="cl-result-note">Get them all right to collect the picture.</div>`}
        <div class="cl-result-btns">
          <button class="cl-btn ghost" type="button" onclick="CLGame.openCollection()">My Collection</button>
          <button class="cl-btn primary" type="button" onclick="CLGame.next()">Next picture ›</button>
        </div>
      </div>`;
    updateScore();
  }

  function answerRow(label, right, correctVal) {
    return `<div class="cl-answer-row ${right ? 'good' : 'bad'}">
      <span class="cl-answer-status">${right ? 'Correct' : 'Wrong'}</span>
      <span class="cl-answer-label">${label}</span>
      <span class="cl-answer-val">${correctVal}</span>
    </div>`;
  }

  function updateScore() {
    const n = window.SubaruCollection.get('classification').length;
    el('cl-score').textContent = `Collected: ${n} / ${CL_CATALOG.length}`;
  }

  // ── Collection overlay ──
  function openCollection() {
    const have = window.SubaruCollection.get('classification');

    const owned = CL_CATALOG.filter(o => have.includes(o.id));
    const cards = CL_CATALOG.map(o => {
      const got = have.includes(o.id);
      if (got) {
        return `<figure class="cl-coll-card" title="${o.name} — click to expand"
                        onclick="CLGame.openDetails('${o.id}')">
          <div class="cl-coll-img" style="background-image:url('${o.img}')"></div>
          <div class="cl-coll-name">${o.name}</div>
        </figure>`;
      }
      return `<figure class="cl-coll-card locked" title="Not yet collected">
        <div class="cl-coll-img"></div>
        <div class="cl-coll-name">???</div>
      </figure>`;
    }).join('');

    el('cl-collection').innerHTML = `
      <div class="cl-coll-box">
        <button class="cl-coll-close" type="button" onclick="CLGame.closeCollection()" title="Close">✕</button>
        <div class="cl-coll-title">My Collection <span class="cl-coll-count">${owned.length} / ${CL_CATALOG.length}</span></div>
        <div class="cl-coll-grid">${cards}</div>
      </div>`;
    el('cl-collection').classList.add('show');
  }
  function closeCollection() { el('cl-collection').classList.remove('show'); }

  // ── Expanded picture ──
  function fact(label, val) {
    return `<div class="cl-fact"><span class="cl-fact-label">${label}</span><span class="cl-fact-val">${val}</span></div>`;
  }
  function openDetails(id) {
    const o = CL_CATALOG.find(x => x.id === id);
    if (!o || !window.SubaruCollection.has(id, 'classification')) return;
    const d = el('cl-details');
    d.innerHTML = `
      <div class="cl-details-box">
        <button class="cl-details-close" type="button" onclick="CLGame.closeDetails()" title="Close">✕</button>
        <img class="cl-details-img" src="${o.img}" alt="${o.name}">
        <div class="cl-details-body">
          <div class="cl-details-name">${o.name}</div>
          <div class="cl-details-facts">
            ${fact('Image', o.band)}
            ${fact('Object', CL_TYPES[o.type])}
            ${o.instr ? fact('Instrument', CL_INSTRUMENTS[o.instr]) : ''}
          </div>
        </div>
      </div>`;
    d.classList.add('show');
  }
  function closeDetails() { el('cl-details').classList.remove('show'); }

  // ── Public API ──
  window.CLGame = {
    next: startRound,
    openCollection,
    closeCollection,
    openDetails,
    closeDetails,
  };

  // ── Boot ──
  document.addEventListener('DOMContentLoaded', () => {
    updateScore();
    startRound();
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      // Close the top-most overlay first
      if (el('cl-details').classList.contains('show')) closeDetails();
      else closeCollection();
    });
  });
})();
