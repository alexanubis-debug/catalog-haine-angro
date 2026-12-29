// Programul magazinului, sub antet și în meniu, în română și engleză.
// Pentru o zi specială se adaugă data în `special`: null = închis, [7, 12] = alt interval.
(() => {
  const weekly = [null, [7, 14], [7, 14], [7, 14], [7, 14], [7, 14], [7, 14]]; // duminică … sâmbătă
  const special = {'2026-12-31': null, '2027-01-01': null, '2027-01-02': null, '2027-01-03': null};
  const holidayUntil = '2027-01-05'; // până la această dată se arată programul de sărbători
  const en = document.documentElement.lang === 'en';
  const say = (ro, english) => en ? english : ro;
  const DAY = 86400000;
  const pad = hour => String(hour).padStart(2, '0') + ':00';
  // Ora din București, indiferent de telefonul clientului și de ora de vară.
  const clock = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Bucharest', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit'});
  function local() {
    const part = Object.fromEntries(clock.formatToParts(new Date()).map(({type, value}) => [type, value]));
    return {date: `${part.year}-${part.month}-${part.day}`, hour: Number(part.hour)};
  }
  const hoursOn = date => date in special ? special[date] : weekly[new Date(date).getUTCDay()];
  const plus = (date, days) => new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
  const name = (date, options) => new Intl.DateTimeFormat(en ? 'en-GB' : 'ro-RO', {timeZone: 'UTC', ...options}).format(new Date(date));
  function shopStatus({date, hour}) {
    const today = hoursOn(date);
    if (today && hour >= today[0] && hour < today[1]) return {open: true, next: say('Până la ', 'Until ') + pad(today[1])};
    for (let days = today && hour < today[0] ? 0 : 1; days < 15; days++) {
      const day = plus(date, days), hours = hoursOn(day);
      if (!hours) continue;
      const when = days === 0 ? say('azi', 'today') : days === 1 ? say('mâine', 'tomorrow')
        : days === 2 ? say('', 'on ') + name(day, {weekday: 'long'}) : say('pe ', 'on ') + name(day, {day: 'numeric', month: 'long'});
      return {open: false, next: say(`Deschidem ${when} la `, `Opens ${when} at `) + pad(hours[0])};
    }
    return {open: false, next: ''};
  }
  const closed = say('Închis', 'Closed');
  const rows = list => list.map(([day, hours]) => `<dt>${day}</dt><dd${hours ? '' : ' class="closed"'}>${hours || closed}</dd>`).join('');
  const make = () => {
    const box = document.createElement('details');
    box.className = 'holiday-hours';
    box.innerHTML = `<summary><span class="hours-now"><i aria-hidden="true"></i><strong></strong> <span class="hours-next"></span></span><span class="hours-more"></span></summary>
      <div><p>${say('Magazin', 'Store:')} AJ Paris · Dragonul Roșu</p><dl></dl></div>`;
    return box;
  };
  const boxes = [make(), make()];
  const update = () => {
    const now = local(), status = shopStatus(now), holiday = now.date < holidayUntil;
    for (const box of boxes) {
      box.classList.toggle('is-open', status.open);
      box.classList.toggle('is-regular', !holiday);
      box.querySelector('strong').textContent = status.open ? say('Deschis acum', 'Open now') : say('Închis acum', 'Closed now');
      box.querySelector('.hours-next').textContent = status.next;
      box.querySelector('.hours-more').textContent = !holiday ? say('Luni–sâmbătă 07:00–14:00', 'Monday–Saturday 07:00–14:00')
        : say('Program de sărbători', 'Holiday opening hours') + (now.date < '2026-12-31' ? say(' · Închis 31 dec. – 3 ian.', ' · Closed 31 Dec – 3 Jan') : '');
      const list = rows(holiday
        ? [[say('28–30 decembrie', '28–30 December'), '07:00–14:00'], [say('31 dec. – 3 ian.', '31 Dec – 3 Jan'), ''], [say('Din 4 ianuarie: luni–sâmbătă', 'From 4 January: Monday–Saturday'), '07:00–14:00']]
        : [[say('Luni–sâmbătă', 'Monday–Saturday'), '07:00–14:00'], [say('Duminică', 'Sunday'), '']]);
      const table = box.querySelector('dl');
      if (table.dataset.list !== String(holiday)) { table.dataset.list = String(holiday); table.innerHTML = list; }
    }
  };
  update();
  setInterval(update, 60000);
  window.addEventListener('pageshow', update);
  document.querySelector('.site-header').after(boxes[0]);
  document.addEventListener('DOMContentLoaded', () => document.querySelector('#menuDialog #categories').before(boxes[1]), {once: true});
})();
