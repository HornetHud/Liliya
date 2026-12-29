(() => {
  const root = document.getElementById('lilia');
  const get = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const toggle = get('.toggle');
  const nav = get('#menu');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('open', open);
  }
  toggle.addEventListener('click', () => {
    const opening = !nav.classList.contains('open');
    setMenu(opening);
    if (opening) nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  get('.mast').addEventListener('focusout', e => {
    if (e.relatedTarget && !get('.mast').contains(e.relatedTarget)) setMenu(false);
  });
  matchMedia('(max-width:850px)').addEventListener('change', () => setMenu(false));

  const slides = all('.gallery figure');
  let active = 0;
  function changeSlide(direction) {
    active = (active + direction + slides.length) % slides.length;
    slides.forEach((slide,i) => {
      slide.classList.toggle('current', i === active);
      slide.setAttribute('aria-hidden',i !== active);
    });
  }
  get('.next').onclick = () => changeSlide(1);
  get('.prev').onclick = () => changeSlide(-1);
  const gallery = get('.gallery');
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') changeSlide(1);
    if (e.key === 'ArrowLeft') changeSlide(-1);
  });
  let startX;
  gallery.onpointerdown = e => {
    if (e.pointerType === 'touch' && e.isPrimary) startX = e.clientX;
  };
  gallery.onpointercancel = () => {startX = undefined};
  gallery.onpointerup = e => {
    if (Math.abs(e.clientX - startX) > 48) changeSlide(e.clientX < startX ? 1 : -1);
    startX = undefined;
  };

  all('.questions button').forEach(button => {
    const box = get('#' + button.getAttribute('aria-controls'));
    button.onclick = () => {
      const open = box.hasAttribute('inert');
      box.toggleAttribute('inert', !open);
      button.setAttribute('aria-expanded', open);
    };
  });

  const dialog = get('dialog');
  const heading = get('#modal-heading');
  const details = get('.details');
  const mainForm = get('#contacts form');
  const cards = all('.service');
  const names = cards.map(card => card.querySelector('strong').textContent);
  names.forEach(name => mainForm.querySelector('select').add(new Option(name,name)));
  const form = mainForm.cloneNode(true);
  get('.panel').append(form);
  function openBooking(name = '') {
    details.hidden = true;
    form.hidden = false;
    heading.textContent = 'Запись на консультацию';
    form.querySelector('select').value = name;
    if (!dialog.open) dialog.showModal();
    form.querySelector('input').focus({preventScroll:true});
    dialog.scrollTop = 0;
  }
  all('[data-book]').forEach(button => button.onclick = () => openBooking());
  cards.forEach((card,i) => {
    card.onclick = () => {
      heading.textContent = names[i];
      form.hidden = true;
      details.hidden = false;
      details.querySelector('p').textContent = card.dataset.info;
      details.querySelector('button').onclick = () => openBooking(names[i]);
      dialog.showModal();
    };
  });
  get('.close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close() };
  dialog.addEventListener('close', () => form.reset());

  // No field names, storage or network submission, even for demo entries.
  for (const item of [mainForm,form]) {
    const [name,phone] = item.querySelectorAll('input');
    const status = item.querySelector('output');
    item.oninput = () => {
      status.textContent = '';
      name.setCustomValidity('');
      phone.setCustomValidity('');
    };
    item.onreset = item.oninput;
    item.onsubmit = e => {
      e.preventDefault();
      if (!/\p{L}/u.test(name.value)) name.setCustomValidity('Введите имя.');
      const number = phone.value.trim();
      if (!/^\+?[\d\s()\-]+$/.test(number) || !/^\d{10,15}$/.test(number.replace(/\D/g,''))) {
        phone.setCustomValidity('Введите от 10 до 15 цифр номера телефона.');
      }
      if (!item.reportValidity()) return;
      item.reset();
      status.textContent = 'Демо: заявка не отправлена';
      status.scrollIntoView({block:'nearest'});
    };
  }

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('waiting');
          observer.unobserve(entry.target);
        }
      });
    },{rootMargin:'0px 0px 40px'});
    all('.reveal').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('waiting');
        observer.observe(el);
      }
    });
  }
})();
