const nav = document.querySelector('.nav');

function relLum(r, g, b) {
  const f = c => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const L_LIGHT = relLum(236, 230, 214), L_MUTED = relLum(107, 93, 85); // #ece6d6, --muted
// Dark bar: WCAG luminance under ~0.45, and only when the light ink actually reads better.
const navIsDark = (r, g, b) => {
  const L = relLum(r, g, b);
  return L < 0.45 && contrast(L_LIGHT, L) > contrast(L_MUTED, L);
};
console.assert(
  navIsDark(0x3c, 0x47, 0x37) && navIsDark(0xbe, 0x64, 0x44) && navIsDark(0xd2, 0x72, 0x52) && navIsDark(0x2f, 0x6f, 0x6a)
  && navIsDark(0x64, 0x67, 0x40)
  && !navIsDark(0xf2, 0xdf, 0xc1) && !navIsDark(0xce, 0xa8, 0x7c) && !navIsDark(0xab, 0xc2, 0xd9),
  'nav contrast');

// Scroll-spy: highlight the menu item for the section under the reader.
// ponytail: "under the reader" = last section whose top has passed 40% of the viewport;
// nothing is highlighted at the top of the page (the hero has no menu item).
const spied = [...(nav ? nav.querySelectorAll('a[href^="#"]') : [])]
  .map(a => ({ a, el: document.querySelector(a.hash) }))
  .filter(x => x.el);

// Reads layout only; spyApply() writes. site.js batches both into one animation frame per scroll tick.
function spyRead() {
  const line = innerHeight * 0.4;
  let current = null;
  for (const x of spied) if (x.el.getBoundingClientRect().top <= line) current = x;
  return current;
}
let spyShown;
function spyApply(current) {
  if (current === spyShown) return;
  spyShown = current;
  for (const x of spied) {
    if (x === current) x.a.setAttribute('aria-current', 'true');
    else x.a.removeAttribute('aria-current');
  }
}

if (nav) {
  spyApply(spyRead());

  // ponytail: one point, centre, 1px under the bar. Walk parents for the first solid
  // backgroundColor — offsetParent would skip unpositioned bands. A card or photo
  // keeps its own fill, so use the section behind it. Misses background-image / shadow-only fills.
  let navSample = '';
  const paintNav = () => {
    if (nav.classList.contains('open')) return;
    const homeHero = document.querySelector('.photo-hero-home .mock-hero');
    if (homeHero) {
      const over = homeHero.getBoundingClientRect().bottom > nav.getBoundingClientRect().bottom + 1;
      nav.classList.toggle('nav-over-hero', over);
      if (over) {
        nav.classList.add('nav-on-dark');
        navSample = 'over-hero';
        return;
      }
    }
    let el = document.elementFromPoint(innerWidth / 2, nav.getBoundingClientRect().bottom + 1);
    if (!el || el.closest('section.welcome')) return;
    if (el.closest('.nav')) { nav.classList.remove('nav-on-dark'); navSample = ''; return; }
    const band = el.closest('section');
    if (band && el !== band && el.closest('img, picture, figure, .event-card')) el = band;
    while (el && el !== document.documentElement) {
      const raw = getComputedStyle(el).backgroundColor;
      const m = raw && raw.match(/[\d.]+/g);
      if (m && m.length >= 3 && (m.length === 3 || +m[3] > 0.99)) {
        const dark = navIsDark(+m[0], +m[1], +m[2]);
        const key = raw + dark;
        if (key !== navSample) {
          navSample = key;
          nav.style.setProperty('--nav-bg', raw);
          nav.classList.toggle('nav-on-dark', dark);
        }
        return;
      }
      el = el.parentElement;
    }
  };
  // Status-bar cap (phones): a fixed strip exactly as tall as the iPhone status bar that stays put when the
  // nav slides away. Safari tints the area behind the clock from the fixed element at the top edge, so the
  // strip has to carry the colour of whatever is under the clock, or it goes stale (olive) on the way down.
  const cap = document.createElement('div');
  cap.className = 'status-cap';
  cap.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cap);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const HERO_DARK = '#1a1814';
  let capSample = '';
  const solidOf = el => {
    const raw = getComputedStyle(el).backgroundColor;
    const m = raw && raw.match(/[\d.]+/g);
    return m && m.length >= 3 && (m.length === 3 || +m[3] > 0.99) ? raw : '';
  };
  const paintCap = () => {
    if (document.documentElement.classList.contains('gate')) return; // welcome screen stays dark (CSS)
    if (!cap.offsetHeight) return; // desktop, or no status bar: nothing to paint
    const hidden = nav.classList.contains('nav-hidden');
    let color = '';
    let transparent = false;
    if (!hidden && nav.classList.contains('nav-over-hero')) transparent = true; // hero photo runs behind the clock
    else if (!hidden && !nav.classList.contains('open')) color = getComputedStyle(nav).getPropertyValue('--nav-bg').trim();
    if (!transparent && !color) {
      // Content directly under the status bar, ignoring the nav (mid-slide) and the cap itself.
      const y = cap.getBoundingClientRect().bottom + 1;
      const hit = document.elementsFromPoint(innerWidth / 2, y).find(e => !e.closest('.nav, .status-cap'));
      let el = hit;
      const hero = document.querySelector('.photo-hero-home .mock-hero');
      if (hero && hit && hero.contains(hit)) transparent = true;
      else if (el) {
        const band = el.closest('section');
        if (band && el !== band && el.closest('img, picture, figure, .event-card')) el = band;
        while (el && el !== document.documentElement) {
          color = solidOf(el);
          if (color) break;
          el = el.parentElement;
        }
        if (!color) color = getComputedStyle(document.body).backgroundColor;
      }
    }
    const key = transparent ? 'clear' : color;
    if (key === capSample) return;
    capSample = key;
    cap.style.backgroundColor = transparent ? 'transparent' : color;
    if (themeMeta) themeMeta.setAttribute('content', transparent ? HERO_DARK : color);
  };
  // One passive scroll/resize listener, one animation frame per tick: all layout reads first
  // (scroll-spy, nav colour sampling), then the class writes. Before, three separate scroll
  // listeners each read and wrote layout on every scroll event, which stutters on iPhone.
  let navFrame = 0;
  let lastY = scrollY;
  const frame = () => {
    navFrame = 0;
    const current = spyRead();
    paintNav();
    paintCap();
    spyApply(current);
    // Slide the bar off while scrolling down; bring it back on the way up.
    // Stay visible at the top, and while the phone menu is open (a transform
    // would also pull the fixed menu off screen).
    const y = scrollY;
    const dy = y - lastY;
    let hide;
    if (nav.classList.contains('open') || y < 8) hide = false;
    else if (dy > 8) hide = true;
    else if (dy < -8) hide = false;
    else return;
    if (nav.classList.contains('nav-hidden') !== hide) {
      nav.classList.toggle('nav-hidden', hide); // no write when nothing changes
      paintCap(); // re-sample at once: the nav state decides which colour the strip takes
    }
    lastY = y;
  };
  const scheduleNav = () => {
    if (navFrame) return;
    navFrame = requestAnimationFrame(frame);
  };

  // Phone menu: hamburger opens a full-screen list; any link, Escape or the X closes it.
  const toggle = nav.querySelector('.nav-toggle');
  const setMenu = open => {
    if (open) {
      // Sample the panel behind the bar first, then freeze that color on the overlay.
      paintNav();
      const bg = getComputedStyle(nav).getPropertyValue('--nav-bg').trim();
      const dark = nav.classList.contains('nav-on-dark') || nav.classList.contains('nav-over-hero');
      const bar = getComputedStyle(nav).backgroundColor;
      const solid = bar && !/^rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/.test(bar) && bar !== 'transparent';
      // Hero/photo bars have no solid --nav-bg; use the hero shade ink so the overlay stays opaque and readable.
      nav.style.setProperty('--overlay-bg', bg || (solid ? bar : (dark ? '#14120e' : '')) || getComputedStyle(document.body).backgroundColor);
    }
    nav.classList.toggle('open', open);
    if (open) nav.classList.remove('nav-hidden');
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) {
      nav.style.removeProperty('--overlay-bg');
      paintNav();
    }
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  addEventListener('scroll', scheduleNav, { passive: true });
  addEventListener('resize', scheduleNav, { passive: true });
  addEventListener('load', () => { paintNav(); paintCap(); });
  new MutationObserver(scheduleNav).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  nav.addEventListener('transitionend', e => { if (e.propertyName === 'transform') scheduleNav(); });
  paintNav();
  paintCap();
}


