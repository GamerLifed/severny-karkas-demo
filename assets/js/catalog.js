/* Каталог проектов: фильтр по площади, этажности и бюджету, сортировка. Без JS видны все карточки. */
(() => {
  const filters = document.querySelector('[data-filters]');
  const grid = document.querySelector('[data-catalog]');
  if (!filters || !grid) return;
  filters.hidden = false;

  const cards = [...grid.querySelectorAll('.project-card')];
  const count = document.querySelector('[data-count]');
  const empty = document.querySelector('[data-empty]');
  const barReset = document.querySelector('.catalog__bar [data-reset]');
  const sortBox = document.querySelector('[data-sort-box]');
  const sort = sortBox.querySelector('[data-sort]');
  sortBox.hidden = false;
  const state = { area: 'all', floors: 'all', price: 'all' };

  const inRange = (value, range) => {
    if (range === 'all') return true;
    const [min, max] = range.split('-').map(Number);
    return value >= min && value < max;
  };
  const word = n => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'проект';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'проекта';
    return 'проектов';
  };

  function apply() {
    let shown = 0;
    for (const card of cards) {
      const ok = inRange(Number(card.dataset.area), state.area)
        && (state.floors === 'all' || card.dataset.floors === state.floors)
        && inRange(Number(card.dataset.price), state.price);
      card.hidden = !ok;
      if (ok) shown += 1;
    }
    const [key, dir] = sort.value.split('-');
    const sign = dir === 'desc' ? -1 : 1;
    cards.slice()
      .sort((a, b) => sign * (Number(a.dataset[key]) - Number(b.dataset[key])))
      .forEach(card => grid.appendChild(card));

    count.textContent = shown === cards.length ? `${shown} ${word(shown)}`
      : shown ? `Показано ${shown} ${word(shown)} из ${cards.length}` : 'Ничего не найдено';
    empty.hidden = shown > 0;
    barReset.hidden = Object.values(state).every(v => v === 'all');
  }

  filters.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const group = chip.closest('[data-filter]');
    group.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    state[group.dataset.filter] = chip.dataset.value;
    apply();
  });
  sort.addEventListener('change', apply);
  document.querySelectorAll('[data-reset]').forEach(btn => btn.addEventListener('click', () => {
    Object.keys(state).forEach(k => { state[k] = 'all'; });
    filters.querySelectorAll('[data-filter]').forEach(group =>
      group.querySelectorAll('.chip').forEach((c, i) => c.setAttribute('aria-pressed', String(i === 0))));
    apply();
  }));
  apply();
})();
