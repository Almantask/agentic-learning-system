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

  // ?preview=scouts|siege|ruin|repelled|growing|thriving shows a state without touching the data.
  // ?seed=123 repeats one visit.
  const growth = n => ({ growth: n, growthSeeds: Array.from({ length: n }, () => Math.random() * 9999) });
  const preview = {
    scouts: { scouts: true, lastChange: 'scouts' },
    siege: { strength: 55, waves: 3, population: 238, populationChange: -31, happiness: 31, happinessChange: -14, ...growth(3), lastChange: 'attacked' },
    ruin: { strength: 10, waves: 5, population: 96, populationChange: -14, happiness: 4, happinessChange: -8, ...growth(5), lastChange: 'attacked' },
    repelled: { strength: 85, waves: 0, repelled: 3, population: 262, populationChange: 24, happiness: 44, happinessChange: 8, ...growth(3), lastChange: 'repaired' },
    growing: { strength: 100, waves: 0, ...growth(5), streak: 6, population: 610, populationChange: 72, happiness: 82, happinessChange: 12, lastChange: 'grew' },
    thriving: { strength: 100, waves: 0, ...growth(Number(params.get('growth')) || 12), streak: 14, population: 1480, populationChange: 88, happiness: 97, happinessChange: 3, lastChange: 'grew' },
  }[params.get('preview')];
  const s = { ...k, ...(preview && { seed: Math.random() * 9999 }), ...preview };

  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const day = iso => new Date(iso + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  let headline, why;
  if (s.waves) {
    headline = s.strength < 40 ? 'The castle is falling' : 'The castle is under attack';
    why = 'You missed at least two weekly pings in a row, so attackers came and the walls are breaking. One session on this syllabus drives them off and starts repairs.';
  } else if (s.scouts) {
    headline = 'Enemy scouts are on the ridge';
    why = 'You missed the last weekly ping. Nothing new is damaged yet. Missing the next one starts an attack, and a session on any syllabus prevents it.';
  } else if (s.strength < 100) {
    headline = 'The walls are being rebuilt';
    why = 'Your last session drove off the attackers. Each further session on this syllabus repairs more of the damage.';
  } else if (s.lastChange === 'grew') {
    headline = 'The kingdom is growing';
    why = `You've had ${plural(s.streak, 'successful session')} in a row here, so builders are at work. The kingdom can grow once a week while the run lasts.`;
  } else if (s.lastChange === 'proven') {
    headline = 'The kingdom is growing';
    why = 'You finished a syllabus module, and the kingdom changed with it.';
  } else if (!k.history.length && !preview) {
    headline = 'A small castle, waiting for you';
    why = "You haven't logged a session on this syllabus yet. Two successful sessions in a row will make the kingdom grow.";
  } else {
    headline = 'The kingdom is at peace';
    why = 'The castle is whole and nobody is attacking. Keep a run of successful sessions going and it will grow.';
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
  const threat = s.waves ? `${plural(s.waves, 'wave')} of attackers` : s.scouts ? 'Scouts on the ridge' : 'None';

  const events = {
    grew: 'The kingdom grew', proven: 'The kingdom changed', studied: 'A peaceful stretch', repaired: 'The walls were repaired',
    scouts: 'Enemy scouts appeared', attacked: 'The kingdom was attacked',
  };
  $('history').append(...k.history.map(h => {
    const item = el('li', '', 'entry');
    item.append(el('h3', h.repelled ? 'The attackers were driven off' : events[h.kind]), el('p', day(h.date), 'meta'));
    if (h.people) item.append(el('p', h.people > 0 ? `${h.people} people moved in.` : `${-h.people} people fled.`, h.people > 0 ? 'good' : 'bad'));
    return item;
  }));
  if (!k.history.length) $('history').replaceWith(el('p', 'Nothing has happened here yet.'));

  const visit = Number(params.get('seed')) || Math.random() * 9999;
  const scene = startScene($('scene'), key, s, additions.slice(-12), visit);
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
