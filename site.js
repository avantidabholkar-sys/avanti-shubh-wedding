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
  // Slide the bar off while scrolling down; bring it back on the way up.
  // Stay visible at the top, and while the phone menu is open (a transform
  // would also pull the fixed menu off screen).
  // The decision is made against where the page last came to rest, not frame to frame:
  // a short drag that the panel snapping pulls back no longer flicks the bar out and in.
  let restY = scrollY, restHidden = false, restTimer = 0;
  const setHidden = hide => {
    if (nav.classList.contains('nav-hidden') === hide) return; // no write when nothing changes
    nav.classList.toggle('nav-hidden', hide);
    paintCap(); // re-sample at once: the nav state decides which colour the strip takes
  };
  const pinned = y => nav.classList.contains('open') || y < 8;
  const settle = () => {
    restTimer = 0;
    const y = scrollY, d = y - restY;
    if (pinned(y)) setHidden(false);
    else if (d > 8) setHidden(true);
    else if (d < -8) setHidden(false);
    else setHidden(restHidden);
    restY = y;
    restHidden = nav.classList.contains('nav-hidden');
  };
  const frame = () => {
    navFrame = 0;
    const current = spyRead();
    paintNav();
    paintCap();
    spyApply(current);
    const y = scrollY, d = y - restY;
    if (pinned(y)) setHidden(false);
    else if (d > 120) setHidden(true);   // clearly reading on: move it out of the way now
    else if (d < -120) setHidden(false); // clearly heading back up: bring it back now
    if (y !== restY || restTimer) { clearTimeout(restTimer); restTimer = setTimeout(settle, 160); }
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
  nav.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', e => {
    setMenu(false);
    if (!a.classList.contains('nav-home')) return;
    const path = location.pathname.replace(/\/index\.html$/i, '/');
    if (path !== '/' && path !== '') return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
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
const RSVP_DIETS = ['None', 'Vegetarian', 'Non-vegetarian', 'Vegan', 'Jain', 'Gluten free', 'Dairy free'];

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
    if (e.target.name === `rsvp-diet-${slug}` && e.target.checked) {
      const boxes = [...section.querySelectorAll(`[name="rsvp-diet-${slug}"]`)];
      if (e.target.value === 'None') boxes.forEach(box => { if (box !== e.target) box.checked = false; });
      else boxes.forEach(box => { if (box.value === 'None') box.checked = false; });
    }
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
      const saved = await saveHouseholdRsvp(rsvp);
      const editing = rsvp.dataset.editing === '1';
      if (!saved.ok && editing) throw new Error('save');
      // A first reply still goes to the sheet. An edit only updates the household, so it does not add a second row.
      if (!editing) {
        try { await fetch(rsvp.action, { method: 'POST', mode: 'no-cors', body: new FormData(rsvp) }); }
        catch { if (!saved.ok) throw new Error('save'); }
      }
      const info = window.__guestInfo;
      if (saved.ok && info && saved.rsvp) info.g.rsvp = saved.rsvp;
      if (saved.ok) markRsvpDone();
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

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

const RSVP_CHECK = '<svg class="rsvp-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 7.8"/></svg>';

function markRsvpDone() {
  document.querySelectorAll('a.nav-rsvp, a.rsvp-oval').forEach(a => {
    if (a.classList.contains('rsvp-done')) return;
    const label = a.textContent.trim();
    a.classList.add('rsvp-done');
    a.insertAdjacentHTML('beforeend', RSVP_CHECK);
    a.setAttribute('aria-label', `${label}, sent`);
  });
}

function collectRsvpPeople(rsvp) {
  return [...rsvp.querySelectorAll('.rsvp-person')].map(person => {
    const slug = person.dataset.slug;
    const val = key => person.querySelector(`[name="rsvp-${key}-${slug}"]:checked`)?.value || '';
    const coming = val('overall') === 'Yes';
    const events = {};
    RSVP_EVENTS.forEach(ev => {
      const row = person.querySelector(`[data-event="${ev.key}"]`);
      if (row && row.hidden) return;
      events[ev.key] = coming && val(ev.key) === 'Attending' ? 'Attending' : 'Not attending';
    });
    const diet = coming ? [...person.querySelectorAll(`[name="rsvp-diet-${slug}"]:checked`)].map(el => el.value) : [];
    return { name: person.dataset.person, coming, events, diet };
  });
}

function summaryHtml(people) {
  return (people || []).map(p => {
    const events = RSVP_EVENTS
      .filter(ev => p.events && p.events[ev.key])
      .map(ev => `<li><span>${escHtml(ev.name)}</span><span>${p.events[ev.key] === 'Attending' ? 'Coming' : 'Not coming'}</span></li>`)
      .join('');
    const diet = (p.diet || []).join(', ');
    return `<article class="rsvp-sum-person"><h3>${escHtml(p.name)}</h3><p>${p.coming ? 'Coming' : 'Can’t make it'}</p>${p.coming && events ? `<ul>${events}</ul>` : ''}${p.coming && diet ? `<p class="rsvp-sum-diet">Dietary restrictions: ${escHtml(diet)}</p>` : ''}</article>`;
  }).join('');
}

function prefillRsvp(rsvp, people) {
  (people || []).forEach(p => {
    const box = [...rsvp.querySelectorAll('#rsvp-people input[type=checkbox]')].find(el => el.value === p.name);
    if (box) box.checked = true;
  });
  syncPersonForms(rsvp);
  (people || []).forEach(p => {
    const section = [...rsvp.querySelectorAll('.rsvp-person')].find(el => el.dataset.person === p.name);
    if (!section) return;
    const slug = section.dataset.slug;
    const overall = section.querySelector(`[name="rsvp-overall-${slug}"][value="${p.coming ? 'Yes' : 'No'}"]`);
    if (overall) { overall.checked = true; setOverall(section, !!p.coming); }
    if (!p.coming) return;
    RSVP_EVENTS.forEach(ev => {
      const val = p.events && p.events[ev.key];
      if (!val) return;
      const radio = section.querySelector(`[name="rsvp-${ev.key}-${slug}"][value="${val}"]`);
      if (radio && !radio.disabled) radio.checked = true;
    });
    (p.diet || []).forEach(d => {
      const box = [...section.querySelectorAll(`[name="rsvp-diet-${slug}"]`)].find(el => el.value === d);
      if (box) box.checked = true;
    });
  });
}

function showSavedRsvp(rsvp, view, closed) {
  const summary = document.querySelector('.rsvp-summary');
  if (!summary || !view || !view.submitted) return;
  summary.querySelector('.rsvp-summary-body').innerHTML = summaryHtml(view.people);
  const edit = summary.querySelector('#rsvp-edit');
  const note = summary.querySelector('.rsvp-summary-closed');
  if (closed) {
    edit.hidden = true;
    note.hidden = false;
    note.querySelector('a').href = smsHref();
  } else if (!edit.dataset.bound) {
    edit.dataset.bound = '1';
    edit.addEventListener('click', () => {
      rsvp.dataset.editing = '1';
      rsvp.hidden = false;
      summary.hidden = true;
      prefillRsvp(rsvp, view.people);
      const button = rsvp.querySelector('button[type=submit]');
      if (button) { button.dataset.label = 'Update reply'; button.textContent = 'Update reply'; }
      rsvp.scrollIntoView({ block: 'start' });
    });
  }
  rsvp.hidden = true;
  summary.hidden = false;
}

async function saveHouseholdRsvp(rsvp) {
  const code = localStorage.getItem('g');
  const token = localStorage.getItem('gt');
  if (!code || !token) return { ok: false };
  const res = await fetch(`${WELCOME_API}/welcome/rsvp`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, cache: 'no-store',
    body: JSON.stringify({ code, token, people: collectRsvpPeople(rsvp) }),
  });
  if (!res.ok) return { ok: false };
  return res.json();
}