const RSVP_EVENTS = [
  { key: 'welcome', date: 'Fri, Apr 2', name: 'Welcome Dinner' },
  { key: 'ceremony', date: 'Sat, Apr 3', name: 'Baraat & Ceremony' },
  { key: 'reception', date: 'Sat, Apr 3', name: 'Reception' },
  { key: 'brunch', date: 'Sun, Apr 4', name: 'Farewell Brunch' },
];
// Overall attending answer, asked once per person before the event list. Alternate pairs:
//   Count me in! / Celebrating from afar; Ready to party! / Sending love from home; Bags are packed! / Cheering from afar
const RSVP_OVERALL = { yes: 'Wouldn’t miss it!', no: 'Sadly, can’t make it' };
const RSVP_DIETS = ['Vegetarian', 'Non-vegetarian', 'Vegan', 'Jain', 'Gluten free', 'Dairy free'];

function personSlug(name, i) {
  return `${i}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'guest'}`;
}

function eventPills(slug, ev) {
  return `<div class="field rsvp-event-row" data-event="${ev.key}" role="radiogroup" aria-label="${ev.date}: ${ev.name}">
      <span class="rsvp-event-date">${ev.date}</span>
      <div class="rsvp-event-main">
      <span class="rsvp-event-name">${ev.name}</span>
      <div class="pills">
        <label class="rsvp-choice"><input type="radio" name="rsvp-${ev.key}-${slug}" value="Attending" required aria-label="Attending"><span class="rsvp-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2L18.5 7.8"/></svg></span></label>
        <label class="rsvp-choice"><input type="radio" name="rsvp-${ev.key}-${slug}" value="Not attending" aria-label="Not attending"><span class="rsvp-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg></span></label>
      </div>
      </div>
    </div>`;
}

// Yes shows the events and food steps. No collapses the card and records every invited event as
// "Not attending" so the Google Form payload keeps its usual shape. Earlier event picks are
// remembered and restored if the guest switches back to Yes.
function setOverall(person, yes) {
  person.querySelector('.rsvp-yes-steps').hidden = !yes;
  person.querySelector('.rsvp-no-note').hidden = yes;
  person.querySelectorAll('[data-event]').forEach(row => {
    if (row.hidden) return;
    const radios = [...row.querySelectorAll('input[type=radio]')];
    if (yes) {
      if ('prev' in row.dataset) {
        radios.forEach(r => { r.checked = r.value === row.dataset.prev; });
        delete row.dataset.prev;
      }
    } else {
      if (!('prev' in row.dataset)) row.dataset.prev = radios.find(r => r.checked)?.value || '';
      radios.forEach(r => { r.checked = r.value === 'Not attending'; });
    }
  });
}

function buildPersonForm(name, i) {
  const slug = personSlug(name, i);
  const section = document.createElement('section');
  section.className = 'rsvp-person';
  section.dataset.person = name;
  section.dataset.slug = slug;
  section.innerHTML = `<p class="rsvp-person-name"></p>
    <div class="rsvp-card-section rsvp-overall">
      <fieldset class="field" data-overall>
        <legend>Are you joining us in Mexico?</legend>
        <div class="pills">
          <label><input type="radio" name="rsvp-overall-${slug}" value="Yes" required><span>${RSVP_OVERALL.yes}</span></label>
          <label><input type="radio" name="rsvp-overall-${slug}" value="No"><span>${RSVP_OVERALL.no}</span></label>
        </div>
      </fieldset>
    </div>
    <p class="rsvp-no-note" hidden>We’ll miss you!</p>
    <div class="rsvp-yes-steps" hidden>
    <div class="rsvp-card-section">
      <p class="eyebrow">Which events can you make?</p>
      ${RSVP_EVENTS.map(ev => eventPills(slug, ev)).join('')}
    </div>
    <div class="rsvp-card-section">
      <p class="eyebrow">Food preferences</p>
      <fieldset class="field" data-diet>
        <legend>Dietary restrictions</legend>
        <div class="pills">
          ${RSVP_DIETS.map(d => `<label><input type="checkbox" name="rsvp-diet-${slug}" value="${d}"><span>${d}</span></label>`).join('')}
        </div>
      </fieldset>
    </div>
    </div>`;
  section.querySelector('.rsvp-person-name').textContent = name;
  section.addEventListener('change', e => {
    if (e.target.name === `rsvp-overall-${slug}`) setOverall(section, e.target.value === 'Yes');
  });
  const invited = window.__rsvpInvited;
  if (invited) {
    section.querySelectorAll('[data-event]').forEach(fs => {
      if (invited[fs.dataset.event] === false) {
        fs.hidden = true;
        fs.querySelectorAll('input').forEach(el => { el.disabled = true; el.required = false; });
      }
    });
  }
  return section;
}

function selectedPeople(rsvp) {
  return [...rsvp.querySelectorAll('#rsvp-people input[type=checkbox]:checked')].map(el => el.value);
}

function syncPersonForms(rsvp) {
  const host = rsvp.querySelector('#rsvp-person-forms');
  if (!host) return;
  const names = selectedPeople(rsvp);
  const existing = new Map([...host.querySelectorAll('.rsvp-person')].map(el => [el.dataset.person, el]));
  const keep = new Set(names);
  existing.forEach((el, name) => { if (!keep.has(name)) el.remove(); });
  names.forEach((name, i) => {
    let el = existing.get(name);
    if (!el) el = buildPersonForm(name, i);
    host.appendChild(el);
  });
  const miss = rsvp.querySelector('.rsvp-who-miss');
  if (miss && names.length) miss.hidden = true;
}

