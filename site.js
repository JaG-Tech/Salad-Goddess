{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
  document.documentElement.classList.add('on');

  // Greeting uses the real day and time in Florida
  const now = o => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', ...o }).format(new Date());
  const hour = +now({ hour: 'numeric', hourCycle: 'h23' });
  $('#hi').textContent = `Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, happy ${now({ weekday: 'long' })}!`;

  // Bag: saved in this browser only. bag = { "item name": { n: quantity, p: price } }
  const KEY = 'salad-goddess-bag';
  let bag = {};
  try { bag = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const total = () => Object.values(bag).reduce((s, i) => s + i.n * i.p, 0);

  const draw = () => {
    const names = Object.keys(bag), count = names.reduce((s, k) => s + bag[k].n, 0);
    $$('[data-count]').forEach(e => e.textContent = count);
    $$('[data-total]').forEach(e => e.textContent = count ? money(total()) : '');
    $('#empty').hidden = count > 0;
    $('#pay').hidden = !count;
    $('#items').replaceChildren(...names.map(k => {
      const li = document.createElement('li'), name = document.createElement('div'), each = document.createElement('small');
      name.textContent = k; each.textContent = money(bag[k].p) + ' each'; name.append(each);
      const qty = document.createElement('div'); qty.className = 'qty';
      const step = (sign, d, word) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = sign; b.setAttribute('aria-label', `${word} ${k}`);
        b.onclick = () => { bag[k].n += d; if (bag[k].n < 1) delete bag[k]; save(); $('#close').focus(); };
        return b;
      };
      const n = document.createElement('span'); n.textContent = bag[k].n;
      qty.append(step('−', -1, 'Remove one'), n, step('+', 1, 'Add one'));
      const sum = document.createElement('b'); sum.textContent = money(bag[k].n * bag[k].p);
      li.append(name, qty, sum);
      return li;
    }));
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {} draw(); };

  let timer;
  const say = t => { const s = $('#say'); s.textContent = t; s.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => s.classList.remove('show'), 1800); };
  const add = (name, p) => { (bag[name] ??= { n: 0, p }).n++; save(); say('Added to your bag'); };

  $$('.card').forEach(c => $('.add', c).onclick = () => {
    const pick = $('input:checked', c);
    pick ? add(`${pick.dataset.label} ${c.dataset.name}`, +pick.value) : add(c.dataset.name, +c.dataset.price);
  });

  // The 10 piece has its own photo
  $$('input[name=wf]').forEach(i => i.onchange = () => $('img', i.closest('.card')).src = `images/wings-fries${i.dataset.label === '10pc' ? '-10' : ''}.webp`);

  const potato = $('#potato'), extra = $('#extra');
  const pPrice = () => 12 + (extra.checked ? 3 : 0);
  extra.onchange = () => $('#ptotal').textContent = money(pPrice());
  $('.add', potato).onclick = () => add(`${potato.dataset.name}, ${$('input[name=meat]:checked').dataset.label}${extra.checked ? ', extra meat' : ''}`, pPrice());

  const dlg = $('#bag');
  $$('[data-open-bag]').forEach(b => b.onclick = () => dlg.showModal());
  $('#close').onclick = () => dlg.close();
  dlg.onclick = e => { if (e.target === dlg && e.offsetX < 0) dlg.close(); };
  $('#copy').onclick = async () => {
    const text = Object.keys(bag).map(k => `${bag[k].n} x ${k}`).join('\n') + `\nTotal before tax: ${money(total())}`;
    try { await navigator.clipboard.writeText(text); $('#copy').textContent = 'Copied'; } catch { $('#copy').textContent = 'Copy did not work'; }
    setTimeout(() => $('#copy').textContent = 'Copy my order', 1800);
  };

  // Highlight the menu tab for the section on screen
  const tabs = $$('.tabs a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    tabs.forEach(t => {
      const on = t.hash === '#' + e.target.id;
      on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
      if (on) t.parentNode.scrollTo({ left: t.offsetLeft - 16 });
    });
  }), { rootMargin: '-35% 0px -60%' });
  tabs.forEach(t => spy.observe($(t.hash)));

  // The hero salad turns as you scroll
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    let busy = false;
    addEventListener('scroll', () => {
      if (busy || scrollY > 1200) return;
      busy = true;
      requestAnimationFrame(() => { $('#spin').style.transform = `rotate(${scrollY / 12}deg)`; busy = false; });
    }, { passive: true });
  }
  draw();
}