// Personal pages. The two-word code from the guest's email unlocks one household. Names come back
// from the worker with that check, and this device remembers the token. A ?g= link opens the same
// door and does not include anyone's name.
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
    if (g.rsvp && g.rsvp.submitted) showSavedRsvp(rsvp, g.rsvp, g.rsvpClosed);
  }
  if (g.rsvp && g.rsvp.submitted) markRsvpDone();
}

// Guests type the two-word code from their email. The worker checks it and returns that household only.
const WELCOME_API = 'https://wedding-guest-crm.avanti-shubh.workers.dev';
const SMS_NUMBER = '+16095582901'; // "Can't find your code? Text Avanti" (Avanti's number from the guest list)
const smsHref = () => `sms:${SMS_NUMBER}`;
const clearGuest = () => { localStorage.removeItem('g'); localStorage.removeItem('gt'); };

async function unlockWithCode(pw) {
  const res = await fetch(`${WELCOME_API}/welcome/unlock`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pw }), cache: 'no-store',
  });
  if (res.ok) {
    const d = await res.json();
    return { ok: true, token: d.token, household: d.household, code: d.code };
  }
  return { ok: false, limited: res.status === 429 };
}

function gate(onUnlocked) {
  const w = document.querySelector('.welcome');
  if (!w) return;
  const codeStep = w.querySelector('.welcome-codestep');
  const codeForm = codeStep.querySelector('form');
  const codeInput = codeForm.querySelector('input');
  const codeBtn = codeForm.querySelector('button');
  const codeBad = codeStep.querySelector('.welcome-badcode');
  const codeBadText = codeBad.querySelector('.welcome-badtext');
  w.querySelectorAll('a.welcome-sms').forEach(a => { a.href = smsHref(); });

  codeForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!codeInput.value.trim()) return;
    codeBtn.disabled = true;
    codeBad.hidden = true;
    let r;
    try { r = await unlockWithCode(codeInput.value); } catch { r = { ok: false, error: true }; }
    codeBtn.disabled = false;
    if (r.ok && r.code && r.token && r.household) return onUnlocked(r.code, r.token, r.household);
    codeBadText.textContent = r.limited ? 'Too many tries. Please wait a little and try again.'
      : r.error ? 'We couldn’t check that just now. Please try again.' : 'That’s not quite right.';
    codeBad.hidden = false;
    codeInput.focus();
    codeInput.select();
  });
  codeInput.focus();
}