function addPersonChoice(rsvp, name, checked = false) {
  const host = rsvp.querySelector('#rsvp-people');
  if (!host || !name) return;
  const exists = [...host.querySelectorAll('input[type=checkbox]')].some(el => el.value === name);
  if (exists) return;
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.value = name;
  input.checked = checked;
  const span = document.createElement('span');
  span.textContent = name;
  label.append(input, span);
  host.appendChild(label);
}

function mapPersonRsvp(rsvp) {
  const people = [...rsvp.querySelectorAll('.rsvp-person')];
  const blocks = [];
  const coming = [];
  let welcome = false, baraat = false, ceremony = false, reception = false, brunch = false;
  people.forEach(person => {
    const slug = person.dataset.slug;
    const val = (key) => person.querySelector(`[name="rsvp-${key}-${slug}"]:checked`)?.value || '';
    const events = RSVP_EVENTS
      .filter(ev => !person.querySelector(`[data-event="${ev.key}"]`)?.hidden)
      .map(ev => `${ev.name}: ${val(ev.key)}`);
    // Only the original four events have a checkbox in the Google Form's combined events field.
    // The Farewell Brunch is recorded in this per-person text block instead, so the form never
    // sees an option it does not know.
    if (val('welcome') === 'Attending') welcome = true;
    if (val('baraat') === 'Attending') baraat = true;
    if (val('ceremony') === 'Attending') ceremony = true;
    if (val('reception') === 'Attending') reception = true;
    if (val('brunch') === 'Attending') brunch = true;
    const out = val('overall') === 'No';
    const personComing = !out && ['welcome', 'baraat', 'ceremony', 'reception', 'brunch'].some(k => val(k) === 'Attending');
    if (personComing) coming.push(person.dataset.person);
    const diet = out ? '' : [...person.querySelectorAll(`[name="rsvp-diet-${slug}"]:checked`)].map(el => el.value).join(', ');
    blocks.push([
      person.dataset.person,
      `Event RSVP: ${events.join('; ')}`,
      diet && `Dietary restrictions: ${diet}`,
    ].filter(Boolean).join('\n'));
  });
  const anyComing = welcome || baraat || ceremony || reception || brunch;
  const accepts = document.getElementById('rsvp-accepts');
  if (accepts) accepts.value = anyComing ? 'Joyfully accepts' : 'Regretfully declines';
  const toggle = (id, on) => { const el = document.getElementById(id); if (el) el.disabled = !on; };
  toggle('rsvp-ev-welcome', welcome);
  toggle('rsvp-ev-ceremony', baraat || ceremony);
  toggle('rsvp-ev-reception', reception);
  const names = people.map(p => p.dataset.person);
  // Full name stays the whole household. "Names of everyone attending" and the guest count list only
  // the people who are coming, so the CRM import does not mark someone who said No as attending.
  // If nobody is coming, they keep listing the whole party, as before.
  const attending = coming.length ? coming : names;
  const nameField = document.getElementById('rsvp-name');
  if (nameField) nameField.value = names.join(', ');
  const guests = document.getElementById('rsvp-guests');
  if (guests) guests.value = attending.join('\n');
  const count = document.getElementById('rsvp-count');
  if (count) count.value = String(attending.length || '');
  const dietEntry = document.getElementById('rsvp-diet-entry');
  if (dietEntry) dietEntry.value = blocks.join('\n\n');
}

// Forms (rsvp.html, flights.html): post to a Google Form endpoint without leaving the page.
document.querySelectorAll('.rsvp-form:not(.flights-form)').forEach(rsvp => {
  const peopleHost = rsvp.querySelector('#rsvp-people');
  if (peopleHost) {
    peopleHost.addEventListener('change', () => syncPersonForms(rsvp));
    const addBtn = rsvp.querySelector('#rsvp-add-btn');
    const addInput = rsvp.querySelector('#rsvp-add-name');
    addBtn?.addEventListener('click', () => {
      const name = (addInput?.value || '').trim();
      if (!name) return;
      addPersonChoice(rsvp, name, true);
      addInput.value = '';
      syncPersonForms(rsvp);
    });
    addInput?.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); addBtn?.click(); }
    });
    // If the household is not known yet, let them type the names.
    setTimeout(() => {
      if (!peopleHost.querySelector('input')) {
        const add = rsvp.querySelector('#rsvp-add-person');
        if (add) add.hidden = false;
      }
    }, 800);
  }
  const extra = rsvp.querySelector('.if-attending');
  const eventBlocks = rsvp.querySelectorAll('[data-event]');
  const choice = (name) => rsvp.querySelector(`[name="${name}"]:checked`);
  const syncAttending = () => {
    const anyComing = [...eventBlocks].some(fs => {
      const checked = fs.querySelector('input[type=radio]:checked');
      return checked && checked.value === 'Attending';
    });
    rsvp.querySelectorAll('[name="rsvp-food"]').forEach(el => { el.required = anyComing; });
    if (!extra || !eventBlocks.length) return;
    extra.hidden = !anyComing;
    extra.querySelectorAll('input, textarea').forEach(el => { el.disabled = !anyComing; });
  };
  if (extra && eventBlocks.length) {
    rsvp.addEventListener('change', e => { if (e.target.type === 'radio') syncAttending(); });
    syncAttending();
  } else if (extra) {
    // older overall accept/decline radios, if present
    rsvp.addEventListener('change', e => {
      if (e.target.type !== 'radio') return;
      const declined = e.target.value === 'Regretfully declines';
      extra.hidden = declined;
      extra.querySelectorAll('input, textarea').forEach(el => { el.disabled = declined; });
    });
  }

  // Map the per-event RSVP UI onto the existing Google Form fields so answers still record.
  const mapRsvp = () => {
    if (rsvp.querySelector('#rsvp-people')) {
      mapPersonRsvp(rsvp);
      return;
    }
    if (!eventBlocks.length) return;
    const welcome = choice('rsvp-welcome')?.value === 'Attending';
    const baraat = choice('rsvp-baraat')?.value === 'Attending';
    const ceremony = choice('rsvp-ceremony')?.value === 'Attending';
    const reception = choice('rsvp-reception')?.value === 'Attending';
    const anyComing = welcome || baraat || ceremony || reception;
    const accepts = document.getElementById('rsvp-accepts');
    if (accepts) accepts.value = anyComing ? 'Joyfully accepts' : 'Regretfully declines';
    const toggle = (id, on) => { const el = document.getElementById(id); if (el) el.disabled = !on; };
    toggle('rsvp-ev-welcome', welcome);
    toggle('rsvp-ev-ceremony', baraat || ceremony);
    toggle('rsvp-ev-reception', reception);
    const dietEntry = document.getElementById('rsvp-diet-entry');
    if (dietEntry) {
      const food = choice('rsvp-food')?.value || '';
      const notes = (document.getElementById('rsvp-diet')?.value || '').trim();
      const events = [
        `Welcome Dinner: ${choice('rsvp-welcome')?.value || ''}`,
        `Baraat: ${choice('rsvp-baraat')?.value || ''}`,
        `Ceremony: ${choice('rsvp-ceremony')?.value || ''}`,
        `Reception: ${choice('rsvp-reception')?.value || ''}`,
      ].join('; ');
      dietEntry.value = [
        food && `Food preference: ${food}`,
        notes && `Allergies or notes: ${notes}`,
        `Events: ${events}`,
      ].filter(Boolean).join('\n');
    }
  };

  rsvp.addEventListener('submit', async e => {
    e.preventDefault();
    rsvp.classList.add('show-errors');
    const error = rsvp.querySelector('.form-error');
    const peopleHostCheck = rsvp.querySelector('#rsvp-people');
    if (peopleHostCheck && selectedPeople(rsvp).length === 0) {
      const miss = rsvp.querySelector('.rsvp-who-miss');
      if (miss) miss.hidden = false;
      if (error) error.hidden = false;
      peopleHostCheck.scrollIntoView({ block: 'center' });
      return;
    }
    if (!rsvp.checkValidity()) {
      error.hidden = false;
      rsvp.querySelector(':invalid').focus();
      return;
    }
    error.hidden = true;
    mapRsvp();
    const depCombined = document.getElementById('flight-dep-combined');
    if (depCombined) {
      const airline = (document.getElementById('flight-dep-airline')?.value || '').trim();
      const number = (document.getElementById('flight-dep-number')?.value || '').trim();
      depCombined.value = [airline, number].filter(Boolean).join(' ');
    }
    const button = rsvp.querySelector('button[type=submit], button:not([type])');
    const original = button.dataset.label || button.textContent;
    if (!rsvp.getAttribute('action')) {
      rsvp.querySelector('.form-fallback').hidden = false;
      return;
    }
    button.disabled = true;
    button.textContent = 'Sending…';
    if (rsvp.querySelector('#rsvp-photo') && rsvpPhotos.some(p => !p.sent)) {
      showPhotoError('');
      // Photos go first, so a failed upload never leaves a reply sent without the photos the guest meant to include.
      const problem = await sendRsvpPhotos(rsvp, (i, total) => { button.textContent = total > 1 ? `Sending photo ${i} of ${total}…` : 'Sending photo…'; });
      if (problem) {
        showPhotoError(problem);
        photoError.scrollIntoView({ block: 'center' });
        button.disabled = false;
        button.textContent = original;
        return;
      }
    }
    try {
      // ponytail: Google Forms answers with an opaque no-cors response, so a resolved fetch counts as sent.
      await fetch(rsvp.action, { method: 'POST', mode: 'no-cors', body: new FormData(rsvp) });
      rsvp.hidden = true;
      const thanks = document.querySelector('.rsvp-thanks');
      thanks.hidden = false;
      thanks.scrollIntoView({ block: 'center' });
    } catch {
      rsvp.querySelector('.form-fallback').hidden = false;
      button.disabled = false;
      button.textContent = original;
    }
  });
});

