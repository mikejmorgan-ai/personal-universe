// Moods, feelings, example memories and the words the universe uses.
const FEEL = ['joy', 'love', 'wonder', 'courage', 'peace', 'longing', 'grief'];
// How high a star sits, as a share of its distance from Now. Peace rests on the horizon, bright feelings rise, longing and grief lie deeper.
const RISE = { wonder: .34, joy: .29, love: .24, courage: .12, peace: 0, longing: -.2, grief: -.32 };
const MOODS = {
  ember: { name: 'Golden hour', deep: '#0f090d', panel: '#1f1417', ink: '#fff3ea', soft: '#d9c2b6', accent: '#ffb39b', on: '#2a0f0a',
    neb: ['#a83c22', '#17525e', '#f5b98a'], feel: ['#ffd27d', '#ff8f7e', '#8fd8dc', '#ff9d4d', '#ffe9cf', '#b9a5e0', '#7fa6d6'] },
  deep: { name: 'Deep field', deep: '#030a10', panel: '#0b1a22', ink: '#eafbff', soft: '#a9cbd4', accent: '#8fe8e2', on: '#04211f',
    neb: ['#0b6377', '#1b3f94', '#9fe9dd'], feel: ['#fff0b3', '#ff9fb0', '#7ff0ea', '#ffb871', '#dff6ff', '#9db4ff', '#5f93e6'] },
  dream: { name: 'Reverie', deep: '#100c1a', panel: '#1e1829', ink: '#fff1f8', soft: '#d3bfd3', accent: '#ffc0d9', on: '#3a1026',
    neb: ['#b04f80', '#3d6aae', '#ffd3e4'], feel: ['#ffe3a1', '#ff9ec4', '#a6e6ff', '#ffb59a', '#f7ecff', '#c9b0ff', '#8fa9ee'] },
  reel: { name: 'Last reel', deep: '#060808', panel: '#141818', ink: '#f4efe2', soft: '#bdbcb0', accent: '#ff967d', on: '#260a04',
    neb: ['#7d231a', '#24474a', '#efe3c8'], feel: ['#ffe2a8', '#ff7f66', '#bfe3de', '#ff9f55', '#f7f0dd', '#a8b3b0', '#7e9aa3'] },
};
const TONES = { warm: 'Warm', poetic: 'Poetic', plain: 'Plain', playful: 'Playful' };
const GROUPS = { auto: 'Automatic', people: 'People', place: 'Places', feel: 'Feelings', decade: 'Decades', sign: 'Signs' }; // 'sign' is only offered with the zodiac layer on

