/* SATs Reasoning Practice: parent dashboard. Progress, settings, reminders, custom questions. */
(function () {
  'use strict';
  var SR = window.SR, cfg = window.SRP_ADMIN || {}, root = document.getElementById('srp-admin');
  if (!root) return;
  var D = null, tab = 'progress', msg = '', templates = SR.templates.slice();

  function h(tag, attrs) {
    var e = document.createElement(tag), i, c;
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (k === 'value') e.value = attrs[k];
      else if (k === 'checked') e.checked = !!attrs[k];
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]);
    });
    for (i = 2; i < arguments.length; i++) {
      c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) { c.forEach(function (x) { if (x) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); continue; }
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    return e;
  }
  function api(path, method, body) {
    return fetch(cfg.rest + path, { method: method || 'GET', credentials: 'same-origin', headers: { 'X-WP-Nonce': cfg.nonce, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || ('HTTP ' + r.status)); return j; }); });
  }
  function refresh(user) {
    return api('admin/overview' + (user ? '?user=' + user : '')).then(function (d) {
      D = d;
      templates = SR.templates.concat((d.custom || []).filter(function (c) { return !SR.testCustom(c); }).map(SR.customTemplate));
      draw();
    }).catch(function (e) { root.textContent = 'Could not load: ' + e.message; });
  }
  function say(m, bad) { msg = { t: m, bad: bad }; draw(); }
  function pct(a, b) { return b ? Math.round(100 * a / b) + '%' : '-'; }
  function ago(ms) { if (!ms) return 'never'; var d = Math.floor((Date.now() - ms) / 86400000); return d === 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; }

  function draw() {
    root.innerHTML = '';
    var who = h('select', { onchange: function () { refresh(this.value); } }, D.people.map(function (p) { return h('option', { value: p.id, selected: p.id === D.user ? 'selected' : false }, p.name); }));
    root.appendChild(h('p', null, 'Learner: ', who, '  Version ' + D.version));
    var tabs = h('div', { class: 'srp-tabs' });
    [['progress', 'Progress'], ['skills', 'Skills'], ['catalogue', 'All question types'], ['settings', 'Settings'], ['reminders', 'Reminders'], ['custom', 'Custom questions'], ['help', 'Help']].forEach(function (t) {
      tabs.appendChild(h('button', { class: tab === t[0] ? 'on' : '', onclick: function () { tab = t[0]; msg = ''; draw(); } }, t[1]));
    });
    root.appendChild(tabs);
    if (msg) root.appendChild(h('div', { class: 'srp-msg' + (msg.bad ? ' srp-bad' : '') }, msg.t));
    ({ progress: tProgress, skills: tSkills, catalogue: tCatalogue, settings: tSettings, reminders: tReminders, custom: tCustom, help: tHelp })[tab]();
  }

  function stat(label, val) { return h('div', { class: 'srp-card' }, h('b', null, val), label); }

  /* ---- progress ---- */
  function tProgress() {
    if (D.stuck) {
      root.appendChild(h('div', { class: 'srp-stuck' },
        h('p', null, h('strong', null, 'He is stuck: '), D.stuck.title + ' (' + D.stuck.wrong + ' wrong in one lesson, ' + D.stuck.at + '). Practice is paused until you clear this.'),
        h('p', { class: 'srp-help' }, 'Sit with him and work one through first. Clearing sends that skill back to stage 1 so it rebuilds with support.'),
        h('button', { class: 'button button-primary', onclick: function () { api('admin/stuck-clear', 'POST', { user: D.user }).then(function () { say('Cleared. Practice is open again.'); return refresh(D.user); }); } }, 'I have helped him, clear it')));
    }
    var g = D.game || SR.game.fresh(), lv = SR.levelFor(g.xp || 0), days = D.daily || [], n = 0, ok = 0;
    days.forEach(function (d) { n += +d.n; ok += +d.ok; });
    root.appendChild(h('div', { class: 'srp-cards' },
      stat('Streak (days)', D.streak), stat('Level', lv.level + ' ' + lv.title), stat('Questions, last 30 days', n), stat('Accuracy, last 30 days', pct(ok, n)),
      stat('Picture', (g.n || 0) + '/' + SR.game.total(g) + ' pixels')));
    var rows = days.slice(0, 14).map(function (d) { return h('tr', null, h('td', null, d.d), h('td', null, d.n), h('td', null, d.ok), h('td', null, pct(+d.ok, +d.n)), h('td', null, h('span', { class: 'srp-bar', style: 'width:' + Math.round(100 * d.ok / d.n) + 'px' }))); });
    if (D.settings.money_on) moneyPanel();
    calibration();
    root.appendChild(h('h3', null, 'Recent days'));
    root.appendChild(h('table', null, h('thead', null, h('tr', null, ['Day', 'Questions', 'Correct', 'Accuracy', ''].map(function (x) { return h('th', null, x); }))), h('tbody', null, rows.length ? rows : h('tr', null, h('td', { colspan: 5 }, 'No practice yet.')))));

    var topics = {};
    templates.forEach(function (t) { var s = D.mastery[t.id]; var o = topics[t.topic] = topics[t.topic] || { seen: 0, sc: 0, tot: 0 }; o.tot++; if (s && s.att) { o.seen++; o.sc += SR.score(s); } });
    root.appendChild(h('h3', null, 'Topics (confidence, adjusted for lucky answers and time since last seen)'));
    root.appendChild(h('table', null, h('thead', null, h('tr', null, ['Topic', 'Skills tried', 'Confidence'].map(function (x) { return h('th', null, x); }))),
      h('tbody', null, Object.keys(topics).map(function (k) { var o = topics[k]; return h('tr', null, h('td', null, k), h('td', null, o.seen + ' of ' + o.tot), h('td', null, o.seen ? Math.round(o.sc / o.seen) + '%' : '-')); }))));

    root.appendChild(h('h3', null, 'Latest answers (working shown where he typed it)'));
    root.appendChild(h('table', null, h('thead', null, h('tr', null, ['When', 'Skill', 'Stage', 'Sure?', 'Result', 'Time', 'He answered', 'Expected', 'Working'].map(function (x) { return h('th', null, x); }))),
      h('tbody', null, (D.recent || []).map(function (a) {
        var t = templates.filter(function (x) { return x.id === a.tid; })[0];
        return h('tr', null, h('td', null, a.created), h('td', null, t ? t.title : a.tid), h('td', null, a.stage), h('td', null, ['', 'Guess', 'Think so', 'Certain'][+a.conf || 0]),
          h('td', { class: +a.correct ? 'srp-good' : 'srp-bad' }, (+a.correct ? 'Right' : 'Wrong') + (+a.hinted ? ' (helped)' : '') + (+a.correct && !+a.in_time && +a.limit_secs ? ' (slow)' : '')),
          h('td', null, a.secs + 's' + (+a.limit_secs ? ' / ' + a.limit_secs + 's' : '')), h('td', null, a.given), h('td', null, a.expected), h('td', null, a.working || ''));
      }))));

    root.appendChild(h('div', { class: 'srp-actions' },
      h('button', { class: 'button', onclick: exportCsv }, 'Download all answers (CSV)'),
      h('button', { class: 'button', onclick: recalc }, 'Recalculate scores from history'),
      h('button', { class: 'button', onclick: function () { if (confirm('Reset every skill score for this learner? Answer history is kept.')) api('admin/reset', 'POST', { user: D.user, everything: true }).then(function () { refresh(D.user); }); } }, 'Reset all skill scores')));
  }
  function gbp(p) { return '\u00a3' + (p / 100).toFixed(2); }
  function moneyPanel() {
    var m = D.money || { earned: 0, paid: 0, events: [] }, owed = Math.max(0, m.earned - m.paid);
    var amt = h('input', { type: 'number', value: (owed / 100).toFixed(2), step: '0.01', min: '0', style: 'width:100px' });
    root.appendChild(h('h3', null, 'Pocket money'));
    root.appendChild(h('div', { class: 'srp-cards' }, stat('Earned in total', gbp(m.earned)), stat('Paid so far', gbp(m.paid)), stat('Owed to him', gbp(owed))));
    root.appendChild(h('p', null, 'Mark as paid: \u00a3 ', amt, ' ', h('button', { class: 'button', onclick: function () {
      var pence = Math.round(parseFloat(amt.value || '0') * 100);
      if (!pence) return say('Enter an amount to mark as paid.', true);
      api('admin/money-paid', 'POST', { user: D.user, amount: pence, note: 'Paid' }).then(function () { say('Recorded. The plugin only keeps the record. Hand over the money yourself.'); return refresh(D.user); }).catch(function (e) { say(e.message, true); });
    } }, 'Mark paid')));
    if ((m.events || []).length) root.appendChild(h('table', null, h('thead', null, h('tr', null, ['Date', 'What', 'Amount'].map(function (x) { return h('th', null, x); }))),
      h('tbody', null, m.events.slice(0, 10).map(function (e) { return h('tr', null, h('td', null, e.d), h('td', null, e.type === 'paid' ? 'Paid' : (e.note || 'Bonus')), h('td', null, gbp(e.p))); }))));
  }
  /* Does he know when he knows? Compares how sure he said he was with how often he was right. */
  function calibration() {
    var c = D.calib || [], names = { 1: 'Guessing', 2: 'Think so', 3: 'Certain' };
    if (!c.length) return;
    root.appendChild(h('h3', null, 'How sure he says he is, against how often he is right (30 days)'));
    root.appendChild(h('table', null, h('thead', null, h('tr', null, ['He said', 'Answers', 'Right'].map(function (x) { return h('th', null, x); }))),
      h('tbody', null, c.map(function (r) { return h('tr', null, h('td', null, names[r.conf]), h('td', null, r.n), h('td', null, pct(+r.ok, +r.n))); }))));
    root.appendChild(h('p', { class: 'srp-help' }, 'When "Certain" is right far less often than it should be, he has confident misunderstandings. These are the most useful ones to talk through.'));
  }
  function exportCsv() {
    api('admin/attempts?user=' + D.user + '&limit=20000').then(function (rows) {
      var cols = ['created', 'tid', 'topic', 'stage', 'correct', 'in_time', 'hinted', 'conf', 'secs', 'limit_secs', 'given', 'expected', 'working'];
      var esc = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
      var csv = [cols.join(',')].concat(rows.map(function (r) { return cols.map(function (c) { return esc(r[c]); }).join(','); })).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'sats-answers.csv'; a.click();
    }).catch(function (e) { say(e.message, true); });
  }
  /* Replays every stored answer through the current scoring rules. Used after an update changes how scoring works. */
  function recalc() {
    api('admin/attempts?user=' + D.user + '&limit=20000').then(function (rows) {
      if (!rows.length) return say('No answers recorded yet, so there is nothing to recalculate.');
      var m = SR.replay(templates, rows);
      if (!Object.keys(m).length) return say('None of the recorded answers match a current skill.');
      return api('admin/mastery', 'POST', { user: D.user, mastery: m }).then(function (r) { say('Recalculated ' + r.updated + ' skills from ' + rows.length + ' answers.'); return refresh(D.user); });
    }).catch(function (e) { say(e.message, true); });
  }

  /* ---- skills ---- */
  function tSkills() {
    var dis = D.settings.disabled || [];
    root.appendChild(h('p', { class: 'srp-help' }, 'Stage 1 pick the answer, 2 pick the plan, 3 work it out, 4 step by step, 5 show working. Changing a stage here keeps his history. Untick a skill to stop it appearing.'));
    var head = ['On', 'Skill', 'Topic', 'Tier', 'Stage', 'Confidence', 'Tries', 'Avg time', 'Last seen', ''];
    var body = templates.map(function (t) {
      var s = D.mastery[t.id], on = dis.indexOf(t.id) < 0;
      var stage = h('select', { onchange: function () { api('admin/stage', 'POST', { user: D.user, tid: t.id, stage: +this.value }).then(function () { refresh(D.user); }); } },
        [1, 2, 3, 4, 5].map(function (n) { return h('option', { value: n, selected: s && s.stage === n ? 'selected' : false }, n); }));
      return h('tr', null,
        h('td', null, h('input', { type: 'checkbox', checked: on, onchange: function () {
          var d = (D.settings.disabled || []).filter(function (x) { return x !== t.id; }); if (!this.checked) d.push(t.id);
          api('admin/settings', 'POST', { disabled: d }).then(function (st) { D.settings = st; }); } })),
        h('td', null, t.title + (t.custom ? ' (custom)' : '')), h('td', null, t.topic), h('td', null, t.paper === 'spot' ? '-' : t.tier),
        h('td', null, t.paper === 'spot' ? '-' : stage), h('td', null, s ? SR.score(s) + '%' : '-'), h('td', null, s ? s.att : 0), h('td', null, s && s.att ? Math.round(s.avg) + 's' : '-'),
        h('td', null, s ? ago(s.last) : '-'),
        h('td', null, s ? h('button', { class: 'button-link', onclick: function () { api('admin/reset', 'POST', { user: D.user, tid: t.id }).then(function () { refresh(D.user); }); } }, 'reset') : ''));
    });
    root.appendChild(h('table', null, h('thead', null, h('tr', null, head.map(function (x) { return h('th', null, x); }))), h('tbody', null, body)));
  }

  /* ---- every question type, with live samples and a coverage checklist ---- */
  function sample(t) {
    try {
      var q = SR.makeQuestion(t, Math.floor(Math.random() * 2e9) + 1);
      if (q.kind === 'spot') return { text: q.ask + ' (facts: ' + q.pieces.map(function (x) { return (x.rel ? '[' : '') + x.t + (x.rel ? ']' : ''); }).join(' ') + ')', ans: 'tap only the [bracketed] facts' };
      return { text: q.text, ans: SR.show(q) };
    } catch (e) { return { text: 'Could not generate: ' + e.message, ans: '' }; }
  }
  function tCatalogue() {
    var meta = SR.meta || {}, cov = SR.coverage || [];
    var byCode = {};
    templates.forEach(function (t) { ((meta[t.id] || {}).codes || []).forEach(function (c) { (byCode[c] = byCode[c] || []).push(t); }); });
    var yes = cov.filter(function (c) { return c[2] === 'yes'; }).length, part = cov.filter(function (c) { return c[2] === 'part'; }).length, no = cov.filter(function (c) { return c[2] === 'no'; }).length;
    var items = SR.paperItems || [], withFam = items.filter(function (i) { return i.family; }).length, fmt = {};
    items.forEach(function (i) { fmt[i.format] = (fmt[i.format] || 0) + 1; });
    var fmtNo = ['tick', 'match', 'draw', 'explain', 'order'].reduce(function (a, k) { return a + (fmt[k] || 0); }, 0);
    root.appendChild(h('div', { class: 'srp-note' },
      h('p', null, h('strong', null, templates.length + ' question types'), ' (families). Each makes endless questions by changing names, objects, numbers and settings.'),
      h('p', null, h('strong', null, 'Source: '), 'I downloaded the official 2024, 2025 and 2026 Key stage 2 maths Paper 2 and Paper 3 (reasoning) from gov.uk and read all ' + items.length + ' items that I could read. Gov.uk only keeps three years online, so earlier papers were not read. ' + withFam + ' items have a family that practises the same thinking. ' + (items.length - withFam) + ' have none yet, mostly because of how they are answered: ' + fmtNo + ' use ticking, matching, drawing, writing an explanation or putting things in order, which this app cannot take yet.'),
      h('p', null, 'The ' + cov.length + ' Year 6 content codes come from the DfE Key stage 2 maths test framework. The papers also draw heavily on Year 3 to 5 content, not just Year 6.')));
    root.appendChild(h('h3', null, 'Coverage checklist'));
    var rows = cov.map(function (c) {
      var fam = byCode[c[0]] || [];
      return h('tr', { class: c[2] === 'yes' ? '' : 'srp-flag' }, h('td', null, c[0]), h('td', null, c[1]), h('td', null, c[2] === 'yes' ? 'Covered' : (c[2] === 'part' ? 'Partly' : 'Not possible')), h('td', null, fam.map(function (t) { return t.title; }).join('; ') || '-'));
    });
    root.appendChild(h('table', null, h('thead', null, h('tr', null, ['Code', 'What it asks for', 'Status', 'Question types'].map(function (x) { return h('th', null, x); }))), h('tbody', rows)));
    if (SR.notPossible) root.appendChild(h('ul', null, SR.notPossible.map(function (x) { return h('li', null, x); })));
    root.appendChild(h('h3', null, 'What the real papers ask'));
    root.appendChild(h('p', { class: 'srp-help' }, 'One row per item in the 2024, 2025 and 2026 reasoning papers. "Practised by" is the closest question type here, which may be only part of the item. A dash means there is none yet.'));
    root.appendChild(h('table', null, h('thead', null, h('tr', null, ['Paper', 'Q', 'Codes', 'Answered by', 'What it asks', 'Practised by'].map(function (x) { return h('th', null, x); }))),
      h('tbody', items.map(function (i) {
        var t = i.family && templates.filter(function (x) { return x.id === i.family; })[0];
        return h('tr', { class: i.family ? '' : 'srp-flag' }, h('td', null, i.year + ' P' + i.paper), h('td', null, i.q), h('td', null, i.codes), h('td', null, i.format), h('td', null, i.text), h('td', null, t ? t.title : '-'));
      }))));
    root.appendChild(h('h3', null, 'Every question type'));
    var order = templates.slice().sort(function (a, b) { var A = (meta[a.id] || {}).strand || 'zz', B = (meta[b.id] || {}).strand || 'zz'; return A < B ? -1 : A > B ? 1 : (a.tier || 0) - (b.tier || 0); });
    var body = order.map(function (t) {
      var m = meta[t.id] || {}, tr = SR.tricks && SR.tricks[t.id], smp = sample(t);
      var txt = h('td', { class: 'srp-sample' }), a = h('div', { class: 'srp-ans' });
      function show() { var x = sample(t); txt.firstChild.nodeValue = x.text; a.textContent = 'Answer: ' + x.ans; }
      txt.appendChild(document.createTextNode(smp.text)); txt.appendChild(a); a.textContent = 'Answer: ' + smp.ans;
      txt.appendChild(h('button', { class: 'button-link', onclick: show }, 'new sample'));
      return h('tr', null, h('td', null, h('strong', null, t.title), h('br'), h('small', null, t.id + (t.custom ? ' (custom)' : ''))),
        h('td', null, m.strand || (t.custom ? 'Custom' : '-')), h('td', null, (m.codes || []).join(', ') || '-'),
        h('td', null, t.paper === 'spot' ? 'warm-up' : (t.paper === 'arith' ? 'arithmetic ' : '') + 'tier ' + t.tier + (t.minStage ? ', from stage ' + t.minStage : '')),
        txt, h('td', null, tr ? tr.tag : '-'), h('td', null, items.filter(function (i) { return i.family === t.id; }).map(function (i) { return i.year + ' P' + i.paper + ' Q' + i.q; }).join(', ') || 'not matched to an item'));
    });
    root.appendChild(h('table', null, h('thead', null, h('tr', null, ['Type', 'Strand', 'Codes', 'Level', 'Live sample', 'The trick', 'Seen in real papers'].map(function (x) { return h('th', null, x); }))), h('tbody', body)));
  }

  /* ---- settings ---- */
  function field(label, input, help) { return [h('label', null, label), input, help ? h('p', { class: 'srp-help' }, help) : null]; }
  function tSettings() {
    var s = D.settings, f = {};
    function num(k, step, min, max) { return f[k] = h('input', { type: 'number', value: s[k], step: step || 1, min: min, max: max }); }
    function chk(k) { return f[k] = h('input', { type: 'checkbox', checked: s[k] }); }
    var learner = f.learner_id = h('select', null, [h('option', { value: 0 }, 'Not set')].concat(D.people.map(function (p) { return h('option', { value: p.id, selected: +s.learner_id === p.id ? 'selected' : false }, p.name); })));
    var arith = f.arith = h('select', null, [['auto', 'Opens automatically when reasoning is strong'], ['on', 'Always on'], ['off', 'Off']].map(function (o) { return h('option', { value: o[0], selected: s.arith === o[0] ? 'selected' : false }, o[1]); }));
    var form = h('div', { class: 'srp-form' },
      field('Learner account', learner, 'Reminders and the default view use this account. Create a normal WordPress user for him and log in once on his phone.'),
      field('Clean right answers to finish a practice', num('session_len', 1, 3, 30), 'There is no question limit. A clean answer is right first time, unaided, and not marked as a guess. Any kind of question he gets wrong, needs help with, or guesses stays on his list until he gets that same kind right three times cleanly, even across several practices.'),
      field('Wrong answers on one kind before he is stuck', num('stuck_after', 1, 2, 12), 'At this point practice pauses, you get a notification, and only a grown-up can clear it.'),
      field('Grown-up code', f.grownup_pin = h('input', { type: 'password', autocomplete: 'new-password', placeholder: s.has_pin ? 'Set (type to change)' : 'Not set' }), 'Four or more digits. He types nothing here. You use it on his phone to clear a stuck question. Without a code you clear it from this dashboard.'),
      field('Daily goal (right answers)', num('daily_goal', 1, 1, 60), 'The day counts toward his streak and reminders stop once he has banked this many right answers today.'),
      field('Look', f.theme = h('select', null, [['space', 'Space'], ['paper', 'Paper']].map(function (o) { return h('option', { value: o[0], selected: s.theme === o[0] ? 'selected' : false }, o[1]); })), 'Reload his phone page after changing this.'),
      field('Time multiplier', num('time_factor', 0.1, 0.5, 3), '1.0 is the standard allowance. Raise it for more time, lower it for less. Time already shrinks as a skill improves.'),
      field('Strict countdown from stage', num('strict_stage', 1, 1, 6), 'From this stage up the clock is hard and the answer is taken when time runs out. 6 turns it off.'),
      field('Arithmetic paper', arith),
      field('Open every difficulty from the start', chk('unlock_all'), 'Normally harder tiers unlock as easier ones are learnt.'),
      field('Warm-up: spot the facts', chk('spot_warmup'), 'One clean round of picking only the relevant facts before each practice.'),
      field('Warm-up every N practices', num('spot_every', 1, 1, 10)),
      field('Chance of re-checking a skill he is confident on', num('review_rate', 0.05, 0, 0.6), '0.15 means roughly one question in seven is a re-check of something he has already mastered.'),
      field('Keep him signed in for a year', chk('long_login'), 'Takes effect the next time he logs in.'),
      field('Pocket money record', chk('money_on'), 'Keeps a running total he can see. The plugin never pays anything, it only records what you owe him.'),
      field('Pence for each right answer', num('money_per', 1, 0, 100), 'Only for answers right first time without help, and not for rushed multiple choice.'),
      field('Daily cap (pence, 0 for none)', num('money_cap', 1, 0, 2000), 'For scale: 30p a day for 21 weeks of daily practice is at most about \u00a344, and usually far less.'),
      field('Level-up bonus (pence)', num('money_levelup', 1, 0, 2000), 'Added each time he reaches a new level. Not counted in the daily cap.'),
      h('div', { class: 'srp-actions' }, h('button', { class: 'button button-primary', onclick: function () { saveSettings(f, ['learner_id', 'session_len', 'daily_goal', 'time_factor', 'strict_stage', 'arith', 'unlock_all', 'spot_warmup', 'spot_every', 'review_rate', 'long_login', 'money_on', 'money_per', 'money_cap', 'money_levelup', 'theme', 'stuck_after', 'grownup_pin']); } }, 'Save settings')));
    root.appendChild(form);
  }
  function saveSettings(f, keys) {
    var out = {};
    keys.forEach(function (k) { var e = f[k]; out[k] = e.type === 'checkbox' ? e.checked : e.value; });
    api('admin/settings', 'POST', out).then(function (st) { D.settings = st; say('Saved.'); }).catch(function (e) { say(e.message, true); });
  }

  /* ---- reminders ---- */
  function tReminders() {
    var s = D.settings, f = {};
    function txt(k, type) { return f[k] = h('input', { type: type || 'text', value: s[k] }); }
    var on = f.ntfy_on = h('input', { type: 'checkbox', checked: s.ntfy_on });
    var next = D.cron && D.cron.next ? new Date(D.cron.next * 1000).toLocaleString() : 'not scheduled';
    root.appendChild(h('p', { class: 'srp-help' }, 'Reminders use ntfy (ntfy.sh). Install the ntfy app on your phone, subscribe to the topic below, and each night you will get a message from the chosen time. It repeats until the daily goal is done or the cut-off time passes. When practice is finished you get a short "done" message.'));
    root.appendChild(h('div', { class: 'srp-form' },
      field('Send reminders', on),
      field('Topic', txt('ntfy_topic'), 'Pick something long and hard to guess, for example sats-' + Math.random().toString(36).slice(2, 10) + '. Anyone who knows the topic can read the messages.'),
      field('Server', txt('ntfy_server'), 'https://ntfy.sh unless you run your own.'),
      field('Access token (optional)', txt('ntfy_token'), 'Only for a private ntfy server.'),
      field('First reminder at', txt('ntfy_time', 'time'), 'In the site\'s timezone (WordPress Settings, General).'),
      field('Stop reminding at', txt('ntfy_until', 'time')),
      field('Repeat every (minutes)', f.ntfy_repeat = h('input', { type: 'number', value: s.ntfy_repeat, min: 5, max: 240 })),
      field('Link to the practice page', txt('app_url'), 'Tapping the notification opens this page.'),
      h('div', { class: 'srp-actions' },
        h('button', { class: 'button button-primary', onclick: function () { saveSettings(f, ['ntfy_on', 'ntfy_topic', 'ntfy_server', 'ntfy_token', 'ntfy_time', 'ntfy_until', 'ntfy_repeat', 'app_url']); } }, 'Save reminders'),
        h('button', { class: 'button', onclick: function () { api('admin/ntfy-test', 'POST', {}).then(function () { say('Test sent. Check your phone.'); }).catch(function (e) { say('Test failed: ' + e.message, true); }); } }, 'Send a test')),
      h('p', { class: 'srp-help' }, 'Next scheduled check: ' + next + '. WordPress only runs scheduled jobs when the site gets a visit. For reliable timing, add a real cron job that requests /wp-cron.php every five minutes, and set DISABLE_WP_CRON to true.')));
  }

  /* ---- custom questions ---- */
  function tCustom() {
    var list = D.custom || [], f = {};
    root.appendChild(h('p', { class: 'srp-help' }, 'Add your own question families without touching code. Use {name} to put a variable into text and {=a*b} to put in a calculated value. Plural of an object is {thing}, singular is {thing.s}.'));
    root.appendChild(h('table', null, h('thead', null, h('tr', null, ['ID', 'Title', 'Topic', 'Tier', ''].map(function (x) { return h('th', null, x); }))),
      h('tbody', null, list.length ? list.map(function (c, i) { return h('tr', null, h('td', null, c.id), h('td', null, c.title), h('td', null, c.topic), h('td', null, c.tier),
        h('td', null, h('button', { class: 'button-link', onclick: function () { list.splice(i, 1); saveCustom(list); } }, 'delete'))); }) : h('tr', null, h('td', { colspan: 5 }, 'None yet.')))));
    function row(k, label, help, area, ph) { f[k] = area ? h('textarea', { placeholder: ph || '' }) : h('input', { type: 'text', placeholder: ph || '' }); return field(label, f[k], help); }
    var form = h('div', { class: 'srp-form' }, h('h3', null, 'New question family'),
      row('id', 'ID (letters, numbers, underscore)', '', false, 'bake_sale'),
      row('title', 'Title', '', false, 'Bake sale totals'),
      row('topic', 'Topic', 'Groups skills on his home screen.', false, 'Four operations'),
      field('Tier (1 easy, 5 hard)', f.tier = h('input', { type: 'number', value: 2, min: 1, max: 5 })),
      row('text', 'Question text', '', true, '{name} sells {a} {thing} on Saturday and {b} on Sunday. How many altogether?'),
      row('vars', 'Variables (one per line)', 'Kinds: int low high [step], name, thing, container, pick x|y|z', true, 'a = int 12 40\nb = int 12 40\nname = name\nthing = thing'),
      row('answer', 'Answer (a formula)', 'Use variable names and + - * / ( ), Math.round and so on.', false, 'a+b'),
      row('require', 'Rule that must hold (optional)', 'Questions that break the rule are regenerated.', false, 'a > b'),
      row('plan', 'The right method in words', 'Shown as the hint and as the correct plan.', false, 'Add the two days'),
      row('wrongPlans', 'Wrong plans (one per line)', 'Plausible mistakes for the "pick the plan" stage.', true, 'Subtract the two days\nMultiply the two days'),
      row('wrong', 'Common wrong answers (formula per line)', 'Used as the tempting wrong choices at stage 1.', true, 'a-b\na*b'),
      row('steps', 'Steps for stage 4 (question | formula per line)', '', true, 'How many on Saturday? | a'),
      row('working', 'Model working (one line per step)', '', true, '{=a} + {=b} = {=a+b}'),
      row('prefix', 'Answer prefix', '', false, '£'), row('suffix', 'Answer suffix', '', false, ' cm'),
      field('Answer is money', f.money = h('input', { type: 'checkbox' })),
      h('div', { class: 'srp-actions' }, h('button', { class: 'button button-primary', onclick: function () {
        var d = {}; Object.keys(f).forEach(function (k) { d[k] = f[k].type === 'checkbox' ? f[k].checked : f[k].value; });
        d.tier = +d.tier || 2;
        var err = SR.testCustom(d);
        if (!d.id || !d.text || !d.answer) err = 'ID, question text and answer are needed.';
        if (err) return say('That question does not work yet: ' + err, true);
        list.push(d); saveCustom(list);
      } }, 'Test and add')));
    root.appendChild(form);
  }
  function saveCustom(list) { api('admin/custom', 'POST', { custom: list }).then(function () { say('Saved.'); return refresh(D.user); }).catch(function (e) { say(e.message, true); }); }

  function tHelp() {
    root.appendChild(h('div', { class: 'srp-form' },
      h('h3', null, 'Putting it on your site'),
      h('p', null, '1. Create a page and add the shortcode [sats_reasoning].'),
      h('p', null, '2. Create a WordPress user for him (role Subscriber), set it as the learner under Settings, and log in once on his phone.'),
      h('p', null, '3. Under Reminders, paste the page address so the notification opens it.'),
      h('h3', null, 'How scoring works'),
      h('p', null, 'Each skill has a confidence figure. A right answer raises it, but less when it could have been a guess (multiple choice), when a hint was used, or when it was over time. A wrong answer lowers it sharply. Confidence also fades over weeks, so old skills come back for a quick check. A skill moves to the next stage only when confidence is high and he has answered enough of them.'),
      h('h3', null, 'Updating the plugin'),
      h('p', null, 'Replace the plugin files with the new version. All answers and scores live in the database and are kept. If an update changes how scores are worked out, press "Recalculate scores from history" on the Progress tab.')));
  }

  refresh();
})();