// Personal pages. A guest is identified either by a ?g=CODE link (mail merge) or by typing their
// name on the Welcome gate, which matches against guests/index.json ({code, household, names}).
// ponytail: no verification — the name is the key, as on most wedding sites. Remembered in localStorage.
const EVENT_PILLS = { welcome: 'Welcome Dinner', ceremony: 'Baraat & Ceremony', reception: 'Cocktails & Dinner', afterparty: 'After Party' };

function personalize(g, code) {
  window.__guestInfo = { g, code };
  document.dispatchEvent(new CustomEvent('guest-ready', { detail: { g, code } }));
  const set = (sel, text) => document.querySelectorAll(sel).forEach(el => { el.textContent = text; });
  set('.g-household', g.household);

  const events = document.querySelector('.events');
  if (events) {
    // Everyone is invited to every event; don't hide cards from a partial guest list.
    const line = events.querySelector('.events-invite');
    if (line) line.hidden = true;
  }

  const rsvp = document.querySelector('.rsvp-form');
  if (rsvp) {
    const fill = (id, v) => { const el = document.getElementById(id); if (el && !el.value) el.value = v; };
    fill('rsvp-name', g.household);
    const n = document.getElementById('rsvp-count');
    if (n && g.guests.length) n.value = Math.min(g.guests.length, +n.max || 10);
    fill('rsvp-guests', g.guests.join('\n'));
    if (rsvp.querySelector('#rsvp-people')) {
      (g.guests || []).forEach(name => addPersonChoice(rsvp, name, false));
      const add = rsvp.querySelector('#rsvp-add-person');
      if (add) add.hidden = true;
    }
    const hidden = rsvp.querySelector('input[data-code]');
    if (hidden) hidden.value = code;
    const invited = {
      welcome: g.events.includes('welcome'),
      baraat: g.events.includes('ceremony'),
      ceremony: g.events.includes('ceremony'),
      reception: g.events.includes('reception'),
    };
    window.__rsvpInvited = invited;
    rsvp.querySelectorAll('[data-event]').forEach(fs => {
      const ok = invited[fs.dataset.event];
      if (ok === false) {
        fs.hidden = true;
        fs.querySelectorAll('input').forEach(el => { el.disabled = true; el.required = false; });
      }
    });
    const thanks = document.querySelector('.rsvp-thanks .eyebrow');
    if (thanks) thanks.textContent = `Thank you, ${g.household}`;
  }
}

// --- Welcome gate: match a typed name to a household ---
const norm = s => s.normalize('NFD').replace(/[^a-z\s]/gi, '').toLowerCase().trim().replace(/\s+/g, ' ');
const first = s => s.split(' ')[0];
// one-letter typo tolerance (substitution, missing/extra letter or swapped pair) or a 3+ letter prefix
const near = (a, b) => {
  if (a.length >= 3 && b.startsWith(a)) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++; // first differing position
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
    || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
};

// Returns the matching people as [{name, household}] — exact full name, then first name, then close first names.
function matchName(input, index) {
  const q = norm(input);
  if (!q) return [];
  const people = index.flatMap(h => h.names.filter(name => !name.includes('+')) // "Arjun +1" is a placeholder, not a person
    .map(name => ({ name, n: norm(name), household: h })));
  // a lone first name ("Sonali") must still ask which one, even if someone is listed as just "Sonali"
  const exact = q.includes(' ') ? people.filter(p => p.n === q) : [];
  if (exact.length) return exact;
  const byFirst = people.filter(p => first(p.n) === first(q)); // "Matt" or "Matt Lee" -> every Matt
  return byFirst.length ? byFirst : people.filter(p => near(first(q), first(p.n)));
}

// Guests type their name, then the access code for their household. The code is checked by the guest
// worker, which returns the household's data (and a token to remember) only on a match.
const WELCOME_API = 'https://wedding-guest-crm.avanti-shubh.workers.dev';
const SMS_NUMBER = '+16095582901'; // "Can't find your code? Text Avanti" (Avanti's number from the guest list)
const smsHref = () => `sms:${SMS_NUMBER}`;
const clearGuest = () => { localStorage.removeItem('g'); localStorage.removeItem('gt'); };

async function unlockWithCode(code, pw) {
  const res = await fetch(`${WELCOME_API}/welcome/unlock`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, pw }), cache: 'no-store',
  });
  if (res.ok) { const d = await res.json(); return { ok: true, token: d.token, household: d.household }; }
  return { ok: false, limited: res.status === 429 };
}