// Hero photo: hold it at opacity 0 only while it is still downloading, then fade it in once decoded.
(() => {
  const el = document.querySelector('.mock-hero-photo');
  if (!el) return;
  const m = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(el).backgroundImage);
  if (!m) return;
  const img = new Image();
  img.src = m[1];
  if (img.complete) return;
  const hero = el.closest('.mock-hero');
  hero.classList.add('hero-wait');
  let done = false;
  const show = () => { if (done) return; done = true; requestAnimationFrame(() => hero.classList.remove('hero-wait')); };
  img.addEventListener('load', () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(show), { once: true });
  img.addEventListener('error', show, { once: true });
  setTimeout(show, 4000); // never leave the hero dark
})();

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

// /index.html and /index.html?g= are the same page as /. Keep ?g= until the household session is stored, then drop it.
function tidyAddress(dropSearch) {
  let path = location.pathname.replace(/\/index\.html$/i, '/');
  if (!path) path = '/';
  const next = path + (dropSearch ? '' : location.search) + location.hash;
  if (location.pathname + location.search + location.hash !== next) history.replaceState(null, '', next);
}

(async () => {
  const params = new URLSearchParams(location.search);
  const hasGate = !!document.querySelector('.welcome-codestep');
  const root = document.documentElement;
  if (params.has('g') && !params.get('g')) clearGuest(); // "?g=" = not you? start over
  const linkCode = params.get('g') || '';
  tidyAddress(false);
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
      tidyAddress(true);
      root.classList.remove('gate');
      if (data) personalize(data, g);
      return;
    }
    clearGuest(); // the household's code changed or the saved token is no longer good
  }

  // Not unlocked: the pages other than the homepage send guests back to the Welcome screen.
  if (!hasGate) { location.replace(`/${linkCode ? `?g=${encodeURIComponent(linkCode)}` : ''}`); return; }
  root.classList.add('gate');
  gate((hcode, token, household) => {
    localStorage.setItem('g', hcode);
    localStorage.setItem('gt', token);
    tidyAddress(true);
    // Clicking through the welcome screen always lands at the top, on the hero (no #section jump).
    personalize(household, hcode);
    // Fade the welcome screen away over the page instead of cutting to it.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reveal = () => { root.classList.remove('gate', 'gate-leaving'); toTop(); };
    if (reduce) { reveal(); return; }
    toTop();
    root.classList.add('gate-leaving');
    setTimeout(reveal, 400);
  });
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
// Pixel sizes of the board images (desktop d, phone m), so the pop-up reserves their space.
const DRESS_SIZES = {
  welcome: { d: [1280, 460], m: [864, 1152] },
  ceremony: { d: [1280, 454], m: [864, 1152] },
  reception: { d: [1280, 534], m: [864, 1152] },
  afterparty: { d: [1280, 502], m: [789, 1068] },
  brunch: { d: [1280, 662], m: [864, 1152] },
};
const DRESS_BOARDS = [
  {
    id: 'welcome',
    event: 'Welcome Dinner',
    code: 'Beachy Cocktail Attire',
    temp: 'Evenings around 75°F',
    girls: 'Flowy midi or maxi, a skirt, a two-piece set, or a light saree.',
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
    // Real sizes, so the card keeps its height while the picture loads (no jump under the photo).
    const size = DRESS_SIZES[board.id];
    if (size) {
      [source.width, source.height] = size.m;
      [img.width, img.height] = size.d;
    }
    img.className = 'is-loading';
    const shown = () => requestAnimationFrame(() => img.classList.remove('is-loading'));
    img.addEventListener('load', () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(shown), { once: true });
    img.addEventListener('error', shown, { once: true });
    img.src = `images/dress-code/${board.id}-desktop.jpg${desktopV}`;
    img.alt = board.alt;
    pic.append(source, img);
    photo.replaceChildren(pic);
  }

  function open(id, trigger) {
    const board = DRESS_BOARDS.find(d => d.id === id);
    if (!board) return;
    if (closing) { clearTimeout(closing); closing = 0; dlg.classList.remove('is-closing'); }
    last = trigger || document.activeElement;
    fill(board);
    dlg.hidden = false;
    scroller.scrollTop = 0;
    document.documentElement.classList.add('dress-lock');
    closeBtn.focus();
  }

  let closing = 0;
  function close() {
    if (dlg.hidden || closing) return;
    const done = () => {
      closing = 0;
      dlg.classList.remove('is-closing');
      dlg.hidden = true;
      document.documentElement.classList.remove('dress-lock');
      if (last && last.focus) last.focus();
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
    dlg.classList.add('is-closing');
    closing = setTimeout(done, 200);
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


// Down arrow (home page): one tap glides to the top of the next panel. Hidden on the last panel,
// behind the welcome screen, and whenever it would sit on top of text, a photo caption or a button.
(() => {
  if (!document.body.classList.contains('home')) return;
  const PANELS = '.mock-hero, section.welcome-panel, .wedding-intro, .event-panel, .photo-band, #story, #travel, #stay, #threes, #registry, #rsvp-cta';
  const PHONE = matchMedia('(max-width: 900px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'scroll-cue';
  btn.setAttribute('aria-label', 'Scroll to the next section');
  btn.innerHTML = '<svg viewBox="0 0 26 14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1.5l12 11 12-11"/></svg>';
  btn._lift = 0;
  document.body.appendChild(btn);

  // Panel tops, plus each timeline photo on phones (the timeline is several screens tall there).
  const stops = () => {
    const list = [...document.querySelectorAll(PANELS)];
    if (PHONE.matches) list.push(...document.querySelectorAll('#story .story-title, #story .story-item'));
    return list
      .filter(el => el.offsetHeight > 0)
      .map(el => Math.round(el.getBoundingClientRect().top + scrollY - (el.matches('.story-item, .story-title') ? 24 : 0)))
      .sort((a, b) => a - b);
  };
  const maxY = () => document.documentElement.scrollHeight - innerHeight;
  const nextStop = () => {
    const y = scrollY;
    // Stops closer than a quarter of a screen (a small heading strip above its panel) are passed over.
    const next = stops().find(t => t > y + Math.max(8, innerHeight * 0.25));
    if (next == null || y >= maxY() - 8) return null;
    // A panel taller than the screen: step one screen at a time rather than skipping its middle.
    const far = next - y > innerHeight * 1.25;
    return Math.min(far ? y + Math.round(innerHeight * 0.9) : next, maxY());
  };

  const BLOCKERS = 'p, h1, h2, h3, figcaption, time, a, button:not(.scroll-cue), input, select, textarea, label, .btn, .story-caption, .weather, .mock-hero-meta';
  // What colour is behind a point: photos read as dark; otherwise the first solid background.
  const toneAt = (x, y) => {
    const hit = document.elementsFromPoint(x, y).find(e => e !== btn && !btn.contains(e) && !e.closest('.status-cap, .nav'));
    if (!hit) return { dark: false, blue: false };
    if (hit.closest('img, picture, .mock-hero, .photo-band')) return { dark: true, blue: false };
    let el = hit;
    while (el && el !== document.documentElement) {
      const m = (getComputedStyle(el).backgroundColor || '').match(/[\d.]+/g);
      if (m && m.length >= 3 && (m.length === 3 || +m[3] > 0.99)) {
        const dark = navIsDark(+m[0], +m[1], +m[2]);
        return { dark, blue: !dark && !!hit.closest('#travel') };
      }
      el = el.parentElement;
    }
    return { dark: false, blue: false };
  };
  const hero = document.querySelector('.mock-hero');
  const heroMeta = document.querySelector('.mock-hero-meta');
  let frame = 0;
  const paint = () => {
    frame = 0;
    if (document.documentElement.classList.contains('gate')) { btn.classList.remove('is-shown'); return; }
    // On the hero the date line sits at the very bottom, so the arrow rests just above it.
    // Layout box without the transform (offsetTop ignores it), so a lift still gliding doesn't skew the checks.
    const baseTop = btn.offsetTop, baseLeft = btn.offsetLeft, size = btn.offsetWidth;
    let lift = 0;
    if (hero && heroMeta && hero.getBoundingClientRect().bottom >= innerHeight - 2) {
      lift = Math.max(0, Math.round(baseTop + size - heroMeta.getBoundingClientRect().top + 6));
    }
    if (lift !== btn._lift) { btn._lift = lift; btn.style.setProperty('--cue-lift', -lift + 'px'); }
    const r0 = { left: baseLeft, right: baseLeft + size, top: baseTop - lift, bottom: baseTop - lift + size };
    const r = { left: r0.left + 4, right: r0.right - 4, top: r0.top + 4, bottom: r0.bottom - 4 };
    // Never sit on top of text or a button: hide while anything readable is under it.
    let covered = false;
    for (const el of document.querySelectorAll(BLOCKERS)) {
      if (el.closest('.nav, .dress-modal, .amenity-modal, .welcome, .scroll-cue')) continue;
      const b = el.getBoundingClientRect();
      if (!b.width || b.bottom < r.top || b.top > r.bottom || b.right < r.left || b.left > r.right) continue;
      covered = true;
      break;
    }
    btn.classList.toggle('is-shown', !covered && nextStop() != null);
    // Colour: sample both sides; where two panels meet (desktop split panels) use the light chip.
    const cy = (r0.top + r0.bottom) / 2, cx = (r0.left + r0.right) / 2;
    const L = toneAt(cx - 16, cy), R = toneAt(cx + 16, cy);
    const split = L.dark !== R.dark;
    btn.classList.toggle('cue-split', split);
    btn.classList.toggle('cue-on-dark', !split && L.dark);
    btn.classList.toggle('cue-on-blue', !split && (L.blue || R.blue));
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };

  btn.addEventListener('click', () => {
    const to = nextStop();
    if (to == null) return;
    window.scrollTo({ top: to, behavior: reduce.matches ? 'auto' : 'smooth' });
  });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('load', schedule);
  new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  schedule();
})();
