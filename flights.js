// Flights page: one card per flight. Pick who is on it, then add a screenshot of the confirmation
// or enter the details. Everything goes to the guest CRM (photos first, then the flight record);
// a flight with an arrival date is also copied to the Google Form as before.
(() => {
  const form = document.querySelector('.flights-form');
  if (!form) return;
  const host = document.getElementById('flight-cards');
  const addBtn = document.getElementById('flight-add');
  const cards = [];
  let household = null; // names from the welcome code, when known
  let counter = 0;

  const DETAIL_FIELDS = [
    ['arrAirline', 'Airline', 'text', 'arr'], ['arrFlight', 'Flight number', 'text', 'arr'],
    ['arrDate', 'Date', 'date', 'arr'], ['arrTime', 'Time', 'time', 'arr'],
    ['depAirline', 'Airline', 'text', 'dep'], ['depFlight', 'Flight number', 'text', 'dep'],
    ['depDate', 'Date', 'date', 'dep'], ['depTime', 'Time', 'time', 'dep'],
  ];

  const fieldHtml = (id, key, label, type) => `
    <div class="field">
      <label for="${id}-${key}">${label}</label>
      <input id="${id}-${key}" data-k="${key}" type="${type}"${type === 'text' ? ' maxlength="30" autocomplete="off"' : ''}>
    </div>`;

  // Airline picker: a listbox with logos (a native select can't show images). The chosen name goes
  // into a hidden input with data-k, so the CRM and Google Form still get the airline name.
  const AIRLINES = [
    ['AA', 'American Airlines'], ['DL', 'Delta'], ['UA', 'United'], ['WN', 'Southwest'], ['B6', 'JetBlue'],
    ['AS', 'Alaska Airlines'], ['NK', 'Spirit'], ['F9', 'Frontier'], ['SY', 'Sun Country'],
    ['AM', 'Aeromexico'], ['AC', 'Air Canada'], ['AF', 'Air France'], ['TS', 'Air Transat'], ['AV', 'Avianca'],
    ['BA', 'British Airways'], ['DE', 'Condor'], ['CM', 'Copa Airlines'], ['EK', 'Emirates'], ['IB', 'Iberia'],
    ['KL', 'KLM'], ['LH', 'Lufthansa'], ['VS', 'Virgin Atlantic'], ['VB', 'Viva Aerobus'], ['Y4', 'Volaris'], ['WS', 'WestJet'],
  ];
  const HAS_LOGO = new Set(AIRLINES.map(a => a[0])); // every listed airline has images/airlines/<code>.png
  const logoHtml = code => HAS_LOGO.has(code)
    ? `<img src="images/airlines/${code}.png" alt="" width="28" height="28" loading="lazy">`
    : `<span class="al-dot" aria-hidden="true">${code}</span>`;
  const airlineHtml = (id, key) => {
    const base = `${id}-${key}`;
    return `
    <div class="field">
      <label id="${base}-lbl" for="${base}-btn">Airline</label>
      <div class="al-select" data-al>
        <input type="hidden" data-k="${key}">
        <button type="button" class="al-btn" id="${base}-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="${base}-list" aria-labelledby="${base}-lbl ${base}-btn">
          <span class="al-val"><span class="al-ph">Select airline</span></span>
          <span class="al-caret" aria-hidden="true"></span>
        </button>
        <ul class="al-list" id="${base}-list" role="listbox" tabindex="-1" aria-labelledby="${base}-lbl" hidden>
          ${AIRLINES.map(([code, name], i) => `<li role="option" id="${base}-o${i}" data-v="${name}" aria-selected="false">${logoHtml(code)}<span>${name}</span></li>`).join('')}
          <li role="option" id="${base}-other" data-v="" data-other aria-selected="false"><span class="al-dot" aria-hidden="true">+</span><span>Other</span></li>
        </ul>
        <input type="text" class="al-other" aria-label="Airline name" placeholder="Airline name" maxlength="30" autocomplete="off" hidden>
      </div>
    </div>`;
  };

  let openSelect = null;
  function closeSelect(focusBtn) {
    if (!openSelect) return;
    const { btn, list } = openSelect;
    list.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    list.removeAttribute('aria-activedescendant');
    if (focusBtn) btn.focus();
    openSelect = null;
  }
  document.addEventListener('pointerdown', e => {
    if (openSelect && !openSelect.root.contains(e.target)) closeSelect(false);
  });

  function initAirline(root) {
    const btn = root.querySelector('.al-btn');
    const list = root.querySelector('.al-list');
    const value = root.querySelector('input[type=hidden]');
    const other = root.querySelector('.al-other');
    const opts = [...list.querySelectorAll('[role=option]')];
    let active = -1;
    const setActive = i => {
      opts.forEach(o => o.classList.remove('is-active'));
      active = Math.max(0, Math.min(opts.length - 1, i));
      const o = opts[active];
      o.classList.add('is-active');
      list.setAttribute('aria-activedescendant', o.id);
      o.scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
      if (openSelect && openSelect.root !== root) closeSelect(false);
      list.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      openSelect = { root, btn, list };
      const cur = opts.findIndex(o => o.getAttribute('aria-selected') === 'true');
      list.focus({ preventScroll: true });
      setActive(cur >= 0 ? cur : 0);
    };
    const choose = o => {
      opts.forEach(x => x.setAttribute('aria-selected', String(x === o)));
      const isOther = o.hasAttribute('data-other');
      btn.querySelector('.al-val').innerHTML = o.innerHTML;
      other.hidden = !isOther;
      value.value = isOther ? other.value.trim() : o.dataset.v;
      closeSelect(!isOther);
      if (isOther) other.focus();
      root.dispatchEvent(new Event('change', { bubbles: true }));
    };
    other.addEventListener('input', () => { value.value = other.value.trim(); });
    btn.addEventListener('click', () => (list.hidden ? open() : closeSelect(true)));
    btn.addEventListener('keydown', e => {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
    });
    list.addEventListener('click', e => {
      const o = e.target.closest('[role=option]');
      if (o) choose(o);
    });
    let typed = '', typedAt = 0;
    list.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(opts.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (active >= 0) choose(opts[active]); }
      else if (e.key === 'Escape') { e.preventDefault(); closeSelect(true); }
      else if (e.key === 'Tab') { closeSelect(false); }
      else if (e.key.length === 1 && /\S/.test(e.key)) {
        const now = Date.now();
        typed = (now - typedAt > 700 ? '' : typed) + e.key.toLowerCase();
        typedAt = now;
        const i = opts.findIndex(o => o.textContent.trim().toLowerCase().startsWith(typed));
        if (i >= 0) setActive(i);
      }
    });
  }

  function buildCard() {
    const n = ++counter;
    const id = `fl${n}`;
    const el = document.createElement('section');
    el.className = 'flight-card';
    el.setAttribute('aria-label', 'Flight');
    el.innerHTML = `
      <div class="flight-head">
        <h2 class="flight-title"></h2>
        <button type="button" class="flight-remove" hidden>Remove</button>
      </div>
      <div class="rsvp-card-section">
        <p class="eyebrow">Who’s on this flight</p>
        <div class="pills" data-who></div>
        <div class="field flight-who-type" hidden>
          <label for="${id}-names">Names</label>
          <input id="${id}-names" type="text" data-typed autocomplete="off" placeholder="Separate names with commas">
        </div>
        <p class="rsvp-who-miss" data-miss-who hidden>Select at least one person.</p>
      </div>
      <div class="rsvp-card-section">
        <p class="eyebrow">Confirmation</p>
        <label class="rsvp-photo-drop" for="${id}-file">
          <input id="${id}-file" type="file" accept="image/*,.heic,.heif" multiple>
          <span class="rsvp-photo-action">Upload a screenshot</span>
          <span class="rsvp-photo-name" hidden></span>
        </label>
        <ul class="rsvp-photo-thumbs" hidden aria-label="Screenshots you’ve added"></ul>
        <p class="rsvp-photo-error" role="alert" hidden></p>
        <details class="flight-details">
          <summary>Enter details instead</summary>
          <div class="flight-details-body">
            <p class="eyebrow">Arrival</p>
            <div class="flight-row">${DETAIL_FIELDS.filter(f => f[3] === 'arr').slice(0, 2).map(f => f[0].endsWith('Airline') ? airlineHtml(id, f[0]) : fieldHtml(id, ...f)).join('')}</div>
            <div class="flight-row">${DETAIL_FIELDS.filter(f => f[3] === 'arr').slice(2).map(f => fieldHtml(id, ...f)).join('')}</div>
            <p class="eyebrow">Departure (optional)</p>
            <div class="flight-row">${DETAIL_FIELDS.filter(f => f[3] === 'dep').slice(0, 2).map(f => f[0].endsWith('Airline') ? airlineHtml(id, f[0]) : fieldHtml(id, ...f)).join('')}</div>
            <div class="flight-row">${DETAIL_FIELDS.filter(f => f[3] === 'dep').slice(2).map(f => fieldHtml(id, ...f)).join('')}</div>
            <div class="field">
              <label for="${id}-notes">Notes</label>
              <textarea id="${id}-notes" data-k="notes" rows="2" maxlength="300"></textarea>
            </div>
          </div>
        </details>
        <p class="rsvp-who-miss" data-miss-content hidden>Add a screenshot or enter details.</p>
      </div>`;
    const input = el.querySelector(`#${id}-file`);
    const drop = input.closest('.rsvp-photo-drop');
    const picker = makePhotoPicker({
      input,
      thumbs: el.querySelector('.rsvp-photo-thumbs'),
      nameEl: drop.querySelector('.rsvp-photo-name'),
      actionEl: drop.querySelector('.rsvp-photo-action'),
      errorEl: el.querySelector('.rsvp-photo-error'),
    }, { addLabel: 'Upload a screenshot', moreLabel: 'Add another screenshot', noun: 'screenshot' });
    el.querySelectorAll('[data-al]').forEach(initAirline);
    const card = { el, id, picker, flightId: newFlightId(), done: false };
    el.querySelector('.flight-remove').addEventListener('click', () => removeCard(card));
    el.addEventListener('input', () => clearMiss(card));
    el.addEventListener('change', e => {
      clearMiss(card);
      if (e.target.closest('[data-who]')) refreshWho(card);
    });
    cards.push(card);
    renderWho(card);
    host.appendChild(el);
    retitle();
    syncAddLink();
    return card;
  }

  const newFlightId = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function retitle() {
    cards.forEach((c, i) => {
      c.el.querySelector('.flight-title').textContent = `Flight ${i + 1}`;
      c.el.querySelector('.flight-remove').hidden = cards.length < 2;
    });
  }

  function removeCard(card) {
    card.picker.items.forEach(p => URL.revokeObjectURL(p.url));
    cards.splice(cards.indexOf(card), 1);
    card.el.remove();
    retitle();
    refreshWho();
  }

  function clearMiss(card) {
    card.el.querySelectorAll('[data-miss-who], [data-miss-content]').forEach(p => { p.hidden = true; });
  }

  // A person can be on one flight only: chips checked on one card are left off every other card.
  const checkedOn = card => [...card.el.querySelectorAll('[data-who] input:checked')].map(i => i.value);

  function renderWho(card) {
    const pills = card.el.querySelector('[data-who]');
    const typed = card.el.querySelector('.flight-who-type');
    const checked = new Set(checkedOn(card));
    const taken = new Set(cards.filter(c => c !== card).flatMap(checkedOn));
    pills.replaceChildren();
    if (household && household.length) {
      typed.hidden = true;
      const open = household.filter(name => !taken.has(name));
      open.forEach(name => {
        const label = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.value = name;
        box.checked = checked.has(name) || (household.length === 1 && !card.preselected);
        const span = document.createElement('span');
        span.textContent = name;
        label.append(box, span);
        pills.appendChild(label);
      });
      if (household.length === 1) card.preselected = true;
    }
  }

  // With everyone in the household on a flight there is no one left for another card, so the link hides.
  function syncAddLink() {
    const wrap = addBtn.closest('.flight-add-wrap') || addBtn;
    const assigned = new Set(cards.flatMap(checkedOn));
    wrap.hidden = !!(household && household.length && household.every(n => assigned.has(n)));
  }

  const refreshWho = except => { cards.forEach(c => { if (c !== except) renderWho(c); }); syncAddLink(); };

  const namesOf = card => {
    const boxes = [...card.el.querySelectorAll('[data-who] input:checked')].map(i => i.value);
    if (boxes.length) return boxes;
    const typed = card.el.querySelector('[data-typed]');
    if (typed && !card.el.querySelector('.flight-who-type').hidden) {
      return typed.value.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
    }
    return [];
  };

  const detailsOf = card => {
    const d = {};
    card.el.querySelectorAll('.flight-details [data-k]').forEach(i => {
      const v = i.value.trim();
      if (v) d[i.dataset.k] = v;
    });
    return d;
  };

  const isEmpty = card => !namesOf(card).length && !card.picker.items.length && !Object.keys(detailsOf(card)).length;

  // Typed names are the fallback when the guest's household is not known (no link or welcome name).
  function enableTyped() {
    if (household && household.length) return;
    cards.forEach(c => { c.el.querySelector('.flight-who-type').hidden = false; });
  }
  setTimeout(enableTyped, 800);

  document.addEventListener('guest-ready', e => {
    household = (e.detail.g.guests || []).filter(Boolean);
    cards.forEach(c => renderWho(c));
    syncAddLink();
  });
  if (window.__guestInfo) household = (window.__guestInfo.g.guests || []).filter(Boolean);

  addBtn.addEventListener('click', () => {
    const card = buildCard();
    if (!household || !household.length) card.el.querySelector('.flight-who-type').hidden = false;
    card.el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });

  function postGoogleForm(card, names, d, code) {
    const url = form.dataset.gform;
    if (!url || !d.arrDate) return; // the Google Form requires an arrival date
    const fd = new FormData();
    fd.append('entry.1810437650', code);
    fd.append('entry.1045709083', names.join(', '));
    fd.append('entry.869553766', String(names.length));
    fd.append('entry.1986868511', d.arrDate);
    if (d.arrTime) fd.append('entry.1370818322', d.arrTime);
    if (d.arrAirline) fd.append('entry.260267654', d.arrAirline);
    if (d.arrFlight) fd.append('entry.2020759817', d.arrFlight);
    if (d.depDate) fd.append('entry.611286335', d.depDate);
    if (d.depTime) fd.append('entry.1732278734', d.depTime);
    const dep = [d.depAirline, d.depFlight].filter(Boolean).join(' ');
    if (dep) fd.append('entry.835401583', dep);
    if (d.notes) fd.append('entry.1706045833', d.notes);
    // ponytail: Google Forms answers with an opaque no-cors response, so this is fire and forget.
    fetch(url, { method: 'POST', mode: 'no-cors', body: fd }).catch(() => {});
  }

  async function postFlight(card, names, d, code, label) {
    const res = await fetch(`${CRM_BASE}/api/flights`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code, flightId: card.flightId, label, names, details: d }),
    });
    if (!res.ok) throw new Error(String(res.status));
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const error = form.querySelector('.form-error');
    const fallback = form.querySelector('.form-fallback');
    fallback.hidden = true;
    let todo = cards.filter(c => !c.done);
    const live = todo.filter(c => !isEmpty(c));
    if (live.length) todo = live;
    let bad = null;
    todo.forEach(c => {
      c.el.querySelectorAll('[data-miss-who], [data-miss-content]').forEach(p => { p.hidden = true; });
      const noWho = namesOf(c).length === 0;
      const noContent = !c.picker.items.length && !Object.keys(detailsOf(c)).length;
      if (noWho) c.el.querySelector('[data-miss-who]').hidden = false;
      if (noContent) c.el.querySelector('[data-miss-content]').hidden = false;
      if ((noWho || noContent) && !bad) bad = c;
    });
    error.hidden = !bad;
    if (bad) { bad.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (!todo.length) return;

    const button = form.querySelector('button[type=submit]');
    const original = button.dataset.label || button.textContent;
    button.disabled = true;
    const code = form.querySelector('input[data-code]').value || localStorage.getItem('g') || '';
    for (const c of todo) {
      const label = c.el.querySelector('.flight-title').textContent;
      const names = namesOf(c);
      const d = detailsOf(c);
      button.textContent = `Sending ${label}…`;
      try {
        for (const p of c.picker.items.filter(p => !p.sent)) {
          const problem = await uploadGuestPhoto(p.file, { code, names: names.join(', '), kind: 'flight', flightId: c.flightId });
          if (problem) { c.picker.showError(problem); throw new Error('photo'); }
          p.sent = true;
        }
        await postFlight(c, names, d, code, label);
        postGoogleForm(c, names, d, code);
        c.done = true;
      } catch (err) {
        if (err.message !== 'photo') fallback.hidden = false;
        c.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        button.disabled = false;
        button.textContent = original;
        return;
      }
    }
    form.hidden = true;
    const thanks = document.querySelector('.rsvp-thanks');
    thanks.hidden = false;
    thanks.scrollIntoView({ block: 'center' });
  });

  buildCard();
  syncAddLink();
})();