function gate(onUnlocked, linkCode) {
  const w = document.querySelector('.welcome');
  if (!w) return;
  const form = w.querySelector('.welcome-form');
  const input = form.querySelector('input');
  const dropdown = w.querySelector('.welcome-dropdown');
  const miss = w.querySelector('.welcome-miss');
  const pick = w.querySelector('.welcome-pick');
  const confirm = w.querySelector('.welcome-confirm');
  if (pick) pick.hidden = true;
  if (confirm) confirm.hidden = true;
  let index = null;
  let selected = null;
  let matches = [];
  const submitBtn = form.querySelector('button[type="submit"]');
  const nameStep = w.querySelector('.welcome-lookup:not(.welcome-codestep)');
  const codeStep = w.querySelector('.welcome-codestep');
  const codeForm = codeStep.querySelector('form');
  const codeInput = codeForm.querySelector('input');
  const codeBtn = codeForm.querySelector('button');
  const codeWho = codeStep.querySelector('.welcome-who');
  const codeBad = codeStep.querySelector('.welcome-badcode');
  const codeBadText = codeBad.querySelector('.welcome-badtext');
  codeBad.querySelector('a').href = smsHref();
  let pending = null;

  const showCodeStep = (hcode, who) => {
    pending = hcode;
    codeWho.textContent = who ? `Welcome, ${who}` : 'Welcome';
    codeInput.value = '';
    codeBad.hidden = true;
    nameStep.hidden = true;
    miss.hidden = true;
    codeStep.hidden = false;
    codeInput.focus();
  };
  const showNameStep = () => {
    pending = null;
    codeStep.hidden = true;
    nameStep.hidden = false;
    input.focus();
  };
  codeStep.querySelector('.welcome-back a').addEventListener('click', e => { e.preventDefault(); showNameStep(); });
  codeForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!pending || !codeInput.value.trim()) return;
    codeBtn.disabled = true;
    codeBad.hidden = true;
    let r;
    try { r = await unlockWithCode(pending, codeInput.value); } catch { r = { ok: false, error: true }; }
    codeBtn.disabled = false;
    if (r.ok) return onUnlocked(pending, r.token, r.household);
    codeBadText.textContent = r.limited ? 'Too many tries. Please wait a little and try again.'
      : r.error ? 'We couldn’t check that just now. Please try again.' : 'That’s not quite right.';
    codeBad.hidden = false;
    codeInput.focus();
    codeInput.select();
  });

  const syncArrow = () => {
    const needsPick = matches.length > 1 && !selected;
    submitBtn.disabled = needsPick;
  };

  const REL = new Set(['aunty','uncle','aunt','dada','atya','tai','mom','dad','mummy','papa','ji','mama']);
  const surnameOf = household => household.replace(/\s*\(.*\)\s*$/, '').trim();
  const fullName = (personName, household) => {
    const parts = personName.trim().split(/\s+/);
    const given = parts[0];
    const rest = parts.slice(1).filter(p => {
      const t = p.toLowerCase().replace(/\./g, '');
      return t.length > 1 && !REL.has(t);
    });
    if (rest.length) return [given, ...rest].join(' ');
    const sur = surnameOf(household);
    if (!sur || sur.toLowerCase() === given.toLowerCase() || /&/.test(sur)) return given;
    return `${given} ${sur}`;
  };

  const loadIndex = async () => {
    index ??= await (await fetch('https://wedding-guest-crm.avanti-shubh.workers.dev/welcome/index.json', { cache: 'no-store' })).json();
    return index;
  };

  const uniqueHits = hits => {
    const seen = new Set();
    const unique = [];
    for (const p of hits) {
      if (seen.has(p.household.code)) continue;
      seen.add(p.household.code);
      unique.push(p);
    }
    return unique;
  };

  const renderDropdown = unique => {
    dropdown.replaceChildren(...unique.map(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'option');
      b.textContent = fullName(p.name, p.household.household);
      b.dataset.code = p.household.code;
      if (selected && selected.code === p.household.code) b.classList.add('is-selected');
      b.addEventListener('click', () => {
        selected = p.household;
        input.value = fullName(p.name, p.household.household);
        dropdown.hidden = true;
        syncArrow();
      });
      return b;
    }));
    dropdown.hidden = unique.length === 0;
  };

  const refresh = async () => {
    const q = input.value.trim();
    miss.hidden = true;
    if (!q) {
      selected = null;
      matches = [];
      dropdown.hidden = true;
      dropdown.replaceChildren();
      syncArrow();
      return;
    }
    const data = await loadIndex();
    const unique = uniqueHits(matchName(q, data));
    matches = unique;
    if (selected && !unique.some(p => p.household.code === selected.code)) selected = null;
    if (unique.length === 1) selected = unique[0].household;
    if (!unique.length) {
      dropdown.hidden = true;
      dropdown.replaceChildren();
      syncArrow();
      return;
    }
    renderDropdown(unique);
    syncArrow();
  };

  input.addEventListener('input', () => { refresh(); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    await refresh();
    const nameFor = hcode => { const p = matches.find(m => m.household.code === hcode); const n = p ? p.name : input.value; return (n || '').trim().split(/\s+/)[0]; };
    if (selected) return showCodeStep(selected.code, nameFor(selected.code));
    if (matches.length === 1) return showCodeStep(matches[0].household.code, nameFor(matches[0].household.code));
    const unique = matches;
    if (!unique.length) {
      miss.hidden = false;
      dropdown.hidden = true;
      return;
    }
    renderDropdown(unique);
  });

  // A personal ?g= link: skip the name step and ask for that household's code.
  if (linkCode) {
    loadIndex().then(data => {
      const h = data.find(x => x.code === linkCode);
      if (h) showCodeStep(linkCode, (h.names[0] || '').split(/\s+/)[0]);
    }).catch(() => {});
  }
}

// Pages with the welcome screen never restore an old scroll position.
function toTop() {
  const html = document.documentElement;
  const snap = html.style.scrollSnapType;
  html.style.scrollSnapType = 'none';
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    html.style.scrollSnapType = snap;
  });
}
if (document.querySelector('.welcome') && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

(async () => {
  const params = new URLSearchParams(location.search);
  const hasGate = !!document.querySelector('.welcome-codestep');
  const root = document.documentElement;
  if (params.has('g') && !params.get('g')) clearGuest(); // "?g=" = not you? start over
  const linkCode = params.get('g') || '';
  const g = localStorage.getItem('g'), t = localStorage.getItem('gt');

  // Already unlocked on this device (and a personal link, if any, is for the same household).
  if (g && t && (!linkCode || linkCode === g)) {
    let data = null, bad = false;
    try {
      const res = await fetch(`${WELCOME_API}/welcome/unlock`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: g, token: t }), cache: 'no-store',
      });
      if (res.ok) data = (await res.json()).household; else bad = true;
    } catch { /* offline or worker down: stay in without personalizing */ }
    if (!bad) {
      history.replaceState(null, '', `${location.pathname}?g=${g}${hasGate ? '' : location.hash}`);
      root.classList.remove('gate');
      if (data) personalize(data, g);
      return;
    }
    clearGuest(); // the household's code changed or the saved token is no longer good
  }

  // Not unlocked: the pages other than the homepage send guests back to the Welcome screen.
  if (!hasGate) { location.replace(`index.html${linkCode ? `?g=${encodeURIComponent(linkCode)}` : ''}`); return; }
  root.classList.add('gate');
  gate((hcode, token, household) => {
    localStorage.setItem('g', hcode);
    localStorage.setItem('gt', token);
    // Clicking through the welcome screen always lands at the top, on the hero (no #section jump).
    history.replaceState(null, '', `${location.pathname}?g=${hcode}`);
    root.classList.remove('gate');
    personalize(household, hcode);
    toTop();
  }, linkCode);
})();

