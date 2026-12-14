// Text below the illustration. It describes the kingdom, not the learning behind it.
(async () => {
  const data = window.KINGDOM_DATA;
  const key = document.body.dataset.kingdom;
  const k = data.kingdoms[key];
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);

  // Each file in additions/<kingdom>/ calls Kingdom.add once.
  const additions = [];
  window.Kingdom = { add: a => additions.push(a) };
  await Promise.all(k.additions.map(src => new Promise(done => {
    const script = Object.assign(document.createElement('script'), { src, onload: done, onerror: done });
    document.head.append(script);
  })));
  additions.sort((a, b) => a.date.localeCompare(b.date));

  // ?preview=scouts|siege|ruin|repelled|growing|thriving|finished shows a state without touching the data.
  // ?seed=123 repeats one visit.
  const growth = n => ({ growth: n, foes: undefined, done: false, changes: Array.from({ length: n }, (_, i) => ({ seed: Math.random() * 9999, size: 1 - .75 * i / Math.max(n, 12) })) });
  const preview = {
    scouts: { scouts: true, done: false, lastChange: 'scouts' },
    finished: { strength: 100, waves: 0, ...growth(20), done: true, streak: 0, population: 1920, happiness: 100, lastChange: 'completed' },
    siege: { strength: 55, waves: 3, population: 238, populationChange: -31, happiness: 31, happinessChange: -14, ...growth(3), lastChange: 'attacked' },
    ruin: { strength: 10, waves: 5, population: 96, populationChange: -14, happiness: 4, happinessChange: -8, ...growth(5), lastChange: 'attacked' },
    repelled: { strength: 85, waves: 0, repelled: 3, population: 262, populationChange: 24, happiness: 44, happinessChange: 8, ...growth(3), lastChange: 'repaired' },
    growing: { strength: 100, waves: 0, ...growth(5), streak: 6, population: 610, populationChange: 72, happiness: 82, happinessChange: 12, lastChange: 'grew' },
    thriving: { strength: 100, waves: 0, ...growth(Number(params.get('growth')) || 12), streak: 14, population: 1480, populationChange: 88, happiness: 97, happinessChange: 3, lastChange: 'grew' },
  }[params.get('preview')];
  const s = { ...k, ...(preview && { seed: Math.random() * 9999 }), ...preview };

  const day = iso => new Date(iso + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  let headline, why;
  if (s.waves) {
    headline = s.strength < 40 ? 'The castle is falling' : 'The castle is under attack';
    why = 'Attackers came while you were away. Learning something here will help, though nobody can say how.';
  } else if (s.scouts) {
    headline = 'Enemy scouts are on the ridge';
    why = 'Someone noticed that the last weekly ping went unanswered. Nothing has happened yet.';
  } else if (s.strength < 100) {
    headline = 'The castle is scarred but standing';
    why = 'The attackers are gone, but the damage is still here.';
  } else if (s.done && s.lastChange !== 'grew') {
    headline = 'The castle stands strong';
    why = 'You finished this syllabus, so nothing can damage this kingdom any more. It still changes whenever you learn something new.';
  } else if (s.lastChange === 'grew') {
    headline = 'The kingdom is growing';
    why = 'Something you learned left its mark here.';
  } else if (!k.history.length && !preview) {
    headline = 'A small castle, waiting for you';
    why = "You haven't logged a session on this syllabus yet. What the first one brings is anyone's guess.";
  } else {
    headline = 'The kingdom is at peace';
    why = 'The castle is whole and nobody is attacking. Whatever you learn next will change something.';
  }
  if (data.pingWaitingSince && !preview) why += ` A study ping has been waiting since ${day(data.pingWaitingSince)}.`;

  $('headline').textContent = (preview ? 'Preview: ' : '') + headline;
  $('why').textContent = why;
  $('scene').setAttribute('aria-label', `An animated fantasy castle. ${headline}. The castle is ${s.strength}% intact${s.waves ? `, facing ${plural(s.waves, 'wave')} of attackers` : ''}.`);
  for (const a of document.querySelectorAll('nav a')) if (a.getAttribute('href') === key + '.html') a.setAttribute('aria-current', 'page');

  const showing = additions.filter(a => !a.when || a.when(s));
  const newest = showing[showing.length - 1];
  if (newest) {
    $('found').textContent = newest.found;
    $('discovery').hidden = false;
  }

  const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text, className: cls || '' });
  const signed = n => n ? `${n > 0 ? '+' : '−'}${Math.abs(n)}` : '';
  const mood = ['Despairing', 'Anxious', 'Uneasy', 'Content', 'Cheerful', 'Jubilant'][Math.min(5, Math.floor(s.happiness / 17))];
  const castle = s.strength === 100 ? 'Whole' : s.strength >= 70 ? 'Damaged' : s.strength >= 40 ? 'Badly damaged' : 'In ruins';
  const threat = s.waves ? `${plural(s.waves, 'wave')} of attackers` : s.scouts ? 'Scouts on the ridge' : s.done ? 'None, the castle is secure' : 'None';

  const visit = Number(params.get('seed')) || Math.random() * 9999;
  const scene = startScene($('scene'), key, s, additions.slice(-12), visit);

  // Every visible change is its own event: what the log did to the picture, and each invented drawing.
  const days = new Map();
  const log = (date, text, cls) => {
    if (!days.has(date)) days.set(date, []);
    const item = el('li', text, cls);
    days.get(date).push(item);
    return item;
  };
  if (!preview) {
    for (const h of scene.describe(k.history)) {
      h.bad.forEach(text => log(h.date, text, 'bad'));
      h.good.forEach(text => log(h.date, text, 'good'));
    }
    for (const a of additions) {
      const item = log(a.date, a.found, 'good');
      if (a !== newest) continue;
      item.textContent = 'Something new appeared. Can you find it in the picture?'; // told once the learner opens it above
      $('discovery').addEventListener('toggle', () => { item.textContent = a.found; }, { once: true });
    }
  }
  for (const [date, items] of [...days].sort(([a], [b]) => b.localeCompare(a))) {
    const entry = el('li', '', 'entry'), list = el('ul', '');
    list.append(...items);
    entry.append(el('h3', day(date)), list);
    $('history').append(entry);
  }
  if (!days.size) $('history').replaceWith(el('p', preview ? 'This is a preview, so nothing is logged.' : 'Nothing has happened here yet.'));

  const row = (name, value, change) => {
    const dd = el('dd', value);
    if (change) dd.append(' ', el('span', signed(change), change > 0 ? 'good' : 'bad'));
    $('state').append(el('dt', name), dd);
  };
  row('Population', s.population.toLocaleString('en-GB'), s.populationChange);
  row('Happiness', `${s.happiness}% · ${mood}`, s.happinessChange);
  row('Castle', s.strength === 100 ? castle : `${castle}, ${s.strength}% standing`);
  row('Threat', threat);
  row('Built so far', scene.built.length ? scene.built.join(', ') : 'The first castle');
})();
