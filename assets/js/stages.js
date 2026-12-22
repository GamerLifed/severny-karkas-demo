/* «Стройка в кадре»: четыре фото одного дома с одной точки, этап меняется при прокрутке или кнопкой.
   Внутри [data-stages]: button[data-stage] переключают этап; у остальных [data-stage] (фото, линейка, шаги) — класс is-on.
   Корню ставится data-active="N" для CSS.
   [data-step] — активен последний шаг, чей верх прошёл «линию»: кадр [data-frame] сбоку от текста (ПК) — середина экрана,
   кадр над текстом (телефон) — середина видимой части под кадром.
   Без JS видны фото первого этапа и текст всех этапов. */
(() => {
  document.documentElement.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-stages]').forEach(root => {
    const items = [...root.querySelectorAll('[data-stage]')];
    const steps = [...root.querySelectorAll('[data-step]')];
    const frame = root.querySelector('[data-frame]');

    const show = n => {
      items.forEach(el => {
        const on = Number(el.dataset.stage) === n;
        if (el.matches('button')) el.setAttribute('aria-pressed', String(on));
        else el.classList.toggle('is-on', on);
      });
      root.dataset.active = String(n);
    };

    items.filter(el => el.matches('button')).forEach(b => b.addEventListener('click', () => {
      const n = Number(b.dataset.stage);
      show(n);
      const step = steps.find(s => Number(s.dataset.step) === n);
      if (step) step.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }));

    show(1);
    if (!steps.length) return;

    let queued = false;
    const pick = () => {
      queued = false;
      const f = frame && frame.getBoundingClientRect();
      const stacked = f && f.right > steps[0].getBoundingClientRect().left + 1;
      const line = stacked ? f.bottom + (innerHeight - f.bottom) * 0.45 : innerHeight / 2;
      let n = Number(steps[0].dataset.step);
      steps.forEach(s => { if (s.getBoundingClientRect().top <= line) n = Number(s.dataset.step); });
      if (root.dataset.active !== String(n)) show(n);
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(pick); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    pick();
  });
})();