// Back/forward cache can restore a page after the saved code was cleared.
window.addEventListener('pageshow', e => {
  if (e.persisted && !localStorage.getItem('gt')) location.reload();
});

function initCarousels() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-carousel]').forEach(root => {
    const viewport = root.querySelector('.carousel-viewport');
    const track = root.querySelector('.carousel-track');
    const slides = [...root.querySelectorAll('.carousel-slide')];
    const prev = root.querySelector('.carousel-prev');
    const next = root.querySelector('.carousel-next');
    const dots = [...root.querySelectorAll('.carousel-dot')];
    const n = slides.length;
    if (!viewport || !track || n === 0) return;
    let i = 0;
    let startX = 0, startY = 0, dx = 0, dy = 0, dragging = false, axis = null, pid = null;

    function go(to, animate = true) {
      i = ((to % n) + n) % n;
      track.style.transition = (!animate || reduce) ? 'none' : '';
      track.style.transform = `translateX(${-i * 100}%)`;
      slides.forEach((s, k) => s.setAttribute('aria-hidden', k === i ? 'false' : 'true'));
      dots.forEach((d, k) => {
        if (k === i) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }

    go(0, false);

    prev && prev.addEventListener('click', () => go(i - 1));
    next && next.addEventListener('click', () => go(i + 1));
    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));

    viewport.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      if (e.target.closest('button')) return;
      dragging = true;
      axis = null;
      pid = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      dy = 0;
      track.style.transition = 'none';
      try { viewport.setPointerCapture(pid); } catch {}
    });
    viewport.addEventListener('pointermove', e => {
      if (!dragging || e.pointerId !== pid) return;
      dx = e.clientX - startX;
      dy = e.clientY - startY;
      if (axis === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (axis === 'y') {
          dragging = false;
          go(i, false);
          return;
        }
      }
      if (axis === 'x') {
        track.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`;
      }
    });
    function endDrag() {
      if (!dragging) { axis = null; pid = null; return; }
      dragging = false;
      if (axis === 'x' && dx > 50) go(i - 1);
      else if (axis === 'x' && dx < -50) go(i + 1);
      else go(i);
      axis = null;
      pid = null;
    }
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    root.setAttribute('tabindex', '0');
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    });
  });
}

initCarousels();

// RSVP photos: thumbnails right away (object URLs), shrunk in the browser, then sent to the guest CRM on submit.
const CRM_BASE = 'https://wedding-guest-crm.avanti-shubh.workers.dev';
const RSVP_PHOTO_LIMIT = 6;
const isPhotoFile = f => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp|gif)$/i.test(f.name);

// A photo picker: thumbnails right away (object URLs), a remove button on each, and a list of
// { file, url, sent } items to upload later. Used by the RSVP form and by each flight card.
// els: { input, thumbs, nameEl, actionEl, errorEl }, opts: { addLabel, moreLabel, noun, limit, onAdd(newItems), onRemove(item) }
function makePhotoPicker(els, opts = {}) {
  const { input, thumbs, nameEl, actionEl, errorEl } = els;
  const limit = opts.limit || RSVP_PHOTO_LIMIT;
  const addLabel = opts.addLabel || 'Add photos';
  const moreLabel = opts.moreLabel || 'Add more photos';
  const noun = opts.noun || 'photo';
  const items = [];
  const showError = msg => {
    if (!errorEl) return;
    errorEl.textContent = msg || '';
    errorEl.hidden = !msg;
  };
  const render = () => {
    thumbs.hidden = items.length === 0;
    thumbs.replaceChildren(...items.map(p => {
      const li = document.createElement('li');
      li.className = 'rsvp-thumb';
      const img = document.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      img.src = p.url;
      // Browsers that can't draw this format (HEIC outside Safari) show a tile with the file name instead.
      img.addEventListener('error', () => {
        const tile = document.createElement('span');
        tile.className = 'rsvp-thumb-ph';
        tile.textContent = p.file.name;
        img.replaceWith(tile);
      });
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'rsvp-thumb-x';
      x.setAttribute('aria-label', `Remove ${p.file.name}`);
      x.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9"/></svg>';
      x.addEventListener('click', () => {
        URL.revokeObjectURL(p.url);
        items.splice(items.indexOf(p), 1);
        p.removed = true;
        showError('');
        render();
        if (opts.onRemove) opts.onRemove(p);
      });
      li.append(img, x);
      return li;
    }));
    if (nameEl) {
      nameEl.hidden = items.length === 0;
      nameEl.textContent = items.length === 1 ? `1 ${noun} added` : `${items.length} ${noun}s added`;
    }
    if (actionEl) actionEl.textContent = items.length ? moreLabel : addLabel;
  };
  input.addEventListener('change', () => {
    showError('');
    let skipped = 0;
    const before = items.length;
    for (const file of [...input.files]) {
      if (!isPhotoFile(file)) { skipped++; continue; }
      if (items.some(p => p.file.name === file.name && p.file.size === file.size && p.file.lastModified === file.lastModified)) continue;
      if (items.length >= limit) { skipped++; continue; }
      items.push({ id: Math.random().toString(36).slice(2), file, url: URL.createObjectURL(file), sent: false });
    }
    input.value = ''; // so the same file can be picked again after removing it
    if (skipped) showError(`You can add up to ${limit} ${noun}s, and only pictures.`);
    render();
    if (opts.onAdd && items.length > before) opts.onAdd(items.slice(before));
  });
  render();
  return { items, showError, render };
}

const photoInput = document.getElementById('rsvp-photo');
const rsvpPicker = photoInput ? makePhotoPicker({
  input: photoInput,
  thumbs: document.getElementById('rsvp-photo-thumbs'),
  nameEl: photoInput.closest('.rsvp-photo-drop')?.querySelector('.rsvp-photo-name'),
  actionEl: photoInput.closest('.rsvp-photo-drop')?.querySelector('.rsvp-photo-action'),
  errorEl: document.querySelector('.rsvp-photo-error'),
}) : null;
const rsvpPhotos = rsvpPicker ? rsvpPicker.items : []; // { id, file, url, sent }
const photoError = document.querySelector('.rsvp-photo-error');
const showPhotoError = msg => rsvpPicker?.showError(msg);

// Shrink to about 2000px on the long side as a JPEG. Falls back to the original when the browser
// can't decode it (HEIC outside Safari), which the CRM accepts as is.
async function shrinkPhoto(file) {
  const MAX = 2000;
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    try {
      bmp = await new Promise((ok, no) => {
        const img = new Image();
        const u = URL.createObjectURL(file);
        img.onload = () => { URL.revokeObjectURL(u); ok(img); };
        img.onerror = () => { URL.revokeObjectURL(u); no(); };
        img.src = u;
      });
    } catch { return file; }
  }
  const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
  const scale = Math.min(1, MAX / Math.max(w, h));
  if (scale === 1 && file.type === 'image/jpeg' && file.size <= 1.5 * 1024 * 1024) return file;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  if (bmp.close) bmp.close();
  const blob = await new Promise(ok => canvas.toBlob(ok, 'image/jpeg', 0.85));
  if (!blob || (scale === 1 && blob.size >= file.size)) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
}

// Sends one image to the guest CRM (shrunk first). Shared by the RSVP photos and, later, flight screenshots.
// opts: { code (household code), names, kind: 'rsvp' | 'flight', flightId }.
// Returns '' when it went through, otherwise a message to show the guest.
async function uploadGuestPhoto(file, opts = {}) {
  try {
    const upload = await shrinkPhoto(file);
    if (upload.size > 7.5 * 1024 * 1024) return `${file.name} is too large to send. Please remove it or pick a smaller one.`;
    const body = new FormData();
    body.append('code', opts.code || '');
    body.append('names', opts.names || '');
    body.append('kind', opts.kind || 'rsvp');
    if (opts.flightId) body.append('flightId', opts.flightId);
    body.append('photo', upload, upload.name);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 90000);
    let res;
    try { res = await fetch(`${CRM_BASE}/api/photos`, { method: 'POST', body, signal: ctl.signal }); }
    finally { clearTimeout(timer); }
    if (res.ok) return '';
    if (res.status === 415) return `${file.name} doesn’t look like a photo we can accept. Please remove it.`;
    if (res.status === 413) return `${file.name} is too large to send. Please remove it or pick a smaller one.`;
    throw new Error(String(res.status));
  } catch {
    return 'Your photos didn’t send. Please check your connection and try again, or remove them to send your reply without photos.';
  }
}

// Sends each not-yet-sent RSVP photo. Returns an error message, or '' when all went through.
async function sendRsvpPhotos(rsvp, onProgress) {
  const code = rsvp.querySelector('input[data-code]')?.value || localStorage.getItem('g') || '';
  const names = document.getElementById('rsvp-name')?.value || '';
  const todo = rsvpPhotos.filter(p => !p.sent);
  let n = 0;
  for (const p of todo) {
    n++;
    onProgress?.(n, todo.length);
    const problem = await uploadGuestPhoto(p.file, { code, names, kind: 'rsvp' });
    if (problem) return problem;
    p.sent = true;
  }
  return '';
}

// "Best year of our lives" photos are always shown in full color (no black-and-white overlay).

// One cream modal for every schedule dress code. The link under each event points here by data-dress.
// Wear is girls/guys/note. Skip is avoid. Headings are Wear and Skip; the marks stay muted.
const DRESS_BOARDS = [
  {
    id: 'welcome',
    event: 'Welcome Dinner',
    code: 'Beachy Cocktail Attire',
    temp: 'Evenings around 75°F',
    girls: 'Flowy midi or maxi, a skirt, or a two-piece set.',
    guys: 'Linen or a light button-down with relaxed pants.',
    note: 'Barefoot, or sandals you can slip off.',
    avoid: ['Heavy lehengas or long sleeves', 'Shoes on the sand', 'Black tie', 'Head-to-toe black', 'White, for women'],
    alt: 'Welcome Dinner mood board of barefoot beach looks: flowy dresses, two-piece sets, linen shirts, and relaxed pants.',
  },
  {
    id: 'ceremony',
    event: 'Baraat & Ceremony',
    code: 'Indian formal',
    temp: 'Highs around 83°F',
    girls: 'Lehenga, saree, or sharara. Sleeveless, short sleeves, or strapless.',
    guys: 'Kurta with a Nehru jacket or bandhgala.',
    avoid: ['Heavy velvet (it\'s hot)', 'Thin heels (it\'s a garden path)', 'Head-to-toe black', 'Neon', 'White, for women'],
    alt: 'Baraat and Ceremony mood board of lehengas, sarees, kurtas, and Nehru jackets.',
  },
  {
    id: 'reception',
    event: 'Cocktails & Dinner',
    code: 'Black tie optional',
    temp: 'Evenings around 75°F',
    girls: 'Floor-length gown or saree-gown. Sleeveless or strapless.',
    guys: 'Suit, tux, or a formal Indo-Western jacket.',
    avoid: ['Heavy velvet', 'Head-to-toe white', 'Black, for women'],
    alt: 'Cocktails and Dinner mood board of floor-length gowns, saree-gowns, suits, and tuxedos.',
  },
  {
    id: 'afterparty',
    event: 'After Party',
    code: 'Party clothes',
    temp: 'Evenings around 75°F',
    girls: 'Party mini, sequin saree, or feathers.',
    guys: 'Open-collar silk shirt, or stay in your suit.',
    note: 'Shoes you can dance in.',
    avoid: ['Anything heavy'],
    alt: 'After Party mood board of party minis, sequin sarees, feathers, and shirts you can dance in.',
  },
  {
    id: 'brunch',
    event: 'Farewell Brunch',
    code: 'Resort casual',
    temp: 'Highs around 83°F',
    girls: 'Sundress, linen or silk set, or a midi.',
    guys: 'Linen shirt with shorts or trousers.',
    note: 'Flats or sandals.',
    avoid: ['Formal or heavily embroidered outfits', 'Suits', 'Heels (they slip on the deck)'],
    alt: 'Farewell Brunch mood board of sundresses, linen sets, and shirts with shorts or trousers.',
  },
];
const DRESS_STYLE_COLOR = /\b(olive|terracotta|yellow|blue|neutrals?|black|white|navy|greys?|grays?|sage|ivory|gold|pink|red|green|pastel|jewel|metallics?|hues?)\b/i;
const dressStyle = d => [d.girls, d.guys, d.note || '', d.alt].join('\n').replace(/\bblack[\s-]tie\b/gi, '');
const dressBoard = id => DRESS_BOARDS.find(d => d.id === id);
console.assert(
  DRESS_BOARDS.length === 5
  && DRESS_BOARDS[0].id === 'welcome' && DRESS_BOARDS[0].code === 'Beachy Cocktail Attire'
  && /barefoot/i.test(DRESS_BOARDS[0].note)
  && !/shoes on the sand|black tie|lehenga/i.test(dressStyle(DRESS_BOARDS[0]))
  && DRESS_BOARDS[0].avoid.join('|') === 'Heavy lehengas or long sleeves|Shoes on the sand|Black tie|Head-to-toe black|White, for women'
  && dressBoard('ceremony').avoid.join('|') === 'Heavy velvet (it\'s hot)|Thin heels (it\'s a garden path)|Head-to-toe black|Neon|White, for women'
  && dressBoard('reception').code === 'Black tie optional'
  && dressBoard('reception').avoid.join('|') === 'Heavy velvet|Head-to-toe white|Black, for women'
  && dressBoard('brunch').avoid.join('|') === 'Formal or heavily embroidered outfits|Suits|Heels (they slip on the deck)'
  && dressBoard('afterparty').avoid.join('|') === 'Anything heavy'
  && !/thin heels|velvet/i.test(dressStyle(dressBoard('ceremony')))
  && !/short dresses|long sleeves|velvet/i.test(dressStyle(dressBoard('reception')))
  && DRESS_BOARDS.every(d => d.girls && d.guys && d.avoid.length && d.avoid.every(s => !/^(no|not)\b/i.test(s)) && !d.wear && !d.skip && !d.warn && !d.note?.includes('No ') && !DRESS_STYLE_COLOR.test(dressStyle(d)))
  && DRESS_BOARDS.every(d => !/\u2014|\bkindly\b|\b(think|opt for|embrace|elevat\w*|effortless|festive|vibrant)\b/i.test(JSON.stringify(d)))
  && dressBoard('reception').avoid.some(s => /black/i.test(s) && /women/i.test(s))
  && ['welcome', 'ceremony'].every(id => dressBoard(id).avoid.includes('White, for women'))
  && ['welcome', 'reception', 'afterparty'].every(id => dressBoard(id).temp === 'Evenings around 75°F')
  && ['ceremony', 'brunch'].every(id => dressBoard(id).temp === 'Highs around 83°F'),
  'dress boards'
);

function initDressBoards() {
  const links = [...document.querySelectorAll('.dress-link')];
  if (!links.length) return;
  links.forEach(a => console.assert(DRESS_BOARDS.some(d => d.id === a.dataset.dress), 'dress link ' + a.dataset.dress));

  const dlg = document.createElement('div');
  dlg.id = 'dress-modal';
  dlg.className = 'dress-modal';
  dlg.hidden = true;
  dlg.setAttribute('role', 'dialog');
  dlg.setAttribute('aria-modal', 'true');
  dlg.setAttribute('aria-labelledby', 'dress-event dress-title');
  dlg.innerHTML = `<div class="dress-card">
      <button type="button" class="dress-close" aria-label="Close">×</button>
      <div class="dress-scroll">
        <p class="dress-event" id="dress-event"></p>
        <h2 class="dress-title" id="dress-title"></h2>
        <p class="dress-temp"></p>
        <div class="dress-photo"></div>
        <div class="dress-notes">
          <section class="dress-col dress-wear">
            <h3 class="dress-col-title" id="dress-wear-title">Wear</h3>
            <div class="dress-rows">
              <div class="dress-note">
                <span class="dress-mark dress-mark-yes" aria-hidden="true">✓</span>
                <div><p class="dress-kicker">For her</p><p class="dress-line dress-girls"></p></div>
              </div>
              <div class="dress-note">
                <span class="dress-mark dress-mark-yes" aria-hidden="true">✓</span>
                <div><p class="dress-kicker">For him</p><p class="dress-line dress-guys"></p></div>
              </div>
              <div class="dress-note dress-extra" hidden>
                <span class="dress-mark dress-mark-yes" aria-hidden="true">✓</span>
                <p class="dress-line dress-extra-text"></p>
              </div>
            </div>
          </section>
          <section class="dress-col dress-avoid-col">
            <h3 class="dress-col-title" id="dress-avoid-title">Skip</h3>
            <ul class="dress-rows dress-avoid"></ul>
          </section>
        </div>
      </div>
    </div>`;
  document.body.appendChild(dlg);

  const scroller = dlg.querySelector('.dress-scroll');
  const closeBtn = dlg.querySelector('.dress-close');
  const eventEl = dlg.querySelector('.dress-event');
  const titleEl = dlg.querySelector('.dress-title');
  const tempEl = dlg.querySelector('.dress-temp');
  const photo = dlg.querySelector('.dress-photo');
  const girlsEl = dlg.querySelector('.dress-girls');
  const guysEl = dlg.querySelector('.dress-guys');
  const extraEl = dlg.querySelector('.dress-extra');
  const extraText = dlg.querySelector('.dress-extra-text');
  const avoidCol = dlg.querySelector('.dress-avoid-col');
  const avoidEl = dlg.querySelector('.dress-avoid');
  let last = null;

  const focusables = () => [...dlg.querySelectorAll('button, a, [href], [tabindex]:not([tabindex="-1"])')].filter(el => !el.disabled && !el.hidden);

  function avoidRow(text) {
    const li = document.createElement('li');
    li.className = 'dress-note';
    const mark = document.createElement('span');
    mark.className = 'dress-mark dress-mark-no';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = '✕';
    const line = document.createElement('p');
    line.className = 'dress-line';
    line.textContent = text;
    li.append(mark, line);
    return li;
  }

  function fill(board) {
    eventEl.textContent = board.event;
    titleEl.textContent = board.code;
    tempEl.textContent = board.temp;
    girlsEl.textContent = board.girls;
    guysEl.textContent = board.guys;
    extraEl.hidden = !board.note;
    extraText.textContent = board.note || '';
    const skipped = board.avoid || [];
    avoidCol.hidden = !skipped.length;
    avoidEl.replaceChildren(...skipped.map(avoidRow));
    const pic = document.createElement('picture');
    const source = document.createElement('source');
    source.media = '(max-width: 640px)';
    // Reception images moved. Other boards keep their versions.
    const mobileV = board.id === 'afterparty' ? '' : board.id === 'brunch' ? '?v=4' : board.id === 'welcome' ? '?v=7' : board.id === 'reception' ? '?v=6' : '?v=5';
    const desktopV = board.id === 'afterparty' ? '?v=1' : board.id === 'brunch' ? '?v=5' : board.id === 'welcome' ? '?v=8' : board.id === 'reception' ? '?v=7' : '?v=6';
    source.srcset = `images/dress-code/${board.id}-mobile.jpg${mobileV}`;
    const img = document.createElement('img');
    img.src = `images/dress-code/${board.id}-desktop.jpg${desktopV}`;
    img.alt = board.alt;
    pic.append(source, img);
    photo.replaceChildren(pic);
  }

  function open(id, trigger) {
    const board = DRESS_BOARDS.find(d => d.id === id);
    if (!board) return;
    last = trigger || document.activeElement;
    fill(board);
    dlg.hidden = false;
    scroller.scrollTop = 0;
    document.documentElement.classList.add('dress-lock');
    closeBtn.focus();
  }

  function close() {
    if (dlg.hidden) return;
    dlg.hidden = true;
    document.documentElement.classList.remove('dress-lock');
    if (last && last.focus) last.focus();
  }

  links.forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    open(a.dataset.dress, a);
  }));
  closeBtn.addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  document.addEventListener('keydown', e => {
    if (dlg.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const nodes = focusables();
    if (!nodes.length) return;
    const first = nodes[0], end = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
    else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
  });
}

initDressBoards();
