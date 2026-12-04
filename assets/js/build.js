/* «Дом по этапам»: при загрузке дом один раз собирается от фундамента до этапа data-start (по умолчанию последний),
   дальше этапы переключаются кнопками. data-sync="[data-stage]" — на широком экране этап меняется при прокрутке:
   дом показывает тот этап, текст которого сейчас в середине экрана («Технология»). */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-build]').forEach(fig => {
    const layers = fig.querySelectorAll('[data-layer]');
    const buttons = fig.querySelectorAll('.build__stage');
    const note = fig.querySelector('.build__note');
    const show = n => {
      layers.forEach(layer => layer.classList.toggle('is-off', Number(layer.dataset.layer) > n));
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === n)));
      if (note) note.innerHTML = buttons[n - 1].dataset.note;
    };
    let timer = null;

    const steps = fig.dataset.sync ? [...document.querySelectorAll(fig.dataset.sync)] : [];
    const wide = matchMedia('(min-width: 961px)');
    if (steps.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        if (!wide.matches) return;
        entries.forEach(e => { if (e.isIntersecting) { clearInterval(timer); show(Number(e.target.dataset.stage)); } });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(step => io.observe(step));
    }

    buttons.forEach((b, i) => b.addEventListener('click', () => {
      clearInterval(timer);
      if (note) note.setAttribute('aria-live', 'polite'); // озвучиваем только выбор пользователя
      show(i + 1);
      if (steps[i] && wide.matches) steps[i].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }));

    const last = steps.length && !wide.matches ? buttons.length : Number(fig.dataset.start) || buttons.length;
    if (reduced) { show(last); return; }
    let n = 1;
    show(n);
    if (n < last) timer = setInterval(() => { n += 1; show(n); if (n >= last) clearInterval(timer); }, 650);
  });
})();
