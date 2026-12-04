/* Калькулятор на странице цен: площадь × ставка комплектации + дополнительные работы, платежи по этапам.
   Проект из списка (или из адреса: ceny.html?project=ladoga) подставляет площадь и срок стройки.
   Итог расчёта попадает в форму заявки внизу страницы. */
(() => {
  const root = document.querySelector('[data-calc]');
  if (!root) return;
  const form = root.querySelector('[data-calc-form]');
  const project = form.querySelector('[data-calc-project]');
  const range = form.querySelector('[data-calc-area]');
  const num = form.querySelector('[data-calc-area-num]');
  const extras = [...form.querySelectorAll('input[name="extra"]')];
  const terrace = extras.find(x => x.value === 'terrace');
  const terraceNote = form.querySelector('[data-terrace-note]');
  const MIN = Number(range.min);
  const MAX = Number(range.max);

  const rub = n => Math.round(n).toLocaleString('ru-RU') + ' ₽';
  const plural = (n, one, few, many) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };
  const $ = sel => root.querySelector(sel);

  function render() {
    const area = Number(range.value);
    const pkg = form.querySelector('input[name="package"]:checked');
    const opt = project.selectedOptions[0];
    const chosen = extras.filter(x => x.checked && !x.disabled);
    const house = area * Number(pkg.dataset.rate);
    const total = house + chosen.reduce((sum, x) => sum + Number(x.dataset.price), 0);
    const weeks = opt.value ? Number(opt.dataset.weeks) : Math.round(8 + area / 20); // свой проект: срок по площади
    const name = opt.value ? opt.textContent.split(',')[0] : 'Свой проект';
    const summary = [name, `${area} м²`, pkg.dataset.name, ...chosen.map(x => x.dataset.label)].join(', ');

    $('[data-calc-total]').textContent = rub(total);
    $('[data-calc-mini]').textContent = rub(total);
    $('[data-calc-summary-text]').textContent = summary;
    $('[data-calc-house]').textContent = rub(house);
    extras.forEach(x => { $(`[data-calc-line="${x.value}"]`).hidden = !chosen.includes(x); });
    $('[data-calc-weeks]').textContent = `около ${weeks} ${plural(weeks, 'недели', 'недель', 'недель')}`;
    root.querySelectorAll('[data-calc-pay]').forEach(el => { el.textContent = rub(total * Number(el.dataset.calcPay) / 100); });
    range.setAttribute('aria-valuetext', `${area} ${plural(area, 'квадратный метр', 'квадратных метра', 'квадратных метров')}`);

    // Расчёт в форме заявки
    const line = `${summary} — ${rub(total)}`;
    document.querySelectorAll('[data-calc-input]').forEach(input => { input.value = line; });
    document.querySelectorAll('[data-calc-summary]').forEach(box => {
      const b = document.createElement('b');
      b.textContent = 'Ваш расчёт: ';
      box.replaceChildren(b, line);
      box.hidden = false;
    });
  }

  const setArea = (value, fromProject) => {
    const area = Math.min(MAX, Math.max(MIN, Math.round(value)));
    range.value = area;
    num.value = area;
    // площадь поменяли вручную — это уже свой проект
    if (!fromProject && project.value && Number(project.selectedOptions[0].dataset.area) !== area) {
      project.value = '';
      applyTerrace();
    }
  };

  // У «Пинеги» терраса уже в проекте и в цене — второй раз её не добавляем
  function applyTerrace() {
    const included = project.selectedOptions[0].hasAttribute('data-terrace');
    terrace.disabled = included;
    if (included) terrace.checked = false;
    terraceNote.hidden = !included;
  }

  function applyProject() {
    const opt = project.selectedOptions[0];
    if (opt.value) setArea(Number(opt.dataset.area), true);
    applyTerrace();
  }

  range.addEventListener('input', () => { setArea(range.value); render(); });
  num.addEventListener('input', () => {
    const v = Number(num.value);
    if (num.value !== '' && v >= MIN && v <= MAX) { setArea(v); render(); }
  });
  num.addEventListener('change', () => { setArea(Number(num.value) || MIN); render(); });
  project.addEventListener('change', () => { applyProject(); render(); });
  form.addEventListener('change', e => { if (e.target.name === 'package' || e.target.name === 'extra') render(); });
  form.addEventListener('submit', e => e.preventDefault()); // Enter в поле площади не перезагружает страницу

  const fromUrl = new URLSearchParams(location.search).get('project');
  if (fromUrl && [...project.options].some(o => o.value === fromUrl)) project.value = fromUrl;
  applyProject();
  render();
})();