// The optional zodiac layer. Nothing here is shown until a person tells Claude they want it.
const SIGNS = { // first day of the season, glyph, color
  Aries: [321, '♈', '#ff8a70'], Taurus: [420, '♉', '#a8dc9a'], Gemini: [521, '♊', '#ffe07a'], Cancer: [621, '♋', '#cfe4ff'],
  Leo: [723, '♌', '#ffb84d'], Virgo: [823, '♍', '#c9d68a'], Libra: [923, '♎', '#ffb3d1'], Scorpio: [1023, '♏', '#e0607e'],
  Sagittarius: [1122, '♐', '#b48cff'], Capricorn: [1222, '♑', '#9fb0c4'], Aquarius: [120, '♒', '#6fd8ff'], Pisces: [219, '♓', '#7fe0c6'],
};
function signOf(m) { // the Sun's sign when it happened; a month alone counts as its middle, a year alone has none
  if (!m.m) return null; const k = m.m * 100 + (m.d || 15); let best = 'Capricorn';
  for (const [n, [s]] of Object.entries(SIGNS).sort((a, b) => a[1][0] - b[1][0])) if (k >= s) best = n;
  return best;
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Star types, hottest first: color, how large it shines, and the color in words. Without one, a star takes the color of its feeling.
const TYPES = { O: ['#7fa8ff', 1.4, 'blue'], B: ['#a9c6ff', 1.22, 'blue-white'], A: ['#eef3ff', 1.12, 'white'], F: ['#fff3cf', 1.02, 'yellow-white'], G: ['#ffdc7a', .98, 'yellow'], K: ['#ffa861', .95, 'orange'], M: ['#ff7f5c', .9, 'red'] };

// A fictional life in fourteen memories. Dates move with the calendar, so the distances from Now stay true. `con` names the constellation.
const EXAMPLES = (() => {
  const now = new Date(), Y = now.getFullYear() - (now.getMonth() < 8 ? 1 : 0), w = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 61);
  const at = (ago, m) => { const y = Y - ago; return { y, m }; };
  return [
    { id: 'ex1', t: 'The day I was born', ...at(38, 4), type: 'O', con: 'Family', tags: ['Origins', 'Family'], feel: 'wonder', who: ['Mom', 'Dad'], where: 'County hospital', s: 'I only know it from the telling. Rain all night, Dad running back to the car for a blanket, and Mom saying my name out loud for the first time.', refl: 'You were loved before you could remember it.' },
    { id: 'ex2', t: 'First day of school', ...at(33, 9), type: 'G', con: 'Growing Up', tags: ['Growing Up'], feel: 'courage', who: ['Mom'], where: 'Maple Street School', s: 'New shoes, a lunchbox I kept opening to check. Mom waved from the gate until I went in. She told me years later that she cried in the car.', refl: 'Two people were brave that morning.' },
    { id: 'ex11', t: 'The summer at the lake', ...at(27, 7), type: 'G', con: 'Friends', tags: ['Friendship'], feel: 'joy', who: ['Theo', 'Dad'], where: 'The old dock', s: 'Theo dared me to jump and then jumped first. Dad pretended not to see us steal the last of the peaches. We stayed in until our hands wrinkled.', refl: 'You thought every summer would be that long.' },
    { id: 'ex3', t: 'First kiss', ...at(23, 8), type: 'A', con: 'Love', tags: ['Love'], feel: 'joy', who: ['Jamie'], where: 'Behind the bleachers', s: 'We talked about nothing for an hour because neither of us knew how to stop talking. Then we did. I walked home the long way.', refl: 'It lasted a second, and you still know what the air smelled like.' },
    { id: 'ex4', t: 'High school graduation', ...at(20, 6), type: 'B', con: 'Growing Up', tags: ['Milestones', 'Growing Up'], feel: 'joy', who: ['Mom', 'Dad'], where: 'The football field', s: 'The gown was too hot and the speeches were too long. Dad whistled when they read my name. I pretended to be embarrassed.', refl: 'You were in a hurry to leave, and they were trying to slow it down.' },
    { id: 'ex12', t: 'Road trip with no map', ...at(18, 8), type: 'K', con: 'Friends', tags: ['Friendship'], feel: 'wonder', who: ['Theo'], where: 'Somewhere past the desert', s: 'The radio only got one station. Theo drove, I read the signs out loud, and at two in the morning we pulled over to look at the sky.', refl: 'You were lost the whole way, and it was the best part.' },
    { id: 'ex5', t: 'First apartment keys', ...at(16, 7), type: 'F', con: 'Growing Up', tags: ['Milestones'], feel: 'courage', who: [], where: 'Fourth floor, no elevator', s: 'One room, one window, one folding chair. I ate noodles on the floor and locked the door twice, just to hear it.', refl: 'It was small, and it was the first place that was yours.' },
    { id: 'ex6', t: 'Met the love of my life', ...at(13, 5), type: 'O', con: 'Love', tags: ['Love'], feel: 'love', who: ['Nora'], where: 'A crowded café', s: 'There was one free chair, and it was at Nora’s table. The coffee went cold. They had to ask us to leave so they could close.', refl: 'You almost went somewhere else that day.' },
    { id: 'ex7', t: 'Wedding day', ...at(10, 6), type: 'O', con: 'Love', tags: ['Love', 'Family'], feel: 'love', who: ['Nora', 'Mom', 'Dad'], where: 'The garden', s: 'The wind took the napkins and half my vows. Nora laughed, so I said the rest from memory. I meant every word I forgot, too.', refl: 'What went wrong is the part everyone still tells.' },
    { id: 'ex8', t: 'First child born', ...at(7, 4), type: 'O', con: 'Family', tags: ['Family'], feel: 'love', who: ['Iris', 'Nora'], where: 'County hospital', s: 'Four in the morning, rain on the glass. Iris held my finger as if she had been looking for it.', refl: 'You walked in as two and came home as three.' },
    { id: 'ex13', t: 'A toast to my best friend', ...at(5, 9), type: 'F', con: 'Friends', tags: ['Friendship'], feel: 'love', who: ['Theo', 'Nora'], where: 'A barn full of lights', s: 'I had three pages and used one line: he always jumps first. Theo laughed until he had to sit down. Nora squeezed my hand under the table.', refl: 'It took you twenty years to write that line.' },
    { id: 'ex9', t: 'Dream job, big leap', ...at(3, 3), type: 'A', con: 'Growing Up', tags: ['Milestones'], feel: 'courage', who: ['Nora'], where: 'The kitchen table', s: 'I had the safe job and the letter from the other one. Nora read my face and said, “You already know.” I gave notice on Monday.', refl: 'You were scared, and you went anyway.' },
    { id: 'ex14', t: 'Iris learns to ride a bike', ...at(2, 5), type: 'A', con: 'Family', tags: ['Family'], feel: 'courage', who: ['Iris', 'Dad'], where: 'The long driveway', s: 'Dad held one side of the seat and I held the other. She told us both to let go. We did, and she did not look back until the mailbox.', refl: 'Letting go was the lesson, and it was yours.' },
    { id: 'ex10', t: 'A quiet evening that felt like home', y: w.getFullYear(), m: w.getMonth() + 1, d: w.getDate(), type: 'K', con: 'Family', tags: ['Family'], feel: 'peace', who: ['Iris', 'Nora'], where: 'Home', s: 'Dishes in the sink, Iris asleep across both our laps, nobody reaching for a phone. Nothing happened. I wanted to keep it.', refl: 'This is what all the other days were heading toward.' },
  ].map(m => ({ ...m, ex: true }));
})();

