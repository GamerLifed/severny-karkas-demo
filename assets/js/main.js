/* Общие сценарии сайта: мобильное меню, тема заявки, демо-формы (без отправки), уведомление о cookie. */
(() => {
  // Мобильное меню
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('site-nav');
  if (burger && nav) {
    const setOpen = open => {
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
    nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  }

  // Тема заявки: из ссылки с data-topic или из адреса страницы (?topic=dogovor)
  const setTopic = value => {
    document.querySelectorAll('select[name="topic"]').forEach(select => {
      if ([...select.options].some(o => o.value === value)) select.value = value;
    });
  };
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-topic]');
    if (link) setTopic(link.dataset.topic);
  });
  const urlTopic = new URLSearchParams(location.search).get('topic');
  if (urlTopic) setTopic(urlTopic);

  // Демо-формы: проверяем поля и показываем результат. На настоящем сайте — отправка на сервер (api/send.php).
  const PHONE_MIN_DIGITS = 10;
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    const phone = form.querySelector('input[type="tel"]');
    const consent = form.querySelector('input[name="consent"]');
    const setError = (input, message) => {
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      const box = document.getElementById(input.getAttribute('aria-describedby'));
      if (box) box.textContent = message;
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (form.elements.website && form.elements.website.value) return; // ловушка для ботов
      const phoneOk = phone.value.replace(/\D/g, '').length >= PHONE_MIN_DIGITS;
      setError(phone, phoneOk ? '' : 'Введите телефон, например +7 999 123-45-67');
      const consentOk = !consent || consent.checked;
      if (consent) setError(consent, consentOk ? '' : 'Отметьте согласие на обработку данных');
      if (!phoneOk || !consentOk) { form.querySelector('[aria-invalid="true"]').focus(); return; }
      form.classList.add('is-sent');
      const ok = form.querySelector('.form__ok');
      ok.hidden = false;
      ok.focus();
    });
  });

  // Уведомление о cookie (показываем один раз)
  const cookie = document.querySelector('[data-cookie]');
  if (cookie) {
    let accepted = false;
    try { accepted = localStorage.getItem('sk-cookie') === '1'; } catch (e) { /* хранилище недоступно */ }
    cookie.hidden = accepted;
    cookie.querySelector('[data-cookie-ok]').addEventListener('click', () => {
      cookie.hidden = true;
      try { localStorage.setItem('sk-cookie', '1'); } catch (e) { /* хранилище недоступно */ }
    });
  }
})();
