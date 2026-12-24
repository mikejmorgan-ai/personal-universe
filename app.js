// Everything around the sky: saving, panels, the tour, the timeline and the picture studio.
{
  // The project's GitHub page. Leave it empty and the "Source & Contribute" link stays hidden.
  const REPO = 'https://github.com/mikejmorgan-ai/personal-universe';
  // The address that invitations and star links open. Leave it empty and a hosted copy uses its own address, wherever it lives.
  const SITE_URL = '';
  // Where the bug icon goes: a bugloop.ai project key (bl_pk_...) for a hosted copy, or an https link, which also works inside Claude. null or '' hides the icon.
  // Forks: change this, so your visitors' reports reach you and not this project. Claude blocks outside forms, so in there the icon opens the hosted copy's form (#report).
  const FEEDBACK_URL = self === top ? 'bl_pk_f4355ed45fe6ffcfcf443b76ff3f8ab1' : 'https://mikejmorgan-ai.github.io/personal-universe/#report';
  const $ = id => document.getElementById(id), KEY = 'personal-universe-1', DRAFT = KEY + '-draft';
  const h = (tag, p = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) { if (v == null || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'text') e.textContent = v; else if (k === 'style') e.style.cssText = v; else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat().filter(x => x != null && x !== false)); return e; };
  const icon = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', d); s.append(p); return s; };
  const DEF = { name: '', me: '', mood: 'ember', hue: 'life', tone: 'warm', group: 'auto', density: 1, glow: 1, nebula: 1, seed: 7, names: true, folk: true, rings: true, motion: true, noEx: false, seen: false, astro: { state: '', on: false, view: 'soft', sun: '', moon: '', rising: '' }, guide: { name: '', skip: false, voice: false, open: false }, tone0: 528, offered: 0, bridgeNo: 0, marked: false, order: [], flyOrder: true, u: 0 };

  // ---- saving: this browser first, then the viewer's own private store when there is one
  let own = {}, set = { ...DEF }, uid = null, col = null, sdoc = null, where = 'browser', fresher = true; // fresher: this browser had nothing saved when the page opened
  const num = (v, a, b, d) => Number.isFinite(+v) ? clamp(+v, a, b) : d;
  const first = x => typeof x === 'string' ? x.trim().replace(/\s+/g, ' ').slice(0, 24) : ''; // a first name, or a short label
  const cleanAstro = a => { a = a && typeof a === 'object' ? a : {}; const g = x => Object.hasOwn(SIGNS, String(x)) ? x : ''; const state = ['asked', 'yes', 'no'].includes(a.state) ? a.state : ''; return { state, on: state === 'yes', view: a.view === 'full' ? 'full' : 'soft', sun: g(a.sun), moon: g(a.moon), rising: g(a.rising) }; };
  const cleanSet = s => ({ ...DEF, ...s, name: String(s.name || '').slice(0, 60), me: first(s.me), mood: MOODS[s.mood] ? s.mood : 'ember', hue: s.hue === 'mood' || !s.hue && MOODS[s.mood] && s.mood !== 'ember' ? 'mood' : 'life', tone: TONES[s.tone] ? s.tone : 'warm', group: GROUPS[s.group] && (s.group !== 'sign' || s.astro?.state === 'yes') ? s.group : 'auto', astro: cleanAstro(s.astro), guide: { name: String(s.guide?.name || '').trim().slice(0, 24), skip: !!s.guide?.skip, voice: !!s.guide?.voice, open: !!s.guide?.open }, tone0: Sound.TONES[s.tone0] ? +s.tone0 : 528, offered: num(s.offered, 0, 99, 0), bridgeNo: num(s.bridgeNo, 0, 99, 0), marked: !!s.marked, order: (Array.isArray(s.order) ? s.order : []).filter(x => typeof x === 'string' && /^[\w-]{1,40}$/.test(x)).slice(0, 1000), flyOrder: s.flyOrder !== false, folk: s.folk !== false, density: num(s.density, .3, 2, 1), glow: num(s.glow, .3, 1.8, 1), nebula: num(s.nebula, 0, 1.4, 1), seed: num(s.seed, 1, 1e9, 7), u: num(s.u, 0, 1e15, 0) });
  const clean = m => { // whatever comes in from a file, a store or Claude leaves here in a known shape
    if (!m || typeof m !== 'object') return null; if (m.del) return { id: String(m.id), del: 1, u: +m.u || 0 };
    const now = new Date().getFullYear(), y = Math.round(+m.y); if (!(y >= 1880 && y <= now) || !String(m.t || '').trim()) return null;
    const mo = clamp(Math.round(+m.m) || 0, 0, 12), d = mo ? clamp(Math.round(+m.d) || 0, 0, new Date(y, mo, 0).getDate()) : 0;
    return { id: String(m.id || newId()).replace(/[^\w-]/g, '').slice(0, 40) || newId(), t: String(m.t).trim().slice(0, 90), y, m: mo, d, approx: !!m.approx, s: String(m.s || '').slice(0, 4000), feel: FEEL.includes(m.feel) ? m.feel : 'wonder', who: (Array.isArray(m.who) ? m.who : []).map(x => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 6), tags: (Array.isArray(m.tags) ? m.tags : []).map(x => String(x).trim().replace(/^#/, '').slice(0, 24)).filter(Boolean).slice(0, 4), where: String(m.where || '').trim().slice(0, 60), refl: String(m.refl || '').slice(0, 800), photo: /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(m.photo || '') ? m.photo : '', ...(Object.hasOwn(TYPES, String(m.type)) ? { type: m.type } : {}), ...(m.con ? { con: String(m.con).trim().slice(0, 40) } : {}), ...(m.from ? { from: true } : {}), ...(m.sent ? { sent: true } : {}), ...(m.from && first(m.by) ? { by: first(m.by) } : {}), ...(m.sent && Array.isArray(m.to) && m.to.some(first) ? { to: [...new Set(m.to.map(first).filter(Boolean))].slice(0, 6) } : {}), u: +m.u || 0 };
  };
  const newId = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) { fresher = false; set = cleanSet(d.set || {}); uid = d.uid || null; for (const m of d.own || []) { const c = clean(m); if (c) own[c.id] = c; } } } catch {}
  const local = () => { const d = { uid, set, own: Object.values(own) }; try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { try { d.own = d.own.map(m => ({ ...m, photo: '' })); localStorage.setItem(KEY, JSON.stringify(d)); } catch {} return false; } };
  const queue = new Map(); let busy = false;
  async function flush() {
    if (busy || !col) return; busy = true;
    while (queue.size) { const [k, f] = queue.entries().next().value; queue.delete(k); try { await f(); } catch (e) { if (e?.code === 'quota_exceeded') toast('Your private storage is full, so new changes stay in this browser.'); else where = 'browser'; status(); } }
    busy = false;
  }
  const put = m => { own[m.id] = { ...m, u: Date.now() }; const ok = local(); if (col) { queue.set(m.id, () => col.doc(m.id).set(own[m.id])); flush(); } else if (!ok) toast('This browser is out of space, so some photos may not be kept.'); };
  let setTimer; const putSet = () => { set.u = Date.now(); local(); clearTimeout(setTimer); setTimer = setTimeout(() => { if (sdoc) { queue.set('settings', () => sdoc.set({ ...set })); flush(); } }, 900); };
  const memories = () => [...(set.noEx || gift ? [] : EXAMPLES), ...Object.values(own).filter(m => !m.del), ...(gift ? [gift] : [])];
  const find = id => memories().find(m => m.id === id);
  const sorted = () => memories().sort((a, b) => yearOf(a) - yearOf(b));
  // The Memories list: newest first, or the order someone dragged it into. Dates and distances never change.
  function arranged() {
    const time = sorted().reverse(); if (!set.order.length) return time;
    const at = new Map(set.order.map((id, i) => [id, i])), l = time.filter(m => at.has(m.id)).sort((a, b) => at.get(a.id) - at.get(b.id));
    for (const m of time) if (!at.has(m.id)) { const i = l.findIndex(x => yearOf(x) < yearOf(m)); l.splice(i < 0 ? l.length : i, 0, m); } // a star added later slots in by date
    return l;
  }
  const reordered = () => { const t = sorted().reverse(); return arranged().some((m, i) => m.id !== t[i].id); };

  async function connect() {
    try {
      const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); const id = await user?.id?.(); if (!db || !id) return;
      if (uid && uid !== id) { own = {}; set = { ...DEF }; }
      const c = db.collection(`data/users/${id}/lists/memories`), s = db.doc(`data/users/${id}/settings`);
      const [snap, ss] = await Promise.all([c.get(), s.get()]);
      uid = id; let changed = false; const have = {};
      for (const d of snap.docs) { const m = clean({ ...d.data(), id: d.id }); if (!m) continue; have[m.id] = m.u; if (!own[m.id] || own[m.id].u < m.u) { own[m.id] = m; changed = true; } }
      const rs = ss.exists ? cleanSet(ss.data()) : null; if (rs && (rs.u > set.u || fresher)) { const no = set.noEx; set = rs; if (no) set.noEx = true; changed = true; }
      if (gift && (gift.id in own || Object.values(own).some(m => !m.del))) { const g = gift; gift = null; changed = true; if (!(g.id in own)) setTimeout(() => giftPanel(g)); }
      col = c; sdoc = s; where = 'account'; local();
      for (const m of Object.values(own)) if (!(have[m.id] >= m.u)) queue.set(m.id, () => c.doc(m.id).set(own[m.id]));
      if (set.u && !(rs && rs.u >= set.u)) queue.set('settings', () => s.set({ ...set }));
      flush(); if (changed) { refresh(); if (!$('intro').hidden) { if (known() && !gift) leaveIntro(); else welcome(); } } status();
    } catch { status(); }
  }

  // ---- shared bits
  let toastT; function toast(text, label, fn) { const t = $('toast'); t.replaceChildren(h('span', { text }), ...(label ? [h('button', { text: label, onclick: () => { t.hidden = true; fn(); } })] : [])); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, label ? 9000 : 4500); }
  const stateLine = () => (set.name ? set.name + '. ' : '') + $('status').textContent;
  function status() {
    const n = Object.values(own).filter(m => !m.del).length;
    $('uname').textContent = set.name || 'Personal Universe';
    $('status').textContent = !n ? (set.noEx ? 'An empty sky' : gift ? 'A star for you' : 'A demo life') : `${n === 1 ? '1 memory' : n + ' memories'}, saved ${where === 'account' ? 'privately' : 'in this browser'}`;
    document.body.classList.toggle('opening', !$('intro').hidden); if (U.ok) U.stage = !$('intro').hidden;
    const l = $('lStatus'); if (l) l.textContent = stateLine();
  }
  function theme() { const m = MOODS[set.mood], r = document.documentElement.style; for (const [k, v] of Object.entries({ deep: m.deep, panel: m.panel, ink: m.ink, soft: m.soft, accent: m.accent, on: m.on })) r.setProperty('--' + k, v); }
  function labelsUi() { $('bLabels').setAttribute('aria-pressed', String(set.names !== false)); if (U.ok) U.labels = set.names !== false; }
  function refresh() {
    theme(); talkUi(); const list = memories(); if (U.ok) U.load(list, set); ticks(); status(); labelsUi();
    $('empty').hidden = list.length > 0 || !$('intro').hidden || open === 'add'; $('dock').hidden = !$('intro').hidden || !list.length; shift();
  }
  const reflection = m => { if (m.refl) return m.refl; const set3 = REFLECT[set.tone], a = agoOf(m), l = set3[hash(m.id + m.t) % set3.length]; return l.replace('{ago}', a).replace('{Ago}', a[0].toUpperCase() + a.slice(1)) + (set.tone === 'playful' ? '' : ' ' + FEELLINE[m.feel]); };

  // ---- panel
  let open = null, back = null, step = -1; const P = $('panel');
  function panel(name, title, kids, keep) {
    if (!keep) back = document.activeElement; const same = open === name; open = name; const y = P.scrollTop;
    P.replaceChildren(h('div', { class: 'head' }, h('h2', { id: 'pTitle', text: title, tabindex: '-1' }), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => close() }, icon('M6 6l12 12M18 6 6 18'))), ...kids.flat().filter(Boolean));
    P.classList.remove('talk'); P.hidden = false; P.scrollTop = same && keep ? y : 0; document.body.classList.add('sheet'); $('empty').hidden = true; shift(); if (!keep) $('pTitle').focus({ preventScroll: true });
  }
  function close(stay) { dropRow?.(); if (open === 'share') endStudio(); if (open === 'add') hush(); open = null; P.hidden = true; P.replaceChildren(); document.body.classList.remove('sheet'); $('empty').hidden = memories().length > 0 || !$('intro').hidden; shift(); if (!stay && U.ok && U.focused) U.overview(); if (back?.isConnected) back.focus({ preventScroll: true }); }
  function shift() { for (const [id, n] of [['bList', 'list'], ['bRemix', 'remix'], ['bShare', 'share'], ['bAdd', 'add']]) $(id).setAttribute('aria-expanded', String(open === n && !P.hidden)); if (!U.ok) return; const p = P.hidden || document.body.classList.contains('touring') && innerWidth < 641 ? null : P.getBoundingClientRect(); const low = innerWidth <= 640, intro = !$('intro').hidden; U.floor = p && low ? 0 : intro || !$('empty').hidden ? innerHeight * .42 : step >= 0 ? 330 : 165; U.offset(p && !low ? 200 : 0, p && low ? innerHeight * .29 : intro ? innerHeight * (gift ? .3 : .17) : step >= 0 ? innerHeight * .13 : innerHeight * .06); }

  // painted stand-in for a photo, unique to each memory
  function art(m) {
    const c = h('canvas', { width: 660, height: 440 }), g = c.getContext('2d'), r = rng(hash(m.id + m.t)), mo = MOODS[set.mood], tint = TYPES[m.type]?.[0] || mo.feel[FEEL.indexOf(m.feel)];
    g.fillStyle = mo.deep; g.fillRect(0, 0, 660, 440); g.globalCompositeOperation = 'lighter';
    const blob = (x, y, R, col, a) => { const f = g.createRadialGradient(x, y, 0, x, y, R); f.addColorStop(0, col + a); f.addColorStop(.35, col + (a === 'ff' ? '66' : Math.round(parseInt(a, 16) * .32).toString(16).padStart(2, '0'))); f.addColorStop(1, col + '00'); g.fillStyle = f; g.fillRect(0, 0, 660, 440); };
    for (let i = 0; i < 26; i++) { const k = i / 26, x = 660 * k + (r() - .5) * 130, y = 220 + Math.sin(k * 5 + r()) * 90 + (r() - .5) * 120; blob(x, y, 60 + r() * 130, i % 3 ? mo.neb[i % 2] : tint, '2e'); }
    for (let i = 0; i < 130; i++) { g.fillStyle = mo.ink; g.globalAlpha = .15 + r() * .7; const s = .5 + Math.pow(r(), 6) * 2.4; g.beginPath(); g.arc(r() * 660, r() * 440, s, 0, 7); g.fill(); } g.globalAlpha = 1;
    const x = 200 + r() * 260, y = 140 + r() * 130; blob(x, y, 150, tint, '99'); blob(x, y, 34, '#ffffff', 'ff'); for (const [a, b] of [[1, 0], [0, 1]]) { const f = g.createLinearGradient(x - a * 130, y - b * 130, x + a * 130, y + b * 130); f.addColorStop(0, tint + '00'); f.addColorStop(.5, '#ffffffcc'); f.addColorStop(1, tint + '00'); g.fillStyle = f; g.fillRect(x - (a ? 130 : .8), y - (b ? 130 : .8), a ? 260 : 1.6, b ? 260 : 1.6); }
    return h('img', { src: c.toDataURL('image/jpeg', .9), alt: '' }); // a plain image: a second live canvas over the sky can blank it on some phones
  }
  const dot = f => h('span', { class: 'dot', style: 'background:' + MOODS[set.mood].feel[FEEL.indexOf(f)] }), dotOf = m => U.ok ? h('span', { class: 'dot', style: 'background:' + U.colorOf(m) }) : dot(m.feel);
  const cap = x => x[0].toUpperCase() + x.slice(1);
  function signChip(m) { const a = set.astro, s = a.on && signOf(m); if (!s) return null; const mine = ['sun', 'moon', 'rising'].find(k => a[k] === s); return h('span', { class: 'chip', style: `border-color:${SIGNS[s][2]}88` }, h('span', { 'aria-hidden': 'true', text: SIGNS[s][1] + '\uFE0E', style: 'color:' + SIGNS[s][2] }), `${s} season` + (mine ? `, like your ${cap(mine)}` : '')); }

  let sample = window.claude?.use ? undefined : null, ctl = null, fresh = null; // sample: undefined while loading, null when this view has no Claude
  function card(id, keep) {
    const m = find(id); if (!m) return; ctl?.abort(); if (U.ok && !(U.focused?.id === id)) U.focus(id);
    const list = sorted(), i = list.findIndex(x => x.id === id), g = U.ok ? U.groupOf(id) : null;
    const refl = h('p', { class: 'refl', text: reflection(m) });
    const ask = sample && h('button', { class: 'link', text: 'Ask Claude for a new reflection', onclick: async e => {
      const b = e.target; b.disabled = true; refl.textContent = 'Listening…'; const c = ctl = new AbortController();
      try {
        const { text } = await sample(`Write a reflection on this personal memory for the person who lived it. Two sentences, at most 45 words. Tone: ${TONES[set.tone]}. Speak to them as "you". Use one concrete detail from the story. Do not invent facts, do not explain the metaphor, no title, no quotation marks, plain text.\n\n${JSON.stringify({ title: m.t, when: dateOf(m), ago: agoOf(m), feeling: m.feel, people: m.who, place: m.where, story: m.s })}`, { signal: c.signal, cache: false, onText: ({ text }) => refl.textContent = text });
        refl.textContent = text.trim(); if (own[m.id]) { put({ ...own[m.id], refl: text.trim() }); }
      } catch (err) { refl.textContent = reflection(m); if (err?.code === 'not_granted') { sample = null; b.remove(); } else if (err?.code !== 'cancelled') toast('Claude could not answer just now. Try again in a moment.'); }
      b.disabled = false;
    } });
    panel('card', m.t, [
      h('p', { class: 'soft', text: `${dateOf(m)}, ${agoOf(m)} ago${m.where ? '. ' + m.where : ''}` }),
      offer?.id === id && (offer.kind === 'bridge' ? bridgeOffer(m, offer.to) : shareOffer()), !m.ex && !m.from && markHint(id),
      h('button', { class: 'photo', 'aria-label': m.photo ? 'Change the photo' : 'Add a photo', onclick: () => photo(m.id) }, m.photo ? h('img', { src: m.photo, alt: 'Photo for ' + m.t }) : art(m), h('span', { text: m.photo ? 'Change photo' : 'Add a photo' })),
      m.s && h('p', { class: 'story', text: m.s }), refl, ask,
      (m.from || m.sent) && joined(m),
      h('div', { class: 'chips' }, TYPES[m.type] && h('span', { class: 'chip' }, dotOf(m), `${m.type}-type, ${TYPES[m.type][2]}`), h('span', { class: 'chip' }, dot(m.feel), cap(m.feel)), m.who.map(w => U.ok && U.folk.some(p => p.key === low(w)) ? h('button', { class: 'chip', 'aria-label': `See ${w}’s star`, text: w, onclick: () => person(low(w)) }) : h('span', { class: 'chip', text: w })), (m.tags || []).map(w => h('span', { class: 'chip tag', text: w })), signChip(m)),
      fresh === id && h('button', { class: 'btn main', text: `Tell ${G()} another`, onclick: () => add() }),
      h('div', { class: 'row' }, h('button', { class: 'btn', text: 'Earlier', disabled: i <= 0, onclick: () => card(list[i - 1].id) }), h('button', { class: 'btn', text: 'Later', disabled: i >= list.length - 1, onclick: () => card(list[i + 1].id) })),
      h('div', { class: 'foot' }, g && g.ids.length > 1 && h('button', { class: 'link', text: 'See its constellation', onclick: () => group(g.i) }), !m.ex && !m.from && h('button', { class: 'link', text: 'Send this star', onclick: () => sendStar(m) }), h('button', { class: 'link', text: 'Edit', onclick: () => form(m) }), h('button', { class: 'link', text: 'Remove', onclick: () => remove(m) })),
    ], keep);
  }
  // who a shared star connects to; the name stays here and only labels their galaxy
  function joined(m) {
    const names = m.from ? [m.by].filter(Boolean) : m.to || [], all = names.map(n => n + '’s'), who = all.length > 1 ? all.slice(0, -1).join(', ') + ' and ' + all.at(-1) : all[0] || 'someone else’s', box = h('div', { class: 'joined' });
    const ask = () => { const f = h('input', { type: 'text', id: 'jName', maxlength: 24, placeholder: 'Riley', autocomplete: 'off', 'aria-label': 'Their first name' }); f.value = names.at(-1) || ''; box.replaceChildren(h('form', { onsubmit: e => { e.preventDefault(); const n = first(f.value), rest = names.slice(0, -1); put(m.from ? { ...own[m.id], by: n } : { ...own[m.id], to: [...new Set([...rest, n].filter(Boolean))] }); refresh(); card(m.id, true); } }, f, h('button', { class: 'btn', type: 'submit', text: 'Save' }))); f.focus(); };
    box.append(h('p', { class: 'soft', text: m.from ? `This star was sent to you. It joins your universe to ${who}.` : `You made a link for this star. It joins your universe to ${who}.` }), h('button', { class: 'link', id: 'jEdit', text: names.length ? 'Change the name' : 'Name their universe', onclick: ask })); return box;
  }
  function group(i) {
    const g = U.groups[i]; if (!g) return; U.focusGroup(i); const ms = g.ids.map(find).filter(Boolean), a = ms[0], z = ms[ms.length - 1];
    panel('group', g.name, [
      h('p', { class: 'soft', text: a.y === z.y ? `${ms.length} memories from ${a.y}` : `${ms.length} memories across ${plural(z.y - a.y, 'year')}, ${a.y} to ${z.y}` }),
      h('p', { class: 'refl', text: `It begins with “${a.t}” and, for now, ends with “${z.t}.”` }),
      rows(ms), h('div', { class: 'row' }, h('button', { class: 'btn main', text: 'Keep this constellation', onclick: () => studio(i) })),
    ]);
  }
  // someone who shares these memories
  const together = p => { const ys = p.ids.map(find).filter(Boolean).map(m => m.y), a = Math.min(...ys), b = Math.max(...ys); return `${ys.length === 1 ? 'One memory' : ys.length + ' memories'} together, ${a === b ? 'from ' + a : `${a} to ${b}`}`; };
  function person(key) {
    const p = U.folk.find(p => p.key === key); if (!p) return; U.focusPerson(key); const ms = p.ids.map(find).filter(Boolean).sort((a, b) => yearOf(a) - yearOf(b));
    panel('person', p.name, [h('p', { class: 'soft', text: together(p) }), h('p', { class: 'refl', text: ms.length > 1 ? `It begins with “${ms[0].t}” and, for now, ends with “${ms.at(-1).t}.”` : `One moment you share, so far.` }), rows(ms),
      h('p', { class: 'fine', text: 'Each person you name in a memory gets a star, joined by a thread to every moment you share.' }),
      ms.some(m => !m.ex) && h('div', { class: 'row' }, h('button', { class: 'btn main', id: 'pAdd', text: `Add a memory with ${p.name}`, onclick: () => { if (sample === null) { form(); const f = $('fWho'); if (!f.value) { f.value = p.name; f.dispatchEvent(new Event('input')); } } else { if (!chat.box) { chat.box = `With ${p.name}: `; saveChat(); } add(); } } }))]);
  }
  const rows = ms => h('div', { class: 'list' }, ms.map(m => h('button', { onclick: () => card(m.id) }, dotOf(m), h('b', { text: m.t }), h('small', { text: m.y }))));
  function remove(m) {
    if (m.ex) { set.noEx = true; putSet(); const to = {}; for (const x of EXAMPLES) if (x.id !== m.id) { const c = { ...clean(x), id: newId() }; to[x.id] = c.id; put(c); } moveOrder(to); close(); refresh(); return toast('Star removed. The other examples are now yours to edit.'); }
    const old = own[m.id]; put({ id: m.id, del: 1 }); close(); refresh(); toast('Memory removed', 'Undo', () => { put(old); refresh(); card(old.id); });
  }
  function clearEx() { set.noEx = true; putSet(); if (open !== 'add') close(); refresh(); toast('Example stars cleared', 'Undo', () => { set.noEx = false; putSet(); refresh(); }); }

  function listPanel() {
    let q = ''; const out = h('div'), mine = h('div', { class: 'mine-order' }), said = h('p', { class: 'sr', role: 'status' });
    const keep = (ids, id, focus) => {
      set.order = ids; if (!reordered()) set.order = []; putSet(); draw();
      const i = ids.indexOf(id); said.textContent = `${find(id).t}, now ${i + 1} of ${ids.length}`; if (focus) out.querySelector(`[data-id="${id}"] .grip`)?.focus();
    };
    const draw = () => {
      const all = arranged(), ms = all.filter(m => !q || low([m.t, m.s, m.who.join(' '), m.where, m.y, m.feel, (m.tags || []).join(' ')].join(' ')).includes(low(q)));
      const list = ms.length ? rows(ms) : h('p', { class: 'soft', text: q ? 'No memory matches that search.' : 'No memories yet.' });
      if (!q && ms.length > 1) {
        const ids = ms.map(m => m.id), move = (from, to, focus) => { if (to < 0 || to >= ids.length || to === from) return; const l = [...ids], [x] = l.splice(from, 1); l.splice(to, 0, x); keep(l, x, focus); };
        list.classList.add('sort'); list.replaceChildren(...[...list.children].map((b, i) => {
          const grip = h('button', { class: 'grip', title: 'Drag to reorder', 'aria-label': `Move ${ms[i].t}. Use the up and down arrow keys, or drag.`, onkeydown: e => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); move(i, i + d, true); } } }, icon('M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01'));
          const item = h('div', { class: 'item', 'data-id': ms[i].id, onpointerdown: e => { if (e.button || !e.isPrimary) return; const held = e.target.closest('.grip'); if (held || e.pointerType === 'mouse') drag(e, item, held ? 2 : 6, to => move(i, to)); } }, b, grip); return item;
        }));
      }
      out.replaceChildren(list);
      mine.replaceChildren(...(reordered() ? [h('button', { class: 'link', text: 'Reset to timeline order', onclick: () => { set.order = []; putSet(); draw(); said.textContent = 'Back in timeline order'; $('pTitle').focus({ preventScroll: true }); } }), h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'lFly', checked: set.flyOrder, onchange: e => { set.flyOrder = e.target.checked; putSet(); } }), 'Flyby follows this order')] : [])); mine.hidden = !mine.childNodes.length;
    };
    panel('list', 'Memories', [
      h('div', { class: 'state' }, h('p', { class: 'soft', id: 'lStatus', text: stateLine() }), !set.noEx && h('button', { class: 'link', id: 'bClear', text: 'Clear the example stars', onclick: clearEx })), markHint('list'),
      memories().length > 5 && h('input', { type: 'search', id: 'find', placeholder: 'Search a name, place or year', 'aria-label': 'Search memories', oninput: e => { q = e.target.value; draw(); } }), mine, out, said,
      h('div', { class: 'row' }, h('button', { class: 'btn main', text: 'Add memory', onclick: () => add() })),
      h('div', { class: 'foot' }, set.noEx && h('button', { class: 'link', text: 'Show the example stars', onclick: () => { set.noEx = false; putSet(); refresh(); listPanel(); } }), h('button', { class: 'link', text: 'Take the tour again', onclick: () => { close(); tour(0); } }), h('button', { class: 'link', text: 'Open a star link', onclick: pasteStar }), markLink(), bugIcon()),
    ]); draw();
  }
  // One row follows the pointer and the others make room. Nothing is saved until it is let go.
  let dropRow = null;
  function drag(e, item, slack, done) {
    dropRow?.(); const id = e.pointerId, all = [...item.parentElement.children], from = all.indexOf(item), box = all.map(x => [x.offsetTop, x.offsetHeight]), y0 = e.clientY + P.scrollTop, step = box[from][1] + 2;
    let y = e.clientY, to = from, on = false, raf = 0;
    const place = () => {
      const last = box[box.length - 1], dy = clamp(y + P.scrollTop - y0, box[0][0] - box[from][0], last[0] + last[1] - box[from][0] - box[from][1]), top = box[from][0] + dy, end = top + box[from][1];
      to = from; for (let i = from + 1; i < all.length && end > box[i][0] + box[i][1] / 2; i++) to = i; for (let i = from - 1; i >= 0 && top < box[i][0] + box[i][1] / 2; i--) to = i;
      all.forEach((x, i) => { x.style.transform = `translateY(${x === item ? dy : i > from && i <= to ? -step : i < from && i >= to ? step : 0}px)`; });
    };
    const tick = () => { const r = P.getBoundingClientRect(), v = y < r.top + 56 ? -7 : y > r.bottom - 56 ? 7 : 0; if (v) { P.scrollTop += v; place(); } raf = requestAnimationFrame(tick); };
    const moved = ev => { if (ev.pointerId !== id) return; y = ev.clientY; if (!on) { if (Math.abs(y + P.scrollTop - y0) < slack) return; on = true; try { item.setPointerCapture(id); } catch {} item.classList.add('held'); item.parentElement.classList.add('moving'); raf = requestAnimationFrame(tick); } place(); };
    const stop = ok => { dropRow = null; cancelAnimationFrame(raf); removeEventListener('pointermove', moved); removeEventListener('pointerup', up); removeEventListener('pointercancel', off); if (!on) return; const no = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', no, { capture: true, once: true }); setTimeout(() => removeEventListener('click', no, { capture: true })); item.classList.remove('held'); item.parentElement?.classList.remove('moving'); all.forEach(x => x.style.transform = ''); if (ok) done(to); };
    const up = ev => ev.pointerId === id && stop(true), off = ev => ev.pointerId === id && stop(false); dropRow = () => stop(false);
    addEventListener('pointermove', moved); addEventListener('pointerup', up); addEventListener('pointercancel', off);
  }

  // ---- photos: shrunk here, kept with the memory
  let photoFor = null; function photo(id) { photoFor = id; $('file').value = ''; $('file').click(); }
  $('file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const url = URL.createObjectURL(f), im = new Image(); im.src = url; await im.decode(); let size = 900, data;
      do { const k = Math.min(1, size / Math.max(im.width, im.height)), c = h('canvas', { width: Math.round(im.width * k), height: Math.round(im.height * k) }); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); data = c.toDataURL('image/jpeg', .78); size *= .8; } while (data.length > 170000 && size > 200);
      URL.revokeObjectURL(url);
      if (photoFor === 'chat') { chat.photo = data; saveChat(); drawChat?.(); return; }
      if (photoFor === 'draft') { draft.photo = data; saveDraft(); $('fPhoto')?.replaceChildren(h('img', { src: data, alt: 'Chosen photo' }), h('span', { text: 'Change photo' })); return; }
      const m = find(photoFor), n = adopt(m); put({ ...n, photo: data }); refresh(); card(n.id);
    } catch { toast('That picture could not be opened. Try a JPEG or PNG.'); }
  };
  // Editing an example turns the whole example set into the person's own stars.
  function adopt(m) { if (!m.ex) return own[m.id]; let mine; const to = {}; for (const x of EXAMPLES) { const c = { ...clean(x), id: newId() }; to[x.id] = c.id; put(c); if (x.id === m.id) mine = c; } set.noEx = true; moveOrder(to); return mine; }
  function moveOrder(to) { set.order = set.order.map(id => to[id] || id); putSet(); }

  // ---- add and edit
  let draft = null, qi = Math.floor(Math.random() * QUESTIONS.length);
  const blank = () => ({ t: '', y: '', m: 0, d: '', approx: false, s: '', feel: 'joy', who: '', where: '', photo: '' });
  const saveDraft = () => { if (!draft.id) try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)); } catch {} };
  const fill = m => ({ ...m, who: m.who.join(', '), d: m.d || '', s0: m.s });
  // the day someone was born, offered as a first star and never asked for again once it is there
  const unborn = () => !real().some(m => m.tags.includes('Origins') || /\bi was born\b/i.test(m.t));
  const bornLink = () => unborn() && h('button', { class: 'chip', type: 'button', id: 'cBorn', text: 'Start with the day you were born', onclick: birth });
  function birth() {
    hush(); const now = new Date(), err = h('p', { class: 'err', role: 'alert', hidden: true }), txt = (id, label, max) => h('input', { type: 'text', inputmode: 'numeric', id, maxlength: max, placeholder: label, 'aria-label': label, autocomplete: 'off' });
    const y = txt('bYear', 'Year', 4), d = txt('bDay', 'Day', 2), mo = h('select', { id: 'bMonth', 'aria-label': 'Month' }, h('option', { value: '0', text: 'Any month' }), MONTHS.map((n, i) => h('option', { value: String(i + 1), text: n }))), place = h('input', { type: 'text', id: 'bWhere', placeholder: 'A city or a town', autocomplete: 'off' });
    const save = e => {
      e.preventDefault(); const yr = +y.value.trim(), mm = +mo.value, dd = +d.value.trim() || 0, fail = (t, el) => { err.textContent = t; err.hidden = false; el.focus(); };
      if (!(Number.isInteger(yr) && yr >= 1880 && yr <= now.getFullYear())) return fail(`Enter a year from 1880 to ${now.getFullYear()}.`, y);
      if (dd && !mm) return fail('Choose the month too, or leave the day empty.', mo);
      if (dd && new Date(yr, mm - 1, dd).getDate() !== dd) return fail('That month does not have that day.', d);
      if (mm && new Date(yr, mm - 1, dd || 1) > now) return fail('That date is still ahead of you.', mo);
      const c = clean({ ...blank(), id: newId(), t: 'I was born', y: yr, m: mm, d: dd, feel: 'wonder', who: [], tags: ['Origins'], where: place.value.trim() });
      if ($('fClear')?.checked) { set.noEx = true; putSet(); }
      put(c); if (U.ok) U.time = null; refresh(); fresh = c.id; card(c.id); toast('Your first light. Every other star sits closer to now.');
    };
    panel('add', 'The day you were born', [h('p', { class: 'soft', text: 'It becomes the oldest star in your sky, and your life grows inward from it. A year is enough.' }),
      h('form', { style: 'display:grid;gap:16px', onsubmit: save, novalidate: true }, h('fieldset', {}, h('legend', { text: 'When were you born?' }), h('div', { class: 'three' }, y, mo, d)), h('label', {}, 'Where, if you like', place),
        !set.noEx && h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'fClear', checked: true }), 'Clear the example stars'), err, h('button', { class: 'btn main', type: 'submit', text: 'Place my first star' })),
      h('button', { class: 'link', type: 'button', text: 'Skip this', onclick: () => add() }), h('p', { class: 'fine', text: keptWhere() })]); if (matchMedia('(pointer:fine)').matches) y.focus({ preventScroll: true });
  }
  function form(m, star, stay) { // m edits a star already in the sky; star is a suggestion from the conversation
    hush(); $('intro').hidden || leaveIntro(true); if (U.ok && !m && U.focused && !stay) U.overview();
    if (m) draft = fill(m); else if (star) { draft = { ...fill(star), id: '', star: star.id, photo: star.photo || '' }; saveDraft(); } else { try { draft = { ...blank(), ...JSON.parse(sessionStorage.getItem(DRAFT)) }; } catch { draft = blank(); } }
    const bind = (k, get = e => e.target.value) => ({ value: String(draft[k]), oninput: e => { draft[k] = get(e); saveDraft(); } });
    const field = (label, el) => h('label', {}, label, el);
    const q = h('b'), title = h('input', { type: 'text', id: 'fTitle', maxlength: 90, ...bind('t') }); title.value = draft.t;
    const nextQ = () => { q.textContent = QUESTIONS[qi][0]; title.placeholder = QUESTIONS[qi][1]; }; nextQ();
    const err = h('p', { class: 'err', role: 'alert', hidden: true });
    const day = h('input', { type: 'text', inputmode: 'numeric', id: 'fDay', maxlength: 2, placeholder: 'Day', 'aria-label': 'Day', disabled: !+draft.m, ...bind('d') }); day.value = draft.d;
    const mon = h('select', { id: 'fMonth', 'aria-label': 'Month', onchange: e => { draft.m = +e.target.value; day.disabled = !draft.m; saveDraft(); } }, h('option', { value: '0', text: 'Any month' }), MONTHS.map((n, i) => h('option', { value: String(i + 1), text: n }))); mon.value = String(draft.m);
    const year = h('input', { type: 'text', inputmode: 'numeric', id: 'fYear', maxlength: 4, placeholder: 'Year', 'aria-label': 'Year', ...bind('y') }); year.value = draft.y;
    const story = h('textarea', { id: 'fStory', maxlength: 4000, placeholder: 'A few sentences. What did the light look like? Who spoke first?', oninput: e => { draft.s = e.target.value; saveDraft(); } }); story.value = draft.s;
    const who = h('input', { type: 'text', id: 'fWho', placeholder: 'Nora, Grandpa Joe', ...bind('who') }), place = h('input', { type: 'text', id: 'fWhere', placeholder: 'A city, a room, a road', ...bind('where') }); who.value = draft.who; place.value = draft.where;
    const clear = !m && !set.noEx && h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'fClear', checked: true }), 'Clear the example stars');
    const save = e => {
      e.preventDefault(); const y = parseInt(draft.y, 10), now = new Date(), fail = (t, el) => { err.textContent = t; err.hidden = false; el.focus(); };
      if (!draft.t.trim()) return fail('Give this memory a short title.', title);
      if (!(y >= 1880 && y <= now.getFullYear())) return fail(`Enter a year from 1880 to ${now.getFullYear()}. A guess is fine.`, year);
      if (draft.m && new Date(y, draft.m - 1, +draft.d || 1) > now) return fail('That date is still ahead of you. Choose one that has happened.', mon);
      let id = draft.id; if (m?.ex) id = adopt(m).id;
      const c = clean({ ...draft, id, y, d: +draft.d || 0, who: draft.who.split(/[,;]/), refl: draft.s === draft.s0 ? draft.refl : '' });
      const sendTo = draft.star && chat.send[draft.star] || '';
      if (draft.star) { chat.stars = chat.stars.filter(x => x.id !== draft.star); if (!chat.stars.length) chat.photo = ''; chat.msgs.push({ me: false, text: `“${c.t}” is in your sky now. What else comes to mind?` }); saveChat(); }
      if (clear && $('fClear').checked) { set.noEx = true; putSet(); }
      put(c); try { sessionStorage.removeItem(DRAFT); } catch {} draft = null; if (U.ok) U.time = null; refresh(); if (!m) { fresh = c.id; nextOffer(c, sendTo || guess2(c)); } card(c.id); if (!m) { toast('A new star. Welcome to the sky.'); }
    };
    panel('add', m ? 'Edit memory' : star ? 'Adjust this star' : 'Enter a memory', [
      !m && sample === null && h('p', { class: 'soft', text: 'Claude is not available in this view, so add this one by hand. ' + keptWhere() }),
      !m && sample !== null && h('button', { class: 'link', type: 'button', text: `Talk to ${G()} instead`, onclick: () => add() }),
      !m && !star && bornLink(),
      !m && !star && h('div', { class: 'ask' }, q, h('button', { class: 'link', type: 'button', text: 'Ask me something else', onclick: () => { qi = (qi + 1) % QUESTIONS.length; nextQ(); } })),
      h('form', { style: 'display:grid;gap:16px', onsubmit: save, novalidate: true },
        field('Title', title), h('fieldset', {}, h('legend', { text: 'When did it happen?' }), h('div', { class: 'three' }, year, mon, day), h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'fApprox', checked: !!draft.approx, onchange: e => { draft.approx = e.target.checked; saveDraft(); } }), 'I’m not sure of the date')),
        field('What happened', story),
        h('fieldset', {}, h('legend', { text: 'How it feels now' }), h('p', { class: 'fine', text: 'This sets the star’s color and how high it sits. Joy rises, peace rests on the horizon, grief lies deeper.' }), h('div', { class: 'chips' }, FEEL.map(f => h('label', { class: 'chip' }, h('input', { type: 'radio', name: 'feel', value: f, checked: draft.feel === f, onchange: () => { draft.feel = f; saveDraft(); } }), dot(f), f[0].toUpperCase() + f.slice(1))))),
        field('People in it', who), field('Where', place),
        h('button', { type: 'button', class: 'photo', id: 'fPhoto', style: 'aspect-ratio:auto;height:' + (draft.photo ? '150px' : '54px'), onclick: () => { $('fPhoto').style.height = '150px'; photo('draft'); } }, draft.photo && h('img', { src: draft.photo, alt: 'Chosen photo' }), h('span', { text: draft.photo ? 'Change photo' : 'Add a photo' })),
        clear, err, h('button', { class: 'btn main', type: 'submit', text: m ? 'Save changes' : 'Place this star' })),
    ]);
  }

  // ---- the guide: a name, a voice, and a light hand
  // Where invitations and star links point. Inside Claude the page sits in a frame whose own address opens for nobody, so there it is the artifact.
  const HOSTED = self === top && /^https?:$/.test(location.protocol), LINK = SITE_URL || (HOSTED ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://claude.ai/artifact/V4sE3iGU57DLf1CDAEGBPg');
  const G = () => set.guide.name || 'Claude', known = () => set.seen;
  let tts = null, talking = false, naming = false, hail = '';
  const canSpeak = () => !!tts; // Claude's own voice or none: the voices built into browsers sound like machines
  function talkingNow(on) { talking = on; $('bQuiet').hidden = !on; Sound.duck(on); }
  function speak(text) { // only after the person has asked to hear their guide. No voice is named, so it is the one they chose in Claude
    if (tts && set.guide.voice && !live) tts.speak(text).catch(e => { if (e?.code === 'not_granted' || e?.code === 'unavailable') { tts = false; set.guide = { ...set.guide, voice: false }; putSet(); voiceUi(); } }); // a live chat speaks for itself, in aloud()
  }
  let spoken = null; // runs once when a live line ends, however it ends
  function quiet() { const f = spoken; spoken = null; tts && tts.stop().catch(() => {}); talkingNow(false); f?.(); }
  function voiceUi() { if ($('meet')) meet(then, true); if (!$('tones').hidden) tones(); }
  function setVoice(on, line) { set.guide = { ...set.guide, voice: on }; putSet(); if (on) speak(line); else quiet(); }
  $('bQuiet').onclick = quiet;

  const HI = ['Hi... welcome to your Personal Universe.', 'I’m your personal guide. What would you like to call me?'], READY = 'whenever you’re ready, we can begin mapping the moments that have shaped your life.';
  const readyLine = () => set.guide.name ? `I’m ${set.guide.name}. W${READY.slice(1)}` : 'W' + READY.slice(1);
  // The first screen: the galaxy, one line, and two ways in. Everything else waits until someone goes further.
  function welcome() {
    const enter = (id, text, main, fn) => h('button', { class: 'btn' + (main ? ' main' : ''), id, text, onclick: fn });
    $('intro').replaceChildren(...(gift ? [
      h('h1', { text: 'Someone sent you a star' }),
      h('div', { class: 'gift' }, h('p', { class: 'refl', text: `“${gift.t}”` }), h('p', { class: 'soft', text: dateOf(gift) }), gift.s && h('p', { text: gift.s }), sender(gift)),
      h('div', { class: 'row' }, enter('iKeep', 'Place it in my sky', true, () => leaveIntro()), enter('iTell', 'Add a memory of my own', false, () => add())),
      h('small', { text: 'It starts a universe of your own, private to you.' }),
    ] : [
      h('h1', { text: 'Your life, as a living galaxy' }),
      h('p', { text: 'Every memory becomes a star, joined to the people you shared it with.' }),
      h('div', { class: 'row' }, memories().length > 0 && enter('iWatch', 'Watch the flyby', true, watch), enter('iTell', 'Add your first memory', !memories().length, () => add())),
      h('small', {}, !set.noEx && 'You’re looking at a demo life. Your own memories stay private. ', h('button', { class: 'link', id: 'iFree', text: 'Look around first', onclick: () => leaveIntro() })),
    ]));
  }
  // A newcomer's first flyby clears the controls away, then asks for a memory of their own.
  function watch() { flyby(7); if (!U.flight) return; document.body.classList.add('cinema'); toast('Press anywhere to stop'); }
  function curtain() {
    if (!document.body.classList.contains('cinema')) return; document.body.classList.remove('cinema');
    if (!real().length) setTimeout(() => !open && step < 0 && toast('That was a demo life. Yours starts with one memory.', 'Add a memory', () => add()), 700);
  }
  // Naming the guide waits for the first time someone goes to talk with it.
  let then = null; const unmet = () => !set.guide.name && !set.guide.skip && !chat.msgs.length;
  function meet(fn, keep) {
    then = fn; const on = (g, says) => { set.guide = { ...set.guide, ...g }; naming = false; putSet(); talkUi(); hail = says ? readyLine() + ' ' : ''; const f = then; then = null; f(); if (says) speak(readyLine()); };
    const pick = n => { n = String(n).trim().replace(/\s+/g, ' ').slice(0, 24); n ? on({ name: n, skip: false }, true) : $('iName')?.focus(); }, again = x => { naming = x; meet(then, true); };
    const box = naming && h('input', { type: 'text', id: 'iName', maxlength: 24, placeholder: 'A name you like', 'aria-label': 'Your guide’s name', autocomplete: 'off' });
    panel('add', 'Meet your guide', [h('p', { class: 'refl', id: 'meet', text: HI[0] }), h('p', { text: HI[1] }),
      naming ? h('form', { class: 'row', onsubmit: e => { e.preventDefault(); pick(box.value); } }, box, h('button', { class: 'btn main', type: 'submit', text: 'That’s your name' }), h('button', { class: 'btn', type: 'button', text: 'Back', onclick: () => again(false) }))
        : h('div', { class: 'row' }, ['Nova', 'Lumen', 'Echo'].map(n => h('button', { class: 'btn main', text: n, onclick: () => pick(n) })), h('button', { class: 'btn', id: 'iOwn', text: 'I’ll choose a name', onclick: () => { again(true); $('iName').focus(); } })),
      h('div', { class: 'foot' }, canSpeak() && h('button', { class: 'link', id: 'iHear', text: set.guide.voice ? 'Say it again' : 'Hear your guide', onclick: () => setVoice(true, HI.join(' ')) }), h('button', { class: 'link', id: 'iSkip', text: 'Skip for now', onclick: () => on({ skip: true }) })),
      h('p', { class: 'fine', text: 'Your guide is Claude, an AI. You can rename it any time under Remix.' })], keep);
  }

  // ---- ambient sound
  function tones() {
    const row = (v, a, b) => h('label', { class: 'chip' }, h('input', { type: 'radio', name: 'tone', value: String(v), checked: Sound.hz === v, onchange: () => { if (!Sound.set(v)) toast('This browser cannot play the ambient sound.'); if (v) { set.tone0 = v; putSet(); } toneUi(); } }), h('b', { text: a }), h('span', { text: b }));
    $('tones').replaceChildren(h('fieldset', {}, h('legend', { text: 'Ambient sound' }), row(528, '528 Hz', 'Warm, uplifting'), row(432, '432 Hz', 'Grounded, spacious'), row(639, '639 Hz', 'Connection, people'), row(0, 'Off', '')),
      ...(canSpeak() ? [h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'cVoice', checked: set.guide.voice, onchange: e => setVoice(e.target.checked, `I’m ${G()}. I’ll read to you from here.`) }), `Hear ${G()} speak`)] : []),
      ...(canSpeak() && ear ? [h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'cOpen', checked: set.guide.open, onchange: e => { set.guide = { ...set.guide, open: e.target.checked }; putSet(); drawChat?.(); } }), 'Hands-free chat, with written replies')] : []));
  }
  function toneUi() { $('bSound').dataset.tip = Sound.hz ? `Sound, ${Sound.hz} Hz` : 'Sound'; $('bSound').classList.toggle('on', !!Sound.hz); $('bSound').setAttribute('aria-label', Sound.hz ? `Ambient sound, ${Sound.hz} hertz` : 'Ambient sound, off'); if (U.ok) U.pulse = !!Sound.hz; }
  $('bLabels').onclick = () => { set.names = !set.names; putSet(); labelsUi(); if (open === 'remix') remix(true); };
  const shutTones = () => { $('tones').hidden = true; $('bSound').setAttribute('aria-expanded', 'false'); };
  $('bSound').onclick = () => { if (!$('tones').hidden) return shutTones(); tones(); $('tones').hidden = false; $('bSound').setAttribute('aria-expanded', 'true'); ($('tones').querySelector(`[value="${Sound.hz || set.tone0}"]`) || $('tones').querySelector('input')).focus({ preventScroll: true }); };
  addEventListener('pointerdown', e => { if (!$('tones').hidden && !e.target.closest('#tones,#bSound')) shutTones(); });

  // ---- offers: one at a time, easy to wave away, never in the way of anything
  const BIG = /\b(born|birth|gave birth|baby|pregnan\w*|adopt(ed|ion)|marr(y|ied|iage)|wedding|engaged|propos(ed|al)|honeymoon|kiss(ed)?|first date|fell in love|anniversary|vacation|holiday|road trip|trip|graduat\w*|reunion|met)\b/i;
  const real = () => Object.values(own).filter(m => !m.del && !m.from && !EXAMPLES.some(x => x.t === m.t && Math.abs(x.y - m.y) < 2));
  const guess2 = m => m.who[0] && m.feel !== 'grief' && BIG.test(m.t + ' ' + m.s) ? m.who[0] : '';
  let offer = null; // {id, kind, to}
  function nextOffer(m, to) {
    nudge ||= !set.marked && real().length > 0; offer = null; if (m && to && set.bridgeNo < 2) offer = { id: m.id, kind: 'bridge', to };
    else if (real().length >= 3 && set.offered < 3) { offer = { id: m?.id, kind: 'share' }; set.offered++; putSet(); }
  }
  async function copy(text, done, spot) {
    try { await navigator.clipboard.writeText(text); toast(done); } catch { const b = h('textarea', { readonly: true, rows: 4, 'aria-label': 'Copy this' }); b.value = text; spot.replaceChildren(h('p', { class: 'soft', text: 'Copying is blocked here. Select this and copy it.' }), b); b.focus(); b.select(); }
  }
  const INVITE = `I’ve been turning my memories into a universe of stars, and I’d love to see yours. Start your own here: ${LINK}`;
  function shareOffer(after) {
    const spot = h('div'), bye = () => { set.offered = 99; putSet(); offer = null; box.remove(); };
    const box = h('section', { class: 'offer', 'aria-label': 'From ' + G() }, h('p', { text: after ? 'Your universe is starting to feel personal. Want to invite a few friends to create their own?' : 'Your universe is starting to feel personal. Want to share a moment or invite a few friends to create their own?' }),
      h('div', { class: 'row' }, !after && h('button', { class: 'btn', text: 'Share this view', onclick: () => { const g = U.ok ? U.focused?.g ?? U.groupOf(U.focused?.id)?.i : null; bye(); studio(g != null && U.groups[g]?.ids.length > 1 ? g : null); } }), h('button', { class: 'btn', text: 'Invite friends', onclick: () => { set.offered = 99; putSet(); copy(INVITE, 'Invitation copied. Paste it to a friend.', spot); } }), h('button', { class: 'link', text: 'Not now', onclick: bye })), spot,
      h('p', { class: 'fine', text: 'The invitation is one line and a link. None of your memories go with it.' }));
    return box;
  }
  // ---- finding the way back. No browser lets a page bookmark itself, so this shows how, for the device in hand.
  const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1, DROID = /Android/.test(UA), MAC = !IOS && /Mac/.test(UA);
  const INAPP = /Electron|\bClaude\//.test(UA) || IOS && !/Safari\//.test(UA) || DROID && /; wv\)/.test(UA); // the Claude app has no bookmarks of its own
  let nudge = false; // true once a first memory is saved, then the name of the one place the hint appeared
  function wayBack() {
    const spot = h('div'), keys = (...k) => k.flatMap((x, i) => [i ? ' + ' : '', h('kbd', { text: x })]), b = x => h('b', { text: x });
    const how = IOS ? [b(/CriOS/.test(UA) ? 'Chrome: ' : 'Safari: '), 'Share → Add to Home Screen'] : DROID ? [b(/Firefox/.test(UA) ? 'Firefox: ' : 'Chrome: '), 'Menu → Add to Home screen'] : ['Press ', ...keys(MAC ? 'Cmd' : 'Ctrl', 'D')];
    const alone = where !== 'account';
    return h('div', { class: 'back' }, INAPP && h('p', { text: 'Copy the link and open it in your browser first. Then:' }), h('p', { class: 'how' }, how),
      IOS && alone && !INAPP && h('p', { class: 'fine', text: 'If you see “Open as Web App”, turn it off. A web app keeps its own storage and would open an empty sky.' }),
      h('div', { class: 'row' }, h('button', { class: 'btn', text: 'Copy URL', onclick: () => copy(LINK, 'Link copied', spot) })), spot,
      h('p', { class: 'fine', text: !alone ? 'Your memories stay in your own private space. Bookmarking this link brings you right back to them when you are signed in to Claude.' : INAPP ? 'Your memories are saved in this app only. To take them to your browser, use “Back up to a file” in Remix, then restore it there.' : 'Your memories stay in this browser—bookmarking this link brings you right back to them.' }));
  }
  function markHint(place) {
    if (!nudge || offer || nudge !== true && nudge !== place) return null; nudge = place; if (!set.marked) { set.marked = true; putSet(); }
    const bye = () => { nudge = false; box.remove(); $('pTitle')?.focus({ preventScroll: true }); }, row = h('div', { class: 'row' }, h('button', { class: 'btn', text: 'Show me how', onclick: () => { row.replaceWith(wayBack(), h('button', { class: 'link', text: 'Done', onclick: bye })); box.scrollIntoView({ block: 'nearest' }); } }), h('button', { class: 'link', text: 'Don’t show again', onclick: bye }));
    const box = h('section', { class: 'offer', id: 'markHint', 'aria-label': 'Find your way back' }, h('p', { text: 'Your first memory is saved. Bookmark this universe so you can find your way back.' }), row); return box;
  }
  function markLink() {
    const b = h('button', { class: 'link', id: 'bMark', 'aria-expanded': 'false', text: 'Bookmark this universe', onclick: () => {
      $('bugBox')?.remove(); $('bBug')?.setAttribute('aria-expanded', 'false'); const was = $('markBox'); if (was) { was.remove(); return b.setAttribute('aria-expanded', 'false'); }
      $('markHint')?.remove(); nudge = false; if (!set.marked) { set.marked = true; putSet(); }
      const shut = () => { box.remove(); b.setAttribute('aria-expanded', 'false'); b.focus({ preventScroll: true }); };
      const box = h('section', { class: 'offer', id: 'markBox', 'aria-label': 'Bookmark this universe', onkeydown: e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } } }, h('div', { class: 'top' }, h('h3', { text: 'Find your way back' }), h('button', { class: 'x', 'aria-label': 'Close the bookmark tip', onclick: shut }, icon('M7 7l10 10M17 7 7 17'))), wayBack());
      b.closest('.foot').before(box); b.setAttribute('aria-expanded', 'true'); box.scrollIntoView({ block: 'nearest' }); box.querySelector('.btn').focus({ preventScroll: true });
    } }); return b;
  }
  // ---- something broken. The form belongs to bugloop.ai and is fetched only when someone asks for it. The page adds nothing from the sky to a report.
  const BL = 'https://bugloop.ai', byLink = /^https:\/\//.test(FEEDBACK_URL || ''), byKey = HOSTED && /^bl_pk_\w+$/.test(FEEDBACK_URL || '');
  let tech = false, wrapped = false;
  function guardReports() { // the form would add the full address, which can hold a star link, and the browser's details. Only what was agreed to goes.
    if (wrapped) return; wrapped = true; const send = window.fetch;
    window.fetch = function (to, o) {
      if (String(to?.url || to) === BL + '/api/v1/feedback') {
        const r = JSON.parse(o.body); r.page_url = LINK; r.page_title = 'Personal Universe'; if (tech) r.page_title += ', view: ' + ($('stops').querySelector('.on')?.textContent || 'none'); else r.user_agent = r.viewport = null;
        o = { ...o, referrerPolicy: 'origin', body: JSON.stringify(r) };
      }
      return send.call(this, to, o);
    };
  }
  async function openReport() {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    guardReports();
    if (!window.BugLoop) await new Promise((ok, no) => {
      document.querySelector('script[data-bugloop-key]')?.remove(); const s = h('script', { src: BL + '/w.js', 'data-bugloop-key': FEEDBACK_URL, 'data-bugloop-launcher': 'none', referrerpolicy: 'origin', onerror: no }); document.head.append(s);
      const t0 = Date.now(), look = () => window.BugLoop ? ok() : Date.now() - t0 > 8000 ? no() : setTimeout(look, 60); look();
    });
    window.BugLoop.open();
  }
  function bugIcon() {
    if (!byLink && !byKey) return null;
    const b = h('button', { class: 'bug', id: 'bBug', title: 'Report a bug', 'aria-label': 'Report a bug', 'aria-expanded': 'false', onclick: () => {
      const shut = () => { box.remove(); b.setAttribute('aria-expanded', 'false'); b.focus({ preventScroll: true }); }; if ($('bugBox')) { $('bugBox').remove(); return b.setAttribute('aria-expanded', 'false'); }
      $('markBox')?.remove(); $('bMark').setAttribute('aria-expanded', 'false'); const said = h('p', { class: 'soft', role: 'status' });
      const go = byLink ? h('a', { class: 'btn', id: 'bugGo', href: FEEDBACK_URL, target: '_blank', rel: 'noopener noreferrer', text: 'Open the report page' }) : h('button', { class: 'btn', id: 'bugGo', text: 'Write a report', onclick: async () => { go.disabled = true; said.textContent = 'Opening…'; try { await openReport(); said.textContent = ''; } catch { said.textContent = 'The report form could not open. Try again in a moment.'; } go.disabled = false; } });
      const box = h('section', { class: 'offer', id: 'bugBox', 'aria-label': 'Report a bug', onkeydown: e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } } }, h('div', { class: 'top' }, h('h3', { text: 'Something not working?' }), h('button', { class: 'x', 'aria-label': 'Close the bug report tip', onclick: shut }, icon('M7 7l10 10M17 7 7 17'))),
        h('p', { class: 'fine', text: 'No memories, names, or photos are ever attached automatically.' }),
        !byLink && h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'bugTech', checked: tech, onchange: e => { tech = e.target.checked; } }), 'Include my browser, screen size and zoom level'), h('div', { class: 'row' }, go), said);
      b.closest('.foot').before(box); b.setAttribute('aria-expanded', 'true'); box.scrollIntoView({ block: 'nearest' }); go.focus({ preventScroll: true });
    } }, icon('M8.5 9.5a3.5 3.5 0 0 1 7 0M7 9.5h10v5a5 5 0 0 1-10 0zM12 9.5v10M9 5 7.5 3.5M15 5l1.5-1.5M7 12.5H3.5M20.5 12.5H17M7.3 16.5 4.5 18.5M16.7 16.5l2.8 2M7 10 4.5 8M17 10l2.5-2'));
    return b;
  }
  function bridgeOffer(m, to) {
    const box = h('section', { class: 'offer', 'aria-label': 'From ' + G() }, h('p', { text: `Want to send this star to ${to} so they can start their own universe connected to yours?` }),
      h('div', { class: 'row' }, h('button', { class: 'btn', text: 'Make a star link', onclick: () => { offer = null; sendStar(m, to); } }), h('button', { class: 'link', text: 'Not now', onclick: () => { set.bridgeNo++; putSet(); offer = null; box.remove(); } })));
    return box;
  }

  // ---- before anything leaves: one question, one tap
  // Only these words can stay on a redacted picture. Everything else might be a name or a place.
  const PLAIN = new Set([...Object.keys(THEMES), ...FEEL, ...Object.keys(SIGNS), 'Love', 'Growing Up', 'On my own', 'Somewhere', 'Season unknown'].map(low));
  const themeOf = m => themesOf(m)[0] || cap(m.feel), plainName = g => PLAIN.has(low(g.name)) || /^\d{3}0s$/.test(g.name) ? g.name : (l => l.sort((a, b) => l.filter(x => x === b).length - l.filter(x => x === a).length)[0])(g.ids.map(find).filter(Boolean).map(themeOf)) || 'A constellation';
  const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], roughly = ys => { const n = Math.ceil((Math.max(...ys) - Math.min(...ys)) / 10); return n < 2 ? 'A few years' : `${cap(COUNT[n] || String(n))} decades`; };
  let ungate = null;
  // host is what the card stands in for. subs says what each choice does, href makes a choice a real link, peek shows it before it is pressed.
  function review(host, { subs, href, peek, pick }) {
    ungate?.(); const was = document.activeElement, shut = back => { if (!card.isConnected) { ungate = null; return false; } ungate = null; card.remove(); host.hidden = false; peek?.('asis'); if (back) was?.isConnected && was.focus({ preventScroll: true }); return true; };
    const go = k => { if (href) return setTimeout(() => { shut(); pick(k); }); shut(); pick(k); }; // a link has to stay on the page until the browser has followed it
    const card = h('section', { class: 'offer gate', id: 'gate', role: 'group', 'aria-labelledby': 'gateQ' }, h('p', { id: 'gateQ', tabindex: '-1', text: 'Before you share, would you like to hide or redact any details?' }),
      [['hide', 'Hide all labels'], ['redact', 'Redact sensitive info'], ['asis', 'Share as is']].map(([k, n]) => h(href ? 'a' : 'button', { class: 'btn choice', id: 'g-' + k, href: href?.(k), onclick: () => go(k), onpointerenter: e => e.pointerType === 'mouse' && peek?.(k), onpointerleave: () => peek?.('asis'), onfocus: () => peek?.(k), onblur: () => peek?.('asis') }, h('b', { text: n }), h('span', { text: subs[k] }))),
      h('button', { class: 'link', text: 'Back', onclick: () => shut(true) }));
    host.before(card); host.hidden = true; ungate = () => shut(true); card.scrollIntoView({ block: 'nearest' }); $('gateQ').focus({ preventScroll: true });
  }
  // What a message says. The link opens a fresh universe and never holds this one.
  function message(k) {
    if (k === 'hide') return LINK; const mine = Object.values(own).filter(m => !m.del), ys = mine.map(m => m.y), n = mine.length, end = `Start your own here: ${LINK}`; if (!n) return k === 'redact' ? `Personal Universe turns memories into a galaxy of stars. ${end}` : INVITE;
    const count = n === 1 ? 'one memory' : `${n} memories`, gs = U.groups.filter(g => g.ids.filter(id => own[id]).length > 1).map(g => g.name).slice(0, 3), a = Math.min(...ys), b = Math.max(...ys);
    if (k === 'redact') return `I’ve been turning my memories into a universe of stars, ${count} so far. ${end}`;
    return `I’ve been turning my memories into a universe of stars${set.name ? ` called “${set.name}”` : ''}. It holds ${count} ${a === b ? 'from ' + a : `from ${a} to ${b}`}${gs.length ? `, with ${gs.length > 1 ? 'constellations' : 'a constellation'} named ${gs.length > 1 ? gs.slice(0, -1).join(', ') + ' and ' + gs.at(-1) : gs[0]}` : ''}. ${end}`;
  }

  // ---- one star, sent. The link itself carries the title, the date and the note, and nothing is stored anywhere else.
  const pack = m => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([m.t, m.y, m.m, m.d, m.approx ? 1 : 0, m.note, ...(m.by ? [m.by] : [])])))).replace(/=+$/, '').replace(/\+/g, '-p').replace(/\//g, '-s');
  function unpack(s) {
    try {
      const x = /#star-([A-Za-z0-9-]{8,1600})/.exec(s)?.[1]; if (!x) return null; const [t, y, m, d, a, note, by] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-p/g, '+').replace(/-s/g, '/')), c => c.charCodeAt(0))));
      return clean({ id: 'gift' + hash(x).toString(36), t, y, m, d, approx: !!a, s: String(note || '').slice(0, 160), feel: 'love', from: true, by });
    } catch { return null; }
  }
  function sendStar(m, to) {
    let note = '', by = ''; const spot = h('div'), whom = h('input', { type: 'text', id: 'sTo', maxlength: 24, placeholder: 'Riley', autocomplete: 'off' }), sign = h('input', { type: 'text', id: 'sBy', maxlength: 24, placeholder: 'Leave empty to stay unnamed', autocomplete: 'off', oninput: e => { by = first(e.target.value); show(); } }), box = h('textarea', { id: 'sNote', rows: 2, maxlength: 160, placeholder: 'I still think about this day.', style: 'min-height:76px', oninput: e => { note = e.target.value.trim(); show(); } }), seen = h('p', { class: 'said' });
    const rough = { y: Math.floor(m.y / 10) * 10, m: 0, d: 0, approx: true, note: '' }, as = k => k === 'hide' ? { t: 'A star for you', ...rough } : k === 'redact' ? { t: `A star about ${low(themeOf(m))}`, ...rough } : { ...m, note, by };
    whom.value = first(to);
    const show = (k = 'asis') => { const x = as(k); seen.textContent = `“${x.t}”\n${dateOf(x)}${x.note ? '\n' + x.note : ''}${x.by ? '\nFrom ' + x.by : ''}`; }; show();
    const send = async k => {
      const x = as(k); await copy(`I saved a star for us${k === 'asis' ? `: “${m.t}”` : ''}. Open it to start your own universe, connected to mine: ${LINK}#star-${pack(x)}`, 'Star link copied. Send it whenever you like.', spot);
      const mine = own[m.id]; const n = first(whom.value); if (mine && !mine.del && (!mine.sent || n)) { put({ ...mine, sent: true, to: [...new Set([...(mine.to || []), n].filter(Boolean))] }); refresh(); }
    };
    const foot = h('div', { style: 'display:grid;gap:14px' }, h('button', { class: 'btn main', id: 'sCopy', text: 'Copy the star link', onclick: () => review(foot, { peek: show, pick: send, subs: { hide: 'No title, no note, no name, only the decade.', redact: `Says “${as('redact').t}” and the decade. No title, note or name.`, asis: 'Exactly what is shown above.' } }) }), h('button', { class: 'btn', text: 'Back to the star', onclick: () => card(m.id) }));
    panel('send', to ? 'A star for ' + to : 'Send this star', [
      h('p', { class: 'soft', text: 'Whoever opens the link starts a universe of their own, with this star already in it and a thread of light toward yours.' }),
      h('label', {}, 'Who is it for?', whom), h('p', { class: 'fine', text: 'Their name stays in your universe, where it labels their galaxy. It is not in the link.' }),
      h('label', {}, 'Add a note, if you like', box), h('label', {}, 'Sign it with your first name, if you like', sign), h('section', { class: 'offer' }, h('p', { class: 'soft', text: 'Everything the link contains' }), seen),
      h('p', { class: 'fine', text: 'Your story, photo, people, places and other memories stay with you. Anyone who has the link can read what is shown above.' }), spot, foot,
    ]);
  }

  // a star that arrived by link: shown at once, saved when the person goes on
  let gift = null, dropped = new Set();
  function keepGift() { if (!gift) return; const g = gift; gift = null; if (!Object.values(own).some(m => !m.del)) { set.noEx = true; putSet(); } put(g); }
  function arrive(s) {
    if (s === '#report' && byKey) { $('intro').hidden = true; refresh(); listPanel(); $('bBug').click(); return true; }
    const g = unpack(s); if (!g || g.id in own || dropped.has(g.id)) return false;
    if (real().length || Object.values(own).some(m => !m.del) || known()) { giftPanel(g); return true; }
    gift = g; $('intro').hidden = false; refresh(); welcome(); return true;
  }
  const sender = g => { const f = h('input', { type: 'text', id: 'gBy', maxlength: 24, placeholder: 'Their first name', autocomplete: 'off', oninput: e => { g.by = first(e.target.value); } }); f.value = g.by || ''; return h('label', {}, 'Who sent it?', f); };
  function giftPanel(g) {
    $('intro').hidden = true; refresh();
    panel('gift', 'Someone sent you a star', [h('section', { class: 'offer' }, h('p', { class: 'refl', text: `“${g.t}”` }), h('p', { class: 'soft', text: dateOf(g) }), g.s && h('p', { text: g.s })), sender(g), h('p', { class: 'soft', text: 'Add it and a thread of light will join your universe to theirs.' }),
      h('button', { class: 'btn main', text: 'Add this star to my universe', onclick: () => { put(g); close(true); refresh(); card(g.id); toast('Your universes are connected'); } }), h('button', { class: 'btn', text: 'Not now', onclick: () => { dropped.add(g.id); close(); } })]);
  }
  function pasteStar() {
    const box = h('input', { type: 'text', id: 'pLink', placeholder: LINK + '#star-…', autocomplete: 'off' }), err = h('p', { class: 'err', role: 'alert', hidden: true });
    panel('paste', 'Open a star link', [h('form', { style: 'display:grid;gap:14px', onsubmit: e => { e.preventDefault(); const g = unpack(box.value); if (g && own[g.id] && !own[g.id].del) return card(g.id); if (g) { delete own[g.id]; return giftPanel(g); } err.textContent = 'That link does not hold a star. Paste the whole link, to its very end.'; err.hidden = false; box.focus(); } }, h('label', {}, 'Paste the link you were sent', box), err, h('button', { class: 'btn main', type: 'submit', text: 'Open the star' }))]); box.focus();
  }
  addEventListener('hashchange', () => arrive(location.hash));

  // ---- the conversation: say it, see the star, add it
  const CHAT = KEY + '-chat', HELLO = 'Tell me about a moment you’d like to keep. It can be a big day or an ordinary afternoon. Say it the way you’d tell a friend, and I’ll turn it into a star.';
  let chat = { msgs: [], stars: [], photo: '', box: '', send: {}, got: [] }, wait = null, drawChat = null, ready = Promise.resolve(null), problem = '', wipeEx = true;
  try { const c = JSON.parse(sessionStorage.getItem(CHAT)); if (c) chat = { msgs: (c.msgs || []).map(m => ({ me: !!m.me, text: String(m.text) })), stars: (c.stars || []).map(clean).filter(Boolean), photo: c.photo || '', box: String(c.box || ''), send: Object.fromEntries(Object.entries(c.send || {}).map(([k, v]) => [k, String(v).slice(0, 40)])), got: (c.got || []).map(String) }; } catch {}
  const saveChat = () => { chat.msgs = chat.msgs.slice(-40); try { sessionStorage.setItem(CHAT, JSON.stringify(chat)); } catch {} };
  const keptWhere = () => where === 'account' ? 'Your stars are saved in your own private space.' : 'Your stars are saved in this browser only.';
  const starting = () => !set.noEx && h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'fClear', checked: wipeEx, onchange: e => { wipeEx = e.target.checked; } }), 'Clear the example stars');
  function add(stay) { if (live) return talk(true); fresh = null; if (sample === null) return form(null, null, stay); hush(); $('intro').hidden || leaveIntro(true); if (U.ok && U.focused && !stay) U.overview(); unmet() ? meet(() => talk()) : talk(); }
  function talkUi() { const b = $('dTalk'), n = `Talk to ${G()}`; b.hidden = sample === null; b.dataset.tip = n; b.setAttribute('aria-label', n); $('talkIcon').setAttribute('d', ear ? MIC : 'M4 5h16v11.5h-9L6.5 20v-3.5H4z'); }
  const MIC = 'M12 4a2.6 2.6 0 0 1 2.6 2.6v5a2.6 2.6 0 0 1-5.2 0v-5A2.6 2.6 0 0 1 12 4zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3';

  // A live chat, where Claude offers dictation. One press opens the microphone, and a pause sends what was said.
  // Claude keeps its voice silent while the microphone is open, and only opens a microphone from a press. So a spoken reply closes it (`shut`) and Reply opens it again.
  // With written replies, by choice or where there is no voice, the microphone stays open and the chat runs hands-free.
  const PAUSE = 1800, TRAIL = 3000, HOLD = 500, IDLE = 180000;
  const DANGLES = /(,|\b(and|but|or|so|because|with|the|a|an|to|of|my|then|when|while|if|um|uh|like|was|that|i))$/i; // said in the middle of a thought
  let ear = null, live = null, deaf = false, boxEl = null, micEl = null, guess = null;
  const words = t => t.trim().split(/\s+/).filter(Boolean), bare = w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  function liveUi() {
    const s = live?.state, el = $('live'); el.hidden = !live; document.body.classList.toggle('live', !!live); el.dataset.state = s || '';
    const t = !live ? '' : s === 'starting' ? 'Opening the microphone…' : s === 'listening' ? 'Listening…' : s === 'speaking' && live.loud ? `${G()} is speaking…` : s === 'ready' ? 'Your turn' : 'Thinking…'; $('lvReply').hidden = !live?.shut || s === 'thinking'; if ($('lvText').textContent !== t) $('lvText').textContent = t;
    if (micEl) { const on = !!live && !live.shut; micEl.classList.toggle('on', on); micEl.setAttribute('aria-pressed', String(on)); micEl.setAttribute('aria-label', live?.shut ? 'Reply out loud' : live ? 'End chat' : `Talk out loud with ${G()}`); micEl.hidden = !ear; }
    $('dTalk').classList.toggle('on', !!live); P.classList.toggle('live', !!live && open === 'add'); if (guess && s !== 'listening') guess.textContent = '';
  }
  function mode(s) { live.state = s; if (s === 'listening' || s === 'ready') rest(); else clearTimeout(live.idle); liveUi(); if (s === 'ready' && document.activeElement === document.body) $('lvReply').focus({ preventScroll: true }); } // so Space answers
  function rest() { clearTimeout(live.idle); live.idle = setTimeout(() => endLive(`${G()} stopped listening after a few quiet minutes. Press the microphone to pick it up again.`), IDLE); }
  function answer() { // also straight from a press: the guide stops, and it is their turn
    const l = live; if (!l?.shut || !ear) return; spoken = null; quiet(); wait?.abort(); Object.assign(l, { shut: false, partial: '', raw: 0, skip: 0 }); mode('starting'); listen(l);
  }
  function listen(l) { ear.start().then(() => { if (live === l && l.state === 'starting') mode('listening'); }).catch(e => { if (live === l && !l.shut) lost(e?.code); }); }
  function begin() { // straight from a press
    if (!ear || live) return; quiet(); const l = live = { state: 'starting', partial: '', raw: 0, skip: 0, reply: '', shut: false, mute: false }; deaf = false; liveUi(); drawChat?.();
    listen(l);
  }
  function endLive(note) {
    const l = live; if (!l) return; live = null; clearTimeout(l.timer); clearTimeout(l.idle); clearTimeout(l.again); deaf = l.skip > 0; // the last words land in the box, unless they were already sent
    quiet(); liveUi(); drawChat?.(); if (note) toast(note); ear?.stop().catch(() => {}).finally(() => { if (!live) deaf = false; });
  }
  function lost(why) { // the microphone closed, or never opened
    if (why === 'not_granted' || why === 'unavailable') ear = null;
    endLive(why === 'not_granted' ? 'The microphone is off for this page. You can still type.' : why === 'unavailable' ? 'Talking out loud is not available here. You can still type.' : why === 'hidden' ? 'The chat stopped while this page was out of view. Press the microphone to go on.'
      : why === 'dismissed' || why === 'stopped' || why === 'viewer_stopped' ? '' : 'The microphone stopped. Press it to try again, or type instead.'); talkUi();
  }
  function listenWith(d) {
    if (!d) return; ear = d; talkUi(); liveUi();
    d.onFinal(({ text }) => heard(text, true)); d.onPartial(({ text }) => heard(text, false));
    d.onState(({ state, reason }) => {
      if (state === 'listening' && live?.state === 'starting') mode('listening');
      else if (state === 'idle' && live && !live.shut && !(live.state === 'starting' && reason === 'stopped')) lost(reason);
      else if (state === 'idle' && (reason === 'not_granted' || reason === 'unavailable')) { ear = null; talkUi(); liveUi(); }
    });
  }
  const jot = t => { chat.box = (chat.box.trimEnd() + ' ' + t.trim()).trim(); if (boxEl) { boxEl.value = chat.box; boxEl.scrollTop = 1e6; } saveChat(); };
  function heard(text, final) {
    const l = live; if (!l) { if (final && !deaf && text.trim()) jot(text); return; }
    let list = words(text); if (list.length) l.raw = list.length; const from = l.skip; if (final) l.skip = l.raw = 0;
    if (l.shut) return; // the last words before the microphone closed for the guide
    if (from) { list = list.slice(from); if (list.length < 2) list = []; } // this much of the phrase has gone to the guide already
    const t = /[\p{L}\p{N}]/u.test(list.join('')) ? list.join(' ') : ''; l.partial = final ? '' : t; if (guess) guess.textContent = l.partial; if (!t) return;
    if (final) jot(t); if (l.state === 'thinking') { clearTimeout(l.again); wait?.abort(); } // they had more to say, so the words come back and go again together
    if (l.state !== 'starting') mode('listening'); l.held = false; arm(l);
  }
  function arm(l, ms) { clearTimeout(l.timer); const t = (chat.box + ' ' + l.partial).trim().replace(/[.…\s]+$/, ''); l.timer = setTimeout(() => due(l), ms || (DANGLES.test(t) ? TRAIL : PAUSE)); }
  function due(l) {
    if (live !== l || l.state !== 'listening') return; if (wait) return arm(l, HOLD); if (l.partial && !l.held) { l.held = true; return arm(l, HOLD); }
    if (l.partial) { l.skip = l.raw; const t = l.partial; l.partial = ''; jot(t); } if (chat.box.trim()) send();
  }
  function aloud(text, l, bye) {
    l.reply = text; l.loud = false; mode('speaking'); let guard;
    const done = spoken = () => { if (spoken === done) spoken = null; clearTimeout(guard); if (live !== l || l.reply !== text || l.state !== 'speaking') return; if (bye) return endLive(); if (l.shut) return mode('ready'); mode('listening'); };
    const end = () => { if (spoken === done) done(); };
    if (!tts || l.mute || set.guide.open) { if (!tts && !l.told) { l.told = true; toast(`${G()} can’t speak here, so the replies are written below.`); } return end(); }
    const say = tries => { if (spoken !== done) return; tts.speak(text).then(end, e => {
      if (e?.code === 'busy' && tries) return setTimeout(say, 400, tries - 1); // the microphone can take a moment to let go
      if (e?.code === 'not_granted' || e?.code === 'unavailable') { tts = false; voiceUi(); } else if (e?.code !== 'stopped') l.mute = true;
      if (spoken === done && e?.code !== 'stopped') { l.told = true; toast(`${G()} can’t speak right now, so the replies are written below.`); } end();
    }); };
    guard = setTimeout(() => { if (spoken === done) quiet(); }, 15000 + text.length * 130);
    l.shut = true; l.partial = ''; clearTimeout(l.timer); liveUi(); ear.stop().catch(() => {}).then(() => say(3));
  }
  function hush() { drawChat = null; boxEl = micEl = guess = null; endLive(); }

  // While talking out loud nobody presses a button, so each memory goes straight into the sky, small and quiet, with a way to take it back
  const kept = () => chat.got.map(id => own[id]).filter(m => m && !m.del);
  function takeBack(list) { const was = list.map(m => ({ ...m })); list.forEach(m => put({ id: m.id, del: 1 })); refresh(); drawChat?.(); toast(was.length === 1 ? `Removed “${was[0].t}”` : `Removed ${was.length} stars`, 'Undo', () => { was.forEach(put); refresh(); drawChat?.(); }); }
  function capture(raw, drop) {
    const fresh = [], fixed = [], out = kept().filter(m => Array.isArray(drop) && drop.includes(m.id));
    for (const x of raw) {
      const was = kept().find(m => m.id === x?.id || low(m.t) === low(x?.t) && m.y === +x?.y), c = clean({ ...was, ...x, id: was ? was.id : newId(), photo: was ? was.photo : '', from: false, sent: !!was?.sent, type: '', con: '', del: 0 });
      if (!c || out.includes(was)) continue; if (!was) { fresh.push(c); chat.got.push(c.id); put(c); } else if (['t', 'y', 'm', 'd', 's', 'feel', 'who', 'where'].some(k => String(was[k]) !== String(c[k]))) { fixed.push(c); put({ ...was, ...c }); }
    }
    if (fresh.length) { if (chat.photo) { put({ ...fresh[0], photo: chat.photo }); chat.photo = ''; } chat.stars = chat.stars.filter(m => !fresh.some(c => low(c.t) === low(m.t))); if (U.ok) U.time = null; }
    nudge ||= !set.marked && real().length > 0; if (fresh.length || fixed.length) { refresh(); fresh.forEach(c => U.born?.(c.id)); } saveChat();
    if (out.length) takeBack(out); else if (fresh.length) toast(fresh.length === 1 ? `“${fresh[0].t}” is in your sky` : `${fresh.length} new stars are in your sky`, 'Undo', () => takeBack(fresh.map(c => own[c.id]).filter(m => m && !m.del))); else if (fixed.length) toast(`Updated “${fixed[0].t}”`);
  }
  function captured() {
    const l = kept(); if (!l.length) return null;
    return h('section', { class: 'star', id: 'got', 'aria-label': 'Added as you talked' }, h('p', { class: 'soft', text: 'Added as you talked' }), h('div', { class: 'list' }, l.map(m => h('div', {}, dotOf(m), h('b', { text: m.t }), h('small', { text: (m.approx ? 'around ' : '') + m.y }), h('button', { class: 'x', 'aria-label': 'Remove ' + m.t, onclick: () => takeBack([m]) }, icon('M7 7l10 10M17 7 7 17'))))),
      !live && !set.noEx && h('button', { class: 'chip', text: 'Clear the example stars', onclick: () => { clearEx(); drawChat?.(); } }));
  }

  function brief(text) {
    const a = set.astro, mine = Object.values(own).filter(m => !m.del), signs = [a.sun && 'Sun ' + a.sun, a.moon && 'Moon ' + a.moon, a.rising && 'Rising ' + a.rising].filter(Boolean).join(', ');
    const astro = a.state === 'yes' ? `They enjoy astrology (${signs || 'no signs given yet; ask for their Sun sign once'}). The sky already carries soft colors for each season's sign, and Remix now has a Zodiac section. Mention it only when it fits. If they want it gone, return "astro":{"interest":"no"}.`
      : a.state === 'no' ? 'They are not interested in astrology. Never mention it.'
      : a.state === 'asked' ? 'You already asked once whether they like astrology. Never raise it again. If they answer yes, or give a sign, return "astro".'
      : `They have not mentioned astrology.${mine.length < 3 ? ' In a reply where you offer a star, and only if the memory is not painful, you may end with one light question, such as "Some people like to see their memories through an astrological lens. Is that something you’re into, or would you rather keep it personal and time-based?" Ask at most once and return "astro":{"asked":true} when you do.' : ' Do not raise it.'} If they bring up astrology or their sign themselves, take that as interest.`;
    return `You are ${set.guide.name ? JSON.stringify(set.guide.name) + ', a name the person chose for you. You are' : ''} the warm, unhurried guide inside Personal Universe, where each memory in a person's life becomes a star. Help them put a memory into the sky just by talking.

${live ? 'You are in a live spoken conversation. Their words come from speech recognition, so read past small mistakes, and yours are read aloud.\n\n' : ''}Reply with only a JSON object: {"say": string, "stars": array or null, "me": string or null, "astro": object or null${live ? ', "drop": array or null, "end": true or false' : ''}}

"say": your spoken reply, in the language they use. ${live ? 'One or two short sentences, warm and easy to say aloud, with no lists, symbols or emoji. Notice something specific they said. Ask at most one question at a time, and leave room for them. When you return a new star you may confirm it lightly in a few words, naming its title and time, so they can correct you.' : "One to three short sentences, plain text. Notice something specific they said. Ask at most one question at a time. Do not list the star's details, because they see a preview. Never say a star has been added: they add it themselves with a button under your message."}

"stars": ${live ? 'the page puts each star you return straight into their private sky, so return one only for a real moment from their life, never for small talk or a question. Return each memory once. To correct one listed under stars added in this conversation, return it in full with its "id". Return a star' : 'offer a star'} as soon as you know what happened and roughly when. Do not interview them: one short question is enough if the time is missing, and none if you can estimate it. If they tell several separate memories, return each one, at most 12. Never offer to send or share anything, since the page does that. If a star is already on offer and they correct or add something, return the full updated star. Return null when nothing about the offered star changes, or when you cannot make one yet. Each star:
{"t": title of 2 to 5 words, "y": year as a number (work it out from an age if they give their birth year), "m": month 1-12 or 0, "d": day or 0, "approx": true if the year is a guess, "s": the memory in one to four sentences, first person, in their own words, with no added facts, "feel": one of ${FEEL.join(', ')}, "who": array of people in it, "where": place or "", "tags": 1 to 3 themes of one or two words that could link it to other memories, "refl": a reflection of at most 35 words spoken to them as "you", in a ${TONES[set.tone].toLowerCase()} tone, built on one concrete detail and inventing nothing, "send": if this is a happy milestone shared with a living, named person old enough to receive a link (a wedding, a first kiss, a trip together, a child's birth shared with the other parent), that one person's name, otherwise ""}
Use the same spelling as their other stars for people, places and themes, so that constellations form. If they describe pain or loss, be gentle and do not cheer them up. If they ask a question instead, answer it from their stars below and what this page does (Memories lists every star, Remix changes the look, Flyby is a slow tour, Labels hides the words, Share saves a picture or loop, and scrolling or pinching zooms from this second out to the cosmos), and say so when you do not know. If they ask who you are, say plainly that you are Claude, an AI. If they seem to be in danger, put care first and point them to someone who can help now.

${live ? '"drop": the ids of stars added in this conversation that they ask you to take back, otherwise null.\n\n"end": true only when they say goodbye or ask to stop talking.\n\n' : ''}"me": the person's own first name if they tell you it in this conversation, otherwise null.${set.me ? ` You know them as ${JSON.stringify(set.me)}.` : ' You do not know it yet. You may ask once, lightly, when it feels natural and the memory is not painful.'}\n\n"astro": ${astro} When they show interest, return {"interest":"yes","sun":sign or "","moon":sign or "","rising":sign or ""} with English sign names (work the Sun sign out from a birthday if they give one). If they decline, return {"interest":"no"}. Never predict anything or give a horoscope. Otherwise null.

Today is ${new Date().toDateString()}.
Their stars so far: ${JSON.stringify(mine.slice(-60).map(m => ({ t: m.t, y: m.y, who: m.who, where: m.where, tags: m.tags })))}
Star on offer now: ${JSON.stringify(chat.stars.map(({ t, y, m, d, approx, s, feel, who, where, tags }) => ({ t, y, m, d, approx, s, feel, who, where, tags })))}
${live ? 'Stars added in this conversation: ' + JSON.stringify(kept().map(({ id, t, y, m, d, approx, s, feel, who, where, tags }) => ({ id, t, y, m, d, approx, s, feel, who, where, tags }))) + '\n' : ''}A photo is attached: ${chat.photo ? 'yes' : 'no'}
The conversation:
${JSON.stringify([{ claude: HELLO }, ...chat.msgs.slice(-24).map(m => ({ [m.me ? 'person' : 'claude']: m.text }))])}`;
  }

  async function send() {
    if (wait) return wait.abort(); const text = chat.box.trim(); if (!text) return boxEl?.focus();
    const l = live; if (l) { clearTimeout(l.timer); spoken = null; quiet(); if (l.partial) { l.skip = l.raw; l.partial = ''; } mode('thinking'); } const said = chat.box.trim(); chat.box = ''; if (boxEl) boxEl.value = '';
    chat.msgs.push({ me: true, text: said }); problem = ''; const c = wait = new AbortController(); saveChat(); drawChat?.();
    try {
      const s = sample ?? await Promise.race([ready, new Promise(r => setTimeout(r, 25000))]); if (c.signal.aborted) throw { code: 'cancelled' }; if (!s) throw { code: 'not_granted' };
      const got = await s.json(brief(), { signal: c.signal, cache: false }); if (!got || typeof got !== 'object') throw { code: 'invalid_json' };
      let say = typeof got.say === 'string' ? got.say.trim().slice(0, 1500) : ''; const raw = Array.isArray(got.stars) ? got.stars.slice(0, 12) : [], send = {}, stars = raw.map(x => { const c = clean({ ...x, id: newId(), photo: '', from: false, sent: false, type: '', con: '', del: 0 }); if (c && x.send && c.feel !== 'grief') { const p = c.who.find(w => low(w) === low(x.send)); if (p) send[c.id] = p; } return c; }).filter(Boolean);
      if (l) capture(raw, got.drop); else if (raw.length && !stars.length) say = 'I can see it. Roughly what year was that, or how old were you?'; if (!say && !stars.length && !(l && got.end === true)) throw { code: 'invalid_json' };
      if (l) { say ||= stars.length ? 'I’ve kept that one in your sky.' : 'I’ll be here whenever you’re ready.'; l.again = 0; } else if (stars.length) { chat.stars = stars; chat.send = send; } chat.msgs.push({ me: false, text: say || 'Here is how it looks as a star.' }); if (l) { if (live === l) aloud(say, l, got.end === true); } else if (say && open === 'add') speak(say);
      if (first(got.me) && first(got.me) !== set.me) { set.me = first(got.me); putSet(); refresh(); }
      const a = got.astro; if (a && typeof a === 'object') { // opened, or put away for good, only by what the person said
        const was = JSON.stringify(set.astro), old = set.astro, pick = k => Object.hasOwn(SIGNS, String(a[k])) ? a[k] : old[k];
        if (a.interest === 'yes') set.astro = cleanAstro({ ...old, state: 'yes', sun: pick('sun'), moon: pick('moon'), rising: pick('rising') }); else if (a.interest === 'no') noZodiac(); else if (a.asked && !old.state) set.astro = cleanAstro({ ...old, state: 'asked' });
        if (was !== JSON.stringify(set.astro)) { putSet(); refresh(); }
      }
    } catch (e) {
      const at = chat.msgs.findLastIndex(m => m.me); chat.msgs.splice(at, 1); chat.box = said + (chat.box ? ' ' + chat.box : ''); if (boxEl) boxEl.value = chat.box;
      if (e?.code !== 'cancelled') problem = e?.code === 'not_granted' ? 'off' : e?.code === 'rate_limited' ? G() + ' needs a short rest. Your words are still here, so try again in a minute.' : 'That didn’t get through. Your words are still here, so try again.';
      if (l && live === l) { if (!problem) { if (l.state === 'thinking') mode(l.shut ? 'ready' : 'listening'); } else if (e?.code !== 'not_granted' && e?.code !== 'rate_limited' && !l.again) { problem = ''; l.again = setTimeout(() => { if (live === l && !wait && l.state === 'thinking') send(); }, 900); } else endLive(); }
    }
    if (wait === c) wait = null; saveChat(); drawChat?.();
  }
  const noZodiac = () => { set.astro = cleanAstro({ state: 'no' }); if (set.group === 'sign') set.group = 'auto'; };

  function addStars() {
    const list = chat.stars, before = { stars: list, photo: chat.photo }; if (!list.length) return; if (live) { chat.stars = []; capture(list); return drawChat?.(); } if (chat.photo) list[0].photo = chat.photo;
    const wiped = $('fClear')?.checked && !set.noEx; if (wiped) { set.noEx = true; putSet(); } list.forEach(put);
    chat.msgs.push({ me: false, text: list.length === 1 ? `“${list[0].t}” is in your sky now. What else comes to mind?` : `${list.length} new stars are in your sky now. What else comes to mind?` }); chat.stars = []; chat.photo = ''; saveChat();
    close(true); if (U.ok) U.time = null; refresh(); const lead = list.find(m => chat.send[m.id]) || list[0]; nextOffer(lead, chat.send[lead.id] || (list.length === 1 ? guess2(lead) : '')); chat.send = {}; if (list.length === 1) { fresh = list[0].id; card(fresh); } else if (offer) { offer.id = lead.id; card(lead.id); } else if (U.ok) U.overview();
    toast(list.length === 1 ? 'Added to your universe' : `${list.length} stars added to your universe`, 'Undo', () => { list.forEach(m => put({ id: m.id, del: 1 })); if (wiped) { set.noEx = false; putSet(); } Object.assign(chat, before, { stars: before.stars.map(m => ({ ...m, id: newId(), photo: '' })) }); chat.msgs.pop(); saveChat(); if (open === 'card') close(); refresh(); });
  }

  function preview() {
    const l = chat.stars; if (!l.length) return null; const one = l.length === 1 && l[0];
    const pic = h('button', { class: 'chip', onclick: () => photo('chat') }, icon('M4 7h4l1.5-2h5L16 7h4v12H4zM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z'), chat.photo ? 'Change photo' : 'Add a photo');
    return h('section', { class: 'star', 'aria-label': one ? 'Your new star' : 'Your new stars' },
      one ? [
        h('div', { class: 'orb', style: `--c:${U.ok ? U.colorOf(one) : MOODS[set.mood].feel[FEEL.indexOf(one.feel)]}` }), h('h3', { text: one.t }),
        h('p', { class: 'soft', text: dateOf(one) + (one.where ? '. ' + one.where : '') }), chat.photo && h('img', { class: 'pic', src: chat.photo, alt: 'Your photo' }), h('p', { class: 'said', text: one.s }), one.refl && h('p', { class: 'refl', text: one.refl }),
        h('div', { class: 'chips' }, h('span', { class: 'chip' }, dot(one.feel), cap(one.feel)), one.who.map(w => h('span', { class: 'chip', text: w })), one.tags.map(w => h('span', { class: 'chip tag', text: w }))),
      ] : [
        h('h3', { text: `${l.length} new stars` }), h('div', { class: 'list' }, l.map(m => h('div', {}, dotOf(m), h('b', { text: m.t }), h('small', { text: (m.approx ? 'around ' : '') + m.y }), h('button', { class: 'x', 'aria-label': 'Leave out ' + m.t, onclick: () => { chat.stars = l.filter(x => x !== m); saveChat(); drawChat?.(); } }, icon('M7 7l10 10M17 7 7 17'))))),
        chat.photo && h('p', { class: 'soft', text: `Your photo goes with “${l[0].t}.”` }),
      ],
      h('div', { class: 'row' }, pic, one && h('button', { class: 'chip', text: 'Adjust details', onclick: () => form(null, { ...one, photo: chat.photo }) })));
  }

  const confirmBar = () => chat.stars.length ? [starting(), h('button', { class: 'btn main', id: 'confirm', disabled: !!wait, text: chat.stars.length === 1 ? 'Add this star to my universe' : `Add these ${chat.stars.length} stars to my universe`, onclick: addStars })].filter(Boolean) : [];

  function talk(ask) {
    const act = h('div', { class: 'act' }), log = h('div', { role: 'log', 'aria-live': 'polite', class: 'msgs' }, h('p', { class: 'says', text: hail + HELLO })), extra = h('div', { class: 'extra' }), scroll = h('div', { class: 'log' }, log, extra);
    const box = h('textarea', { id: 'tellBox', rows: 2, maxlength: 12000, placeholder: ask ? 'Tell me a memory, or ask me something…' : 'The summer I was nine, my brother and I…', 'aria-label': `Tell ${G()} about a memory`, oninput: e => { chat.box = e.target.value; saveChat(); if (live) clearTimeout(live.timer); }, onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !wait) { e.preventDefault(); send(); } } }); box.value = chat.box;
    const go = h('button', { class: 'btn main round', type: 'button', id: 'say', onclick: send }), mic = h('button', { class: 'btn round', type: 'button', id: 'mic', 'aria-label': 'Speak', 'aria-pressed': 'false', hidden: !ear, onclick: () => live?.shut ? answer() : live ? endLive() : begin() }, icon(MIC));
    const pic = h('button', { class: 'btn round', type: 'button', 'aria-label': 'Attach a photo', onclick: () => photo('chat') }), hint = h('p', { class: 'guess', 'aria-hidden': 'true' });
    let shown = 0;
    const draw = () => {
      if (shown > chat.msgs.length) { while (log.children.length > 1 + chat.msgs.length) log.lastChild.remove(); shown = chat.msgs.length; }
      for (; shown < chat.msgs.length; shown++) log.append(h('p', { class: chat.msgs[shown].me ? 'mine' : 'says', text: chat.msgs[shown].text }));
      const start = !chat.msgs.length && !chat.stars.length && !live; fine.textContent = privacy();
      extra.replaceChildren(...[
        wait && h('p', { class: 'says dots', role: 'status', 'aria-label': G() + ' is thinking' }, h('i'), h('i'), h('i')),
        problem && h('div', { class: 'err', role: 'alert' }, problem === 'off' ? 'Claude is not available here right now. Your words are safe. ' : problem, problem === 'off' && h('button', { class: 'link', text: 'Use them in the manual form', onclick: () => { const w = chat.box; chat.box = ''; problem = ''; saveChat(); form(null, { ...blank(), id: '', who: [], s: w }); } })),
        start && h('div', { class: 'chips' }, bornLink(), [0, 1, 2].map(i => { const q = QUESTIONS[(qi + i) % QUESTIONS.length][0]; return h('button', { class: 'chip ask1', text: q, onclick: () => { chat.msgs.push({ me: false, text: q }); saveChat(); draw(); box.focus(); } }); })),
        chat.photo && !chat.stars.length && h('div', { class: 'row' }, h('img', { class: 'thumb', src: chat.photo, alt: 'Attached photo' }), h('button', { class: 'link', text: 'Remove photo', onclick: () => { chat.photo = ''; saveChat(); draw(); } })),
        captured(), preview()].filter(Boolean));
      go.replaceChildren(icon(wait ? 'M8 8h8v8H8z' : 'M12 19V5M6 11l6-6 6 6')); go.setAttribute('aria-label', wait ? 'Stop' : 'Send'); pic.classList.toggle('on', !!chat.photo);
      act.replaceChildren(...confirmBar()); fine.hidden = chat.stars.length > 0; again.hidden = !chat.msgs.length && !chat.stars.length;
      requestAnimationFrame(() => { const p = extra.querySelector('.star:not(#got)'), last = log.lastChild; scroll.scrollTo({ top: p && !wait ? last.offsetTop - 12 : 1e6, behavior: U.calm ? 'auto' : 'smooth' }); });
    };
    pic.append(icon('M4 7h4l1.5-2h5L16 7h4v12H4zM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z'));
    const again = h('button', { class: 'link', type: 'button', text: 'Start fresh', onclick: () => { wait?.abort(); const old = chat; chat = { msgs: [], stars: [], photo: '', box: '', send: {}, got: [] }; box.value = ''; problem = ''; saveChat(); draw(); toast('Conversation cleared', 'Undo', () => { chat = old; saveChat(); if (open === 'add') talk(); }); } });
    const foot = h('div', { class: 'under' }, h('button', { class: 'link', type: 'button', text: 'Enter manually instead', onclick: () => form() }), again);
    const privacy = () => keptWhere() + (set.guide.name ? ` ${set.guide.name} is Claude, an AI, and` : ' Claude') + ' reads what you say here to shape the star. ' + (live ? 'Stars join your sky as you talk, and you can remove any of them. ' + (tts && !set.guide.open ? `The microphone closes while ${G()} speaks and opens when you press Reply.` : 'The microphone stays on until you end the chat.') : ear ? 'Typed memories wait for you to confirm. When you talk out loud, stars are added as you go and you can remove any of them.' : 'Nothing is added until you confirm.');
    const fine = h('p', { class: 'fine' });
    panel('add', ask ? `Talk to ${G()}` : `Tell ${G()} a memory`, [scroll, act, h('div', { class: 'say' }, hint, box, h('div', { class: 'tools' }, pic, mic, go)), foot, fine]);
    P.classList.add('talk'); drawChat = draw; boxEl = box; micEl = mic; guess = hint; liveUi(); draw(); if (matchMedia('(pointer:fine)').matches) box.focus({ preventScroll: true });
  }

  // shown in Remix only after someone has told Claude they enjoy astrology
  function zodiac(upd) {
    const signs = (k, label) => { const e = h('select', { id: 'z' + k, onchange: ev => { set.astro = { ...set.astro, [k]: ev.target.value }; upd(false); } }, h('option', { value: '', text: 'Not set' }), Object.keys(SIGNS).map(n => h('option', { value: n, text: n }))); e.value = set.astro[k]; return h('label', {}, label, e); };
    return h('fieldset', {}, h('legend', { text: 'Zodiac' }), h('div', { class: 'chips' }, [['soft', 'Soft glow'], ['full', 'Zodiac view']].map(([v, n]) => h('label', { class: 'chip' }, h('input', { type: 'radio', name: 'zview', value: v, checked: set.astro.view === v, onchange: () => { set.astro = { ...set.astro, view: v }; upd(false); } }), n))),
      h('p', { class: 'soft', text: 'Stars take on the color of the Sun’s sign when they happened. Those that share one of your signs shine a little brighter.' }),
      h('div', { class: 'three even' }, signs('sun', 'Sun'), signs('moon', 'Moon'), signs('rising', 'Rising')), h('button', { class: 'link', text: 'Turn the zodiac layer off', onclick: () => { noZodiac(); upd(); } }));
  }

  // ---- remix
  function remix(keep) {
    const upd = (redraw = true) => { putSet(); refresh(); if (redraw) remix(true); };
    let t; const slide = (label, k, a, b) => h('label', {}, label, h('input', { type: 'range', id: 'x' + k, min: String(a), max: String(b), step: '.05', value: String(set[k]), oninput: e => { set[k] = +e.target.value; clearTimeout(t); t = setTimeout(() => upd(false), k === 'density' ? 180 : 60); } }));
    const pickOne = (title, obj, k) => h('fieldset', {}, h('legend', { text: title }), h('div', { class: 'chips' }, Object.entries(obj).map(([v, n]) => h('label', { class: 'chip' }, h('input', { type: 'radio', name: k, value: v, checked: set[k] === v, onchange: () => { set[k] = v; upd(false); } }), n))));
    const check = (label, k) => h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'c' + k, checked: !!set[k], onchange: e => { set[k] = e.target.checked; upd(false); } }), label);
    const me = h('input', { type: 'text', id: 'xMe', maxlength: 24, placeholder: 'Shown on your galaxy', autocomplete: 'off', oninput: e => { set.me = first(e.target.value); if (U.ok) U.me = set.me; putSet(); } }); me.value = set.me;
    const name = h('input', { type: 'text', id: 'xName', maxlength: 60, placeholder: 'Personal Universe', oninput: e => { set.name = e.target.value.trim(); putSet(); status(); } }); name.value = set.name;
    const guideName = h('input', { type: 'text', id: 'xGuide', maxlength: 24, placeholder: 'Nova, Lumen, Echo…', oninput: e => { set.guide = { ...set.guide, name: e.target.value.trim(), skip: true }; putSet(); talkUi(); } }); guideName.value = set.guide.name;
    panel('remix', 'Remix this universe', [
      h('fieldset', {}, h('legend', { text: 'Mood' }), h('div', { class: 'moods' }, Object.entries(MOODS).map(([k, m]) => h('button', { class: 'mood' + (set.mood === k ? ' on' : ''), 'aria-pressed': String(set.mood === k), text: m.name, style: `background:radial-gradient(circle at 72% 30%,${m.feel[0]} 0 2px,transparent 3px),radial-gradient(circle at 80% 20%,${m.neb[2]}aa,transparent 45%),radial-gradient(circle at 20% 80%,${m.neb[1]},transparent 65%),radial-gradient(circle at 75% 55%,${m.neb[0]},transparent 70%),${m.deep}`, onclick: () => { set.mood = k; set.hue = 'mood'; upd(); } })))),
      pickOne('Galaxy color', { life: 'From my memories', mood: 'From the mood' }, 'hue'),
      h('div', { class: 'row' }, h('button', { class: 'btn main', text: 'Surprise me', onclick: () => { const r = Math.random, o = Object.keys(MOODS).filter(k => k !== set.mood); set.mood = o[r() * o.length | 0]; set.hue = 'mood'; set.seed = 1 + (r() * 1e6 | 0); set.density = .6 + r() * 1.2; set.glow = .7 + r() * .7; set.nebula = .7 + r() * .6; upd(); } }), h('button', { class: 'btn', text: 'New nebula', onclick: () => { set.seed = 1 + (Math.random() * 1e6 | 0); upd(false); } })),
      slide('Stars', 'density', .3, 2), slide('Glow', 'glow', .3, 1.8), slide('Nebula', 'nebula', 0, 1.4),
      pickOne('Reflections sound', TONES, 'tone'), pickOne('Group stars by', set.astro.on ? GROUPS : Object.fromEntries(Object.entries(GROUPS).filter(([k]) => k !== 'sign')), 'group'),
      set.astro.on && zodiac(upd),
      h('label', {}, 'Your first name', me), h('label', {}, 'Name of this universe', name), h('label', {}, 'Name of your guide', guideName),
      h('div', {}, check('Show labels', 'names'), check('Show people as stars', 'folk'), check('Show rings of years', 'rings'), check('Drift slowly on its own', 'motion')),
      h('div', { class: 'foot' }, saver && h('button', { class: 'link', text: 'Back up to a file', onclick: () => save('personal-universe-backup.json', JSON.stringify({ kind: KEY, set, own: Object.values(own).filter(m => !m.del) }, null, 1), 'Backup saved') }), h('button', { class: 'link', text: 'Restore a backup', onclick: () => { $('restore').value = ''; $('restore').click(); } }), h('button', { class: 'link', text: 'Reset the look', onclick: () => { set = { ...DEF, astro: set.astro, guide: set.guide, tone0: set.tone0, offered: set.offered, bridgeNo: set.bridgeNo, marked: set.marked, order: set.order, flyOrder: set.flyOrder, noEx: set.noEx, seen: set.seen, name: set.name, me: set.me }; upd(); } })),
    ], keep);
  }
  $('restore').onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()), l = d.own.map(clean).filter(m => m && !m.del); if (d.kind !== KEY) throw 0; l.forEach(put); if (d.set) set = { ...cleanSet(d.set), seen: true }; if (l.length) set.noEx = true; putSet(); close(); refresh(); toast(`Restored ${l.length === 1 ? 'one memory' : l.length + ' memories'}`); } catch { toast('That file is not a Personal Universe backup.'); } };

  // ---- picture studio: what you see in the frame is what you keep
  let saver = HOSTED && !window.claude?.use ? { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'application/json' })); h('a', { href: u, download: filename }).click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); } } : null, undoFit = null, rec = null;
  const FRAMES = { portrait: ['Portrait', 540, 675], story: ['Story', 450, 800], square: ['Square', 540, 540], wide: ['Wide', 800, 450] };
  async function save(filename, data, ok) { try { await saver.save({ filename, data }); toast(ok); return true; } catch (e) { if (e?.code === 'declined') return true; if (e?.code !== 'rate_limited') return false; toast('One save at a time. Try again in a moment.'); return true; } }
  function endStudio() { rec?.stop(true); rec = null; undoFit?.(); undoFit = null; if (U.ok) U.studio(null); document.body.classList.remove('studio'); document.querySelectorAll('.stage [src^=blob]').forEach(x => URL.revokeObjectURL(x.src)); document.querySelector('.stage')?.remove(); }
  function studio(scope) {
    if (!U.ok || !memories().length) return toast('Add a memory first, then you can keep a picture of it.');
    if (open === 'share') endStudio();
    let frame = 'portrait', names = set.names !== false, t0 = performance.now(); const called = () => scope != null ? U.groups[scope].name : set.name || 'My universe'; let title = names ? called() : '', mode = 'asis'; // labels off: a picture with no words at all
    const c = h('canvas', { id: 'shot', 'aria-label': 'Preview of your picture', role: 'img' }), g = c.getContext('2d'), holder = h('div', { class: 'stage' }, c), msg = h('div', { class: 'soft', role: 'status', id: 'sMsg' });
    const seat = () => { if (!body.isConnected) return removeEventListener('resize', seat); if (innerWidth > 640) P.before(holder); else P.querySelector('.head').after(holder); }; // beside the glass on a wide screen, inside it on a phone
    const fit = () => { undoFit?.(); const [, w, hh] = FRAMES[frame]; undoFit = U.fit(scope, w, hh); };
    const paint = (s, phase) => {
      const [, w, hh] = FRAMES[frame]; if (c.width !== w * s) { c.width = w * s; c.height = hh * s; }
      const list = U.draw(g, w, hh, s, phase), m = MOODS[set.mood], safe = mode === 'redact', lab = names && mode !== 'hide', words = mode === 'hide' || !title ? '' : safe ? (scope != null ? plainName(U.groups[scope]) : 'My universe') : title;
      const textOf = l => !safe ? l.text : l.kind === 'group' ? (U.groups[l.ref?.g] ? plainName(U.groups[l.ref.g]) : l.key === 'home' ? 'A Universe' : l.text) : l.ref?.id && find(l.ref.id) ? themeOf(find(l.ref.id)) : l.ref?.mate != null ? 'A connected Universe' : '';
      g.save(); g.scale(s, s); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (lab) for (const l of list) { if (l.kind === 'ring' || l.key === 'now' || l.y > hh - 96) continue; g.globalAlpha = l.a; g.font = U.FONT[l.kind]; g.fillStyle = l.kind === 'group' ? m.accent : m.ink; g.shadowColor = m.deep; g.shadowBlur = 8 * s; if (l.key !== 'g' + scope) g.fillText(textOf(l), l.x, l.y); } g.globalAlpha = 1; g.shadowBlur = 0;
      if (!lab && !words) return g.restore();
      const f = g.createLinearGradient(0, hh - 150, 0, hh); f.addColorStop(0, m.deep + '00'); f.addColorStop(1, m.deep + 'd9'); g.fillStyle = f; g.fillRect(0, hh - 150, w, 150);
      const ys = (scope != null ? U.groups[scope].ids.map(find) : memories()).map(x => x.y), a = Math.min(...ys), b = Math.max(...ys);
      g.fillStyle = m.ink; let size = 38; do g.font = `${size}px Bellefair,Palatino,serif`; while (g.measureText(words).width > w - 60 && --size > 14); g.fillText(words, w / 2, hh - 58);
      g.font = '500 14px "Hanken Grotesk",sans-serif'; g.fillStyle = m.soft; if (lab) g.fillText(safe ? roughly(ys) : a === b ? String(a) : `${a} to ${b}`, w / 2, hh - 28); g.restore();
    };
    const dprS = Math.min(2, Math.max(1.2, devicePixelRatio || 1));
    const live = ms => { if (!c.isConnected || c.hidden) return; if (rec) rec.frame(ms); else paint(dprS, ((ms - t0) / 8000) % 1); };
    const busyUi = b => { P.querySelectorAll('.studio button,.studio input,.studio select').forEach(x => x.disabled = b); };
    const deliver = async (blob, name, video) => {
      if (set.offered < 3) { set.offered = 3; putSet(); P.append(shareOffer(true)); }
      if (saver && await save(name, blob, video ? 'Loop saved' : 'Picture saved')) { msg.textContent = ''; return; }
      const url = URL.createObjectURL(blob), el = video ? h('video', { id: 'shot', src: url, loop: true, muted: true, autoplay: true, playsinline: true, controls: true }) : h('img', { id: 'shot', src: url, alt: title || 'Your picture' }); c.hidden = true; holder.querySelector(':not(canvas)')?.remove(); holder.append(el); msg.textContent = 'Press and hold, or right-click, the picture to save it.';
    };
    const blobOf = () => { redo(); paint(3, ((performance.now() - t0) / 8000) % 1); return new Promise(r => c.toBlob(r, 'image/png')); };
    const still = async k => { mode = k; const p = blobOf(); mode = 'asis'; await deliver(await p, 'personal-universe.png'); };
    const redo = () => { holder.querySelector(':not(canvas)')?.remove(); c.hidden = false; msg.textContent = ''; };
    const type = window.MediaRecorder && c.captureStream && ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(x => MediaRecorder.isTypeSupported(x));
    const loop = (k, then) => {
      mode = k; const video = b => deliver(b, 'personal-universe-loop.' + (type.includes('mp4') ? 'mp4' : 'webm'), true).then(then);
      redo(); const s = 2, bar = h('progress', { max: 1, value: 0, 'aria-label': 'Recording' }); paint(s, 0); let mr, chunks = [], start = 0, dead = false;
      try { mr = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 12e6 }); } catch { mode = 'asis'; msg.textContent = 'This browser cannot record a loop. A still picture works.'; return; }
      busyUi(true); msg.replaceChildren('Recording eight seconds. Keep this open.', bar);
      mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      mr.onstop = () => { rec = null; mode = 'asis'; if (dead) return; busyUi(false); msg.textContent = ''; video(new Blob(chunks, { type: type.split(';')[0] })); };
      rec = { stop(d) { dead = d; if (mr.state !== 'inactive') mr.stop(); }, frame(ms) { start ||= ms; const k = (ms - start) / 8000; bar.value = Math.min(k, 1); paint(s, Math.min(k, 1)); if (k >= 1) this.stop(false); } }; mr.start();
    };
    const sel = h('select', { id: 'sScope', onchange: e => { scope = e.target.value === '' ? null : +e.target.value; title = names ? called() : ''; ti.value = title; redo(); fit(); } }, h('option', { value: '', text: 'The view I left' }), U.groups.filter(x => x.ids.length > 1).map(x => h('option', { value: String(x.i), text: x.name }))); sel.value = scope ?? '';
    const ti = h('input', { type: 'text', id: 'sTitle', maxlength: 60, placeholder: 'No words', oninput: e => { title = e.target.value; redo(); } }); ti.value = title;
    // every way out of here asks the same question first
    const example = () => { const l = U.draw(g, FRAMES[frame][1], FRAMES[frame][2], dprS, 0).find(l => l.kind === 'mem' && l.ref?.id && l.y < FRAMES[frame][2] - 96); const m = l && find(l.ref.id); return m && names ? `“${m.t}” becomes “${themeOf(m)}.” ` : ''; };
    const picture = pick => { redo(); review(body, { pick, peek: k => { if (!rec) mode = k; }, subs: { hide: 'Only the stars. No words at all.', redact: example() + 'No names, dates or places.', asis: names || title ? 'Exactly what the preview shows.' : 'The preview has no words on it already.' } }); };
    const words = (pick, href) => review(body, { pick, href, subs: { hide: 'Only the link: ' + message('hide'), redact: message('redact'), asis: message('asis') } });
    const wrote = (k, app) => { const t = message(k), box = h('textarea', { readonly: true, rows: 4, 'aria-label': 'Your message' }); box.value = t; msg.replaceChildren(h('p', { text: `If ${app} did not open, copy the message and paste it there.` }), box, h('button', { class: 'btn', text: 'Copy message', onclick: () => copy(t, 'Message copied', msg) })); P.scrollTop = 0; };
    const tiktok = () => picture(k => {
      const then = () => { msg.append(h('p', { text: type ? 'Once the vertical loop is saved, choose it on TikTok’s upload page. Nothing is posted until you post it.' : 'This browser cannot record a loop, so this is a still picture. TikTok takes pictures in its phone app.' }), h('a', { class: 'btn', id: 'sTik', href: 'https://www.tiktok.com/upload', target: '_blank', rel: 'noopener', text: 'Open TikTok upload' })); P.scrollTop = 0; };
      frame = 'story'; body.querySelector('[name=shape][value=story]').checked = true; redo(); fit(); type ? loop(k, then) : still(k).then(then);
    });
    const native = () => picture(async k => {
      mode = k; const p = blobOf(); mode = 'asis'; const file = new File([await p], 'personal-universe.png', { type: 'image/png' }), text = message(k), d = navigator.canShare?.({ files: [file], text }) ? { files: [file], text } : { text };
      try { await navigator.share(d); } catch (e) { if (e?.name !== 'AbortError') msg.textContent = 'The share menu could not open here. Save the picture, then share it from your photos.'; }
    });
    // A page inside another page may not open the system share menu, so the button only appears where it can work.
    const policy = document.permissionsPolicy || document.featurePolicy, canNative = !!navigator.share && (policy?.features?.().includes('web-share') ? policy.allowsFeature('web-share') : self === top);
    const act = (id, text, d, onclick) => h('button', { class: 'way', id, onclick }, icon(d), h('span', { text }));
    const body = h('div', { class: 'studio', style: 'display:grid;gap:16px' },
      h('div', { class: 'row' }, h('button', { class: 'btn main', text: 'Save picture', onclick: () => picture(still) }), type && h('button', { class: 'btn', text: 'Save 8-second loop', onclick: () => picture(k => loop(k)) })),
      h('section', { class: 'ways', 'aria-labelledby': 'waysT' }, h('h3', { id: 'waysT', text: 'Share your universe' }), h('div', {},
        canNative && act('sNative', 'Share', 'M12 15V3.5M7.8 7.5 12 3.3l4.2 4.2M7 11H5v9.5h14V11h-2', native),
        act('sTikTok', 'TikTok', 'M13.5 3.5v11.8a3.7 3.7 0 1 1-3.7-3.7M13.5 3.5c.4 2.9 2.3 4.7 5.2 4.9', tiktok),
        act('sEmail', 'Email', 'M3.5 6h17v12.5h-17zM4 6.5l8 6.5 8-6.5', () => words(k => wrote(k, 'your mail app'), k => `mailto:?subject=${encodeURIComponent('A universe of memories')}&body=${encodeURIComponent(message(k))}`)),
        act('sSms', 'SMS', 'M4 5h16v11.5h-9L6.5 20v-3.5H4zM8.5 10.8h.01M12 10.8h.01M15.5 10.8h.01', () => words(k => wrote(k, 'your messages app'), k => `sms:?&body=${encodeURIComponent(message(k))}`)),
        act('sLink', 'Copy link', 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1.2-1.2', () => words(k => copy(message(k), k === 'hide' ? 'Link copied' : 'Link and message copied', msg)))),
        h('p', { class: 'fine', text: canNative ? 'The link opens a new universe. Your memories are never inside it.' : 'The link opens a new universe. Your memories are never inside it. To send the picture itself, save it first.' })),
      h('fieldset', {}, h('legend', { text: 'Shape' }), h('div', { class: 'chips' }, Object.entries(FRAMES).map(([k, [n]]) => h('label', { class: 'chip' }, h('input', { type: 'radio', name: 'shape', value: k, checked: k === frame, onchange: () => { frame = k; redo(); fit(); } }), n)))),
      h('label', {}, 'What to frame', sel), h('label', {}, 'Words on the picture', ti),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'sNames', checked: names, onchange: e => { names = e.target.checked; if (names && !title) title = called(); else if (!names && title === called()) title = ''; ti.value = title; redo(); } }), 'Show labels'));
    close0(); panel('share', 'Keep this moment', [msg, body]); seat(); addEventListener('resize', seat);
    document.body.classList.add('studio'); fit(); U.studio(live);
  }
  const close0 = () => { if (open && open !== 'share') { ctl?.abort(); if (open === 'add') hush(); } };

  // ---- dock: the scale and the years
  const STOPS = ['Now', 'Days', 'Years', 'Decades', 'Lifetime', 'Cosmos'];
  $('stops').append(...STOPS.map((n, i) => h('button', { text: n, onclick: () => { stopPlay(); if (U.focused) close(); if (i === 0) U.now(1.3); else U.setScale(i / 5, 1.4); } })));
  $('scale').oninput = e => { stopPlay(); if (U.focused && e.target.value > 300 && (['card', 'group', 'person'].includes(open))) close(true); U.setScale(e.target.value / 1000); };
  function ticks() { if (!U.ok) return; const a = U.first - 1, b = nowYear(); $('ticks').replaceChildren(...memories().map(m => h('i', { style: `left:calc(10px + (100% - 20px)*${((yearOf(m) - a) / (b - a)).toFixed(4)});background:${U.colorOf(m)}` }))); }
  const span0 = () => [U.first - 1, nowYear()];
  $('time').oninput = e => { stopPlay(); const [a, b] = span0(); U.time = +e.target.value >= 1000 ? null : mix(a, b, e.target.value / 1000); };
  let playing = null, lit = new Set();
  const playIcon = on => { $('playIcon').setAttribute('d', on ? 'M7.5 5.5h2.6v13H7.5zM14 5.5h2.6v13H14z' : 'M8 5.5v13l11-6.5z'); $('play').setAttribute('aria-label', on ? 'Pause' : 'Replay this life from the beginning'); };
  function stopPlay() { if (playing) { playing = null; playIcon(false); } }
  $('play').onclick = () => { if (playing) return stopPlay(); if (!memories().length) return; if (open) close(true); const [a, b] = span0(); if (U.time == null) { U.time = a; } lit = new Set(memories().filter(m => yearOf(m) < U.time).map(m => m.id)); playing = { a, b, line: '' }; playIcon(true); U.overview(.5); };
  // ---- flyby: a slow drift from the far view to now. Any touch, scroll or key hands the camera back.
  const flyUi = on => { $('bFly').dataset.tip = on ? 'Stop flyby' : 'Flyby'; $('bFly').classList.toggle('on', on); $('bFly').setAttribute('aria-label', on ? 'Stop the flyby' : 'Flyby, a slow tour of this universe'); document.body.classList.toggle('flying', on); };
  function flyby(n = 12) {
    if (U.flight) return U.land(true);
    if (!U.ok || !memories().length) return toast('Add a memory first, then you can fly through it.');
    if (step >= 0) endTour(); if (!$('intro').hidden) leaveIntro(true); if (open) close(true); shutTones(); stopPlay(); U.time = null;
    const l = set.flyOrder && reordered() ? arranged() : sorted(), ids = (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.round(i * (l.length - 1) / (n - 1))])).map(m => m.id); // oldest first, or down the list someone arranged; a long life is sampled evenly, first and last included
    const p = U.folk[0], i = p?.ids.length > 1 ? ids.findIndex((id, j) => p.ids.includes(id) && ids.slice(0, j).some(x => p.ids.includes(x))) : -1; if (i >= 0) ids.splice(i + 1, 0, { p: p.key }); // after the second moment shared with the person closest to you, a stop at their star
    U.flyby(ids); flyUi(true);
  }
  $('bFly').onclick = () => flyby(); if (U.ok) U.onland = () => { flyUi(false); curtain(); }; flyUi(false);
  let spare = false; // the press that ends a flyby does nothing else in the sky
  const handBack = e => { if (e.type === 'pointerdown') spare = false; if (!U.flight || e.type !== 'wheel' && !/^(Escape|Arrow)/.test(e.key) && e.target.closest?.('#bFly') || /^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) return; U.land(true); if (e.type === 'pointerdown') spare = e.target === $('sky'); };
  for (const t of ['pointerdown', 'wheel', 'keydown']) addEventListener(t, handBack, { capture: true, passive: true });
  let lastRead = '', held = false; $('scale').onpointerdown = () => held = true; addEventListener('pointerup', () => held = false); addEventListener('pointercancel', () => held = false);
  // over a neighboring galaxy: the star that joins the two universes, and nothing else about theirs
  let held2 = null;
  function mateTip() {
    if (held2 && held2.t < performance.now()) held2 = null; const m = U.mate() || held2 && U.mate(held2.i), el = $('mate'); if (!m) { el.hidden = true; return; }
    const n = m.stars.length - 2, t = 'Connected through: ' + m.stars.slice(0, 2).join(', ') + (n > 0 ? ` and ${n} more` : ''); if (el.textContent !== t) el.textContent = t; el.hidden = false;
    const w = el.offsetWidth / 2 + 10, up = m.y - m.r - 44 > 76; el.style.transform = `translate(-50%,0) translate(${clamp(m.x, w, innerWidth - w).toFixed(0)}px,${(up ? m.y - m.r - 44 : m.y + m.r + 32).toFixed(0)}px)`;
  }
  if (U.ok) U.onframe = dt => {
    mateTip();
    if (playing) {
      const t = (U.time ?? playing.b) + dt * (playing.b - playing.a) / 20;
      for (const m of memories()) if (!lit.has(m.id) && yearOf(m) <= t) { lit.add(m.id); playing.line = m.t; }
      U.time = t; if (U.time == null) { stopPlay(); }
    }
    const s = U.scale, T = U.time, [a, b] = span0();
    if (!held && document.activeElement !== $('scale') || !held && Math.abs(U.goal - $('scale').value / 1000) > .01) $('scale').value = Math.round(s * 1000);
    $('time').value = T == null ? 1000 : Math.round((T - a) / (b - a) * 1000);
    const yr = T == null ? 'Now' : String(Math.floor(T)), f = U.focused;
    let big, line;
    const at = U.flight;
    if (at) { const m = at.id && find(at.id), p = at.p && U.folk.find(p => p.key === at.p); big = m ? m.t : p ? p.name : at.now ? 'Now' : 'Your whole galaxy'; line = m ? `${dateOf(m)}, ${agoOf(m)} ago` : p ? together(p) : at.now ? 'Everything led here.' : 'Scroll or pinch to come back out here any time.'; }
    else if (playing) { big = playing.line || 'The beginning'; line = yr; } else if (f?.id) { const m = find(f.id); big = m?.t; line = m && agoOf(m) + ' from the center'; } else if (f?.p) { const p = U.folk.find(p => p.key === f.p); big = p?.name; line = p && together(p); } else if (f) { big = U.groups[f.g]?.name; line = 'A constellation'; }
    else { big = s > .97 ? '13.8 billion years' : span(U.yearsAt(s)); line = LINES.find(l => s <= l[0])[1]; }
    const key = big + line + yr + Math.round(s * 5); if (key !== lastRead) { lastRead = key; $('rScale').textContent = big; $('rLine').textContent = line; $('year').textContent = yr; [...$('stops').children].forEach((x, i) => { x.className = !f && Math.round(s * 5) === i ? 'on' : ''; }); $('scale').setAttribute('aria-valuetext', big); $('time').setAttribute('aria-valuetext', yr); }
  };

  // ---- first visit
  function leaveIntro(quiet) { keepGift(); $('intro').hidden = true; if (!set.seen) { set.seen = true; putSet(); } refresh(); if (!quiet && U.ok) U.overview(1.2); }
  const eldest = () => sorted()[Math.min(1, memories().length - 1)];
  $('source').hidden = !REPO; if (REPO) $('source').href = REPO;
  const TOUR = [
    ['This is now. The rings around it are today’s real seconds, hours and days, and one light is moving.', () => U.now(1)],
    ['Pull back and years pass. Each star is a memory. Farther out is longer ago, and brighter feelings sit higher in the sky.', () => U.overview(.9)],
    ['Press a star to fly to it. The small lights orbiting it are the people who were there.', () => { const m = eldest(); if (m) card(m.id); }],
    ['People get a star too, with a thread to every memory you share.', () => { const p = U.folk[0]; p ? person(p.key) : U.overview(1); }],
    ['Keep going and your whole life becomes one galaxy among the rest.', () => { close(true); U.setScale(.985, .8); }],
    ['Drag to orbit, scroll or pinch to zoom, and press play to watch a life unfold. Now tell me about a moment of your own.', () => U.overview(1)],
  ];
  function tour(i) {
    if (!memories().length) { set.noEx = false; putSet(); refresh(); } stopPlay(); U.time = null;
    if (!$('intro').hidden) leaveIntro(true); step = i; document.body.classList.add('touring'); $('tour').hidden = false; $('tText').textContent = TOUR[i][0]; $('tNext').textContent = i === TOUR.length - 1 ? 'Share a memory' : 'Next'; $('tSkip').textContent = i === TOUR.length - 1 ? 'Keep exploring' : 'Skip'; TOUR[i][1](); shift(); $('tNext').focus({ preventScroll: true });
  }
  function endTour() { step = -1; $('tour').hidden = true; document.body.classList.remove('touring'); shift(); }
  $('tNext').onclick = () => { if (step < TOUR.length - 1) tour(step + 1); else { endTour(); add(); } };
  $('tSkip').onclick = () => { const s = step; endTour(); if (s < TOUR.length - 1) { close(true); U.overview(1.4); } };
  $('eAdd').onclick = () => add(); $('eForm').onclick = () => form(); $('eBack').onclick = () => { set.noEx = false; putSet(); refresh(); };

  const tool = (id, name, fn) => $(id).onclick = () => { if (step >= 0) endTour(); if (!$('intro').hidden) leaveIntro(true); stopPlay(); open === name ? close() : (open === 'share' && close(true), fn()); };
  tool('bList', 'list', listPanel); tool('bRemix', 'remix', () => remix()); tool('bShare', 'share', () => studio(U.ok ? U.focused?.g : null)); tool('bAdd', 'add', () => add());
  for (const b of document.querySelectorAll('.tool')) b.setAttribute('aria-label', b.dataset.tip);
  // beside the readout: the same two doors, without leaving the view
  const near = fn => () => { if (step >= 0) endTour(); if (open === 'share') close(true); stopPlay(); fn(); };
  $('lvEnd').onclick = () => endLive(); $('lvReply').onclick = answer;
  $('dAdd').onclick = near(() => add(true));
  $('dTalk').onclick = near(() => { if (live) { if (live.shut) answer(); else if (open === 'add') return endLive(); return open === 'add' || talk(true); } const go = () => { if (open !== 'add' || !$('mic')) { hush(); talk(true); } begin(); }; unmet() ? meet(go) : go(); });
  if (U.ok) {
    U.onpick = r => { if (spare) { spare = false; return; } if (!$('intro').hidden) { leaveIntro(true); if (!r) return U.overview(1.2); } if (step >= 0 && r) endTour(); if (!r) { if (['card', 'group', 'person'].includes(open)) close(); return; } stopPlay(); if (r.mate != null) { held2 = { i: r.mate, t: performance.now() + 5000 }; return; } r.id ? card(r.id) : r.person ? person(r.person) : group(r.g); };
    U.onblur = () => { if (['card', 'group', 'person'].includes(open)) close(true); };
    U.ontouch = () => { if (playing) return; };
  }
  addEventListener('keydown', e => {
    if (e.target.closest?.('[data-bugloop]')) return; // typing in the report form is not a shortcut
    if (e.key === 'Escape' && dropRow) return dropRow(); if (e.key === 'Escape' && ungate?.()) return e.preventDefault();
    if (e.key === 'Escape') { if (open || !$('tones').hidden) e.preventDefault(); if (!$('tones').hidden) { shutTones(); $('bSound').focus(); } else if (open) close(); else if (step >= 0) $('tSkip').click(); else if (!$('intro').hidden) leaveIntro(); }
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || !memories().length || !U.ok || open === 'share') return;
    const d = { n: 1, p: -1 }[e.key.toLowerCase()]; if (d) { const l = sorted(), i = l.findIndex(m => m.id === U.focused?.id); if (!$('intro').hidden) leaveIntro(true); card(l[i < 0 ? (d > 0 ? 0 : l.length - 1) : (i + d + l.length) % l.length].id); }
  });
  addEventListener('resize', shift);

  // ---- go
  if (!U.ok) { $('fail').hidden = false; $('intro').hidden = true; for (const k of ['overview', 'focus', 'now', 'setScale']) U[k] = () => {}; U.groups = []; theme(); status(); }
  else { if (known()) $('intro').hidden = true; if (!arrive(location.hash)) { refresh(); if (known()) set.guide.name && setTimeout(() => $('toast').hidden && toast(`Welcome back. ${set.guide.name} is here whenever you’re ready.`), 1800); else welcome(); } U.start();
    if (!$('intro').hidden) { U.far(); addEventListener('wheel', () => $('intro').hidden || leaveIntro(true), { once: true, passive: true }); } // a newcomer opens on the galaxy, and scrolling falls into it
    else U.jump(.5); }
  toneUi();
  if (window.claude?.use) {
    connect();
    ready = window.claude.use('sample').catch(() => null).then(s => { sample = s; talkUi(); if (open === 'card' && U.focused?.id) card(U.focused.id, true); drawChat?.(); return s; });
    tts = undefined; window.claude.use('tts').catch(() => null).then(t => { tts = t || null; tts?.onState(({ state }) => { talkingNow(state !== 'idle'); if (state === 'speaking' && live?.state === 'speaking') { live.loud = true; liveUi(); } }); voiceUi(); });
    window.claude.use('dictation').then(listenWith).catch(() => {});
    window.claude.use('downloads').then(s => { saver = s; }).catch(() => {});
  }
}