const QUESTIONS = [
  ['What is the earliest thing you remember?', 'A blue door, a dog, a song'],
  ['Who made you feel at home?', 'Aunt Mae’s kitchen'],
  ['When were you braver than you expected?', 'The day I said yes'],
  ['Which ordinary afternoon would you live again?', 'Fishing off the pier'],
  ['Where did your life quietly change direction?', 'The phone call in the parking lot'],
  ['Who do you still hear in your own voice?', 'Dad, telling the same joke'],
  ['What made you laugh until you couldn’t breathe?', 'The wedding cake'],
  ['What happened this week that you want to keep?', 'Coffee on the porch'],
];

const LINES = [ // shown under the scale, by position 0..1
  [.1, 'One light for every second of this minute.'],
  [.3, 'Your day and your year, still close enough to touch.'],
  [.5, 'Recent stars, not yet far from the center.'],
  [.7, 'Decades drift outward and find their constellations.'],
  [.86, 'Everything you have kept, seen at once.'],
  [.96, 'Your whole life, one galaxy among many.'],
  [2, 'The age of the universe, and you in it.'],
];

const REFLECT = {
  warm: ['Some days keep a lamp on for you. This one has been lit for {ago}.', 'You carried this for {ago}, and it is still warm.', 'It is {ago} behind you, and it still knows your name.'],
  poetic: ['{Ago} of dark between you and this light, and still it arrives.', 'The moment ended. Its light did not.', 'You are {ago} away, and it is still falling toward you.'],
  plain: ['It has been {ago}. You kept this one.', 'Most days from then are gone. This one stayed.', '{Ago} on, this is what you remember. That says something.'],
  playful: ['{Ago} old and still showing off.', 'Of all the days since, this one keeps cutting the line.', 'Your brain threw out a thousand passwords and saved this. Good call.'],
};
const FEELLINE = {
  joy: 'Joy rarely announces itself. It leaves a brightness you notice later.',
  love: 'Love tends to live in small, exact details.',
  wonder: 'Somebody once showed you how to look.',
  courage: 'You did not know how it would turn out, and you went.',
  peace: 'Nothing had to happen for it to matter.',
  longing: 'Missing something is a way of staying near it.',
  grief: 'The weight is the shape of what was there.',
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

function nowYear() { const d = new Date(), a = new Date(d.getFullYear(), 0, 1), b = new Date(d.getFullYear() + 1, 0, 1); return d.getFullYear() + (d - a) / (b - a); }
function yearOf(m) {
  const now = nowYear();
  if (m.m && m.d) { const a = new Date(m.y, 0, 1), b = new Date(m.y + 1, 0, 1); return Math.min(now, m.y + (new Date(m.y, m.m - 1, m.d, 12) - a) / (b - a)); }
  const lo = m.y + (m.m ? (m.m - 1) / 12 : 0), hi = lo + (m.m ? 1 / 12 : 1);
  return (Math.min(lo, now) + Math.min(hi, now)) / 2;
}
const plural = (n, w) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;
function span(y) { // a length of time in years, in words
  const s = y * 31557600;
  if (s < 90) return plural(Math.max(1, Math.round(s)), 'second');
  if (s < 5400) return plural(Math.round(s / 60), 'minute');
  if (s < 129600) return plural(Math.round(s / 3600), 'hour');
  if (y < .12) return plural(Math.round(s / 86400), 'day');
  if (y < 1.5) return plural(Math.max(1, Math.round(y * 12)), 'month');
  if (y < 1e3) return plural(Math.floor(y + .02), 'year');
  const f = (v, w) => `${v < 10 ? v.toFixed(1).replace('.0', '') : Math.round(v)} ${w} years`;
  return y < 1e6 ? f(y / 1e3, 'thousand') : y < 1e9 ? f(y / 1e6, 'million') : f(y / 1e9, 'billion');
}
const agoOf = m => span(Math.max(nowYear() - yearOf(m), .0007));
const dateOf = m => (m.approx ? 'Around ' : '') + (m.m ? MONTHS[m.m - 1] + ' ' + (m.d ? m.d + ', ' : '') : '') + m.y;

const THEMES = {
  Family: /\b(mom|mum|mother|dad|father|grandpa|grandma|sister|brother|aunt|uncle|cousin|daughter|son|baby|family)\b/i,
  Journeys: /\b(trip|travel|flight|plane|train|road|drove|drive|ticket|abroad|journey|moved|airport|hike)\b/i,
  Work: /\b(job|work|boss|office|company|startup|business|hired|career|client)\b/i,
  Learning: /\b(school|college|university|teacher|class|exam|graduat\w*|learned|book)\b/i,
  Home: /\b(home|house|kitchen|garden|garage|porch|apartment)\b/i,
};
const themesOf = m => Object.keys(THEMES).filter(k => THEMES[k].test(m.t + ' ' + m.s));
const low = s => String(s || '').trim().toLowerCase();

// Sort memories into constellations. Returns [{name, ids}].
function constellations(mems, mode) {
  const top = (list, need) => { const c = {}; let best = null; for (const x of list) { if (!x) continue; const k = low(x); c[k] = c[k] || { n: 0, x }; c[k].n++; if (!best || c[k].n > best.n) best = c[k]; } return best && best.n >= need ? best.x : null; };
  if (mode !== 'auto') {
    const key = { people: m => m.who[0] || 'On my own', place: m => m.where || 'Somewhere', feel: m => m.feel[0].toUpperCase() + m.feel.slice(1), sign: m => signOf(m) || 'Season unknown', decade: m => Math.floor(m.y / 10) * 10 + 's' }[mode], by = new Map();
    for (const m of mems) { const n = key(m), k = low(n); by.has(k) ? by.get(k).ids.push(m.id) : by.set(k, { name: n, ids: [m.id] }); }
    return [...by.values()];
  }
  const near = (a, b) => {
    let s = a.who.filter(p => b.who.some(q => low(p) === low(q))).length * 3;
    if (a.where && low(a.where) === low(b.where)) s += 2;
    s += themesOf(a).filter(t => themesOf(b).includes(t)).length * .8;
    s += Math.min(2, (a.tags || []).filter(t => (b.tags || []).some(q => low(q) === low(t))).length) * 1.1;
    if (a.feel === b.feel) s += .5;
    return s + (Math.abs(a.y - b.y) < 3 ? .4 : 0);
  };
  // stars that name their constellation go there, along with any star tagged with that name; the rest find their own
  const named = new Map(); for (const m of mems) if (m.con) named.set(low(m.con), { name: m.con, con: true, ids: [] });
  const homeOf = m => m.con ? low(m.con) : (m.tags || []).map(low).find(t => named.has(t));
  const all = mems; mems = all.filter(m => { const k = named.size && homeOf(m); if (k) named.get(k).ids.push(m.id); return !k; });
  const S = mems.map(a => mems.map(b => near(a, b)));
  const sets = mems.map((_, i) => [i]);
  for (;;) {
    let best = 2, pair = null;
    for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
      let s = 0; for (const a of sets[i]) for (const b of sets[j]) s += S[a][b];
      s /= sets[i].length * sets[j].length;
      if (s >= best) { best = s + 1e-9; pair = [i, j]; }
    }
    if (!pair) break;
    sets[pair[0]].push(...sets.splice(pair[1], 1)[0]);
  }
  const used = new Set(named.keys());
  return [...named.values(), ...sets.map(set => {
    const g = set.map(i => mems[i]), half = Math.max(2, Math.ceil(g.length * .6));
    const pick = [top(g.flatMap(m => m.who), half), top(g.map(m => m.where), half), top(g.flatMap(m => m.tags || []), half), top(g.flatMap(themesOf), half), top(g.map(m => m.feel), half)].filter(x => x && !used.has(low(x)));
    const years = g.map(m => m.y), name = g.length < 2 ? g[0].t : pick[0] || `${Math.min(...years)} to ${Math.max(...years)}`;
    used.add(low(name));
    return { name: name[0].toUpperCase() + name.slice(1), ids: g.map(m => m.id) };
  })];
}
