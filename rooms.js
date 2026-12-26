// Rooms page mockup: room cards + Marriott-style room detail modal.
// Specs are taken from Marriott's St. Regis Kanai rooms page (cunxr), "View More" details.
// Photos are Marriott's official room photos, saved locally in images/rooms/.

// Paste Tania's Reslink checkout link here when it arrives. While empty, "Book now"
// shows "Booking link coming soon." instead.
const ST_REGIS_CHECKOUT_URL = "";

const ROOMS = [
  {
    id: "deluxe-king",
    specs: ["1 King", "592 sq ft", "Up to 2 adults", "Ocean view"],
    highlights: [
      ["terrace", "Private ocean-view terrace", "Your own terrace with ocean views"],
      ["butler", "Butler service", "Ask for pressing & ironing, morning coffee or tea, unpacking, and more"],
      ["breakfast", "Breakfast included", "Daily breakfast with our wedding block"],
      ["bath", "Marble bath", "Separate bathtub and shower, with double vanities"],
    ],
    amenities: [["terrace", "Ocean view terrace"], ["ac", "Air-conditioned"], ["bath", "Marble bathroom"], ["tub", "Separate bathtub and shower"], ["service", "24-hour room service"], ["minibar", "Minibar"], ["coffee", "Coffee/tea maker"], ["wifi", "Complimentary Wi-Fi"]],
    more: [["linens", "Duvet and Frette luxury linens"], ["safe", "In-room safe"], ["water", "Complimentary bottled water"], ["robes", "Robes and slippers"], ["mirror", "Lighted makeup mirror"], ["crib", "Cribs available"], ["connect", "Connecting rooms available (some rooms)"]],
    name: "Deluxe King",
    highlight: "Ocean view terrace",
    rate: "$400",
    summary: "Guest room, 1 King, Ocean view, Terrace",
    facts: [["Size", "592 sq ft / 55 m²"], ["Bed", "1 King"], ["Max occupancy", "2 adults"], ["Outside", "Terrace"]],
    details: [
      ["Beds and bedding", ["1 King", "Duvet and Frette luxury linens", "Cribs available"]],
      ["Room features", ["Air-conditioned", "Ocean view terrace", "Connecting rooms available (some rooms)"]],
      ["Bath", ["Marble bathroom", "Separate bathtub and shower", "Double vanities", "Lighted makeup mirror", "Robes and slippers"]],
      ["In the room", ["24-hour room service", "Minibar", "Coffee/tea maker", "Complimentary bottled water", "Complimentary Wi-Fi", "In-room safe"]],
      ["Service", ["Butler service (ironing, morning coffee & tea, unpacking)"]],
    ],
    photos: [
      ["images/rooms/deluxe-king-1.jpg", "Bedroom"],
      ["images/rooms/deluxe-king-2.jpg", "Terrace"],
      ["images/rooms/deluxe-king-3.jpg", "Bathroom"],
      ["images/rooms/deluxe-king-4.jpg", "Tub and shower"],
    ],
  },
  {
    id: "deluxe-two-queen",
    specs: ["2 Queen", "592 sq ft", "Up to 3 adults (or 2 + 2 kids)", "Ocean view"],
    highlights: [
      ["terrace", "Private ocean-view terrace", "Your own terrace with ocean views"],
      ["butler", "Butler service", "Ask for pressing & ironing, morning coffee or tea, unpacking, and more"],
      ["breakfast", "Breakfast included", "Daily breakfast with our wedding block"],
      ["bath", "Marble bath with whirlpool tub", "Separate bathtub and shower, with double vanities"],
    ],
    amenities: [["terrace", "Ocean view terrace"], ["ac", "Air-conditioned"], ["bath", "Marble bathroom"], ["tub", "Whirlpool tub"], ["service", "24-hour room service"], ["minibar", "Minibar"], ["coffee", "Coffee/tea maker"], ["wifi", "Complimentary Wi-Fi"]],
    more: [["tub", "Separate bathtub and shower"], ["linens", "Duvet and Frette luxury linens"], ["safe", "In-room safe"], ["water", "Complimentary bottled water"], ["robes", "Robes and slippers"], ["crib", "Cribs available"], ["connect", "Connecting rooms available (some rooms)"]],
    name: "Deluxe Two Queen",
    highlight: "Ocean view terrace",
    rate: "$409",
    summary: "Guest room, 2 Queen, Ocean view, Terrace",
    facts: [["Size", "592 sq ft / 55 m²"], ["Beds", "2 Queen"], ["Max occupancy", "3 adults (or 2 adults + 2 kids)"], ["Outside", "Terrace"]],
    details: [
      ["Beds and bedding", ["2 Queen", "Duvet and Frette luxury linens", "Cribs available"]],
      ["Room features", ["Air-conditioned", "Ocean view terrace", "Connecting rooms available (some rooms)"]],
      ["Bath", ["Marble bathroom", "Separate bathtub and shower", "Whirlpool tub", "Double vanities", "Robes and slippers"]],
      ["In the room", ["24-hour room service", "Minibar", "Coffee/tea maker", "Complimentary bottled water", "Complimentary Wi-Fi", "In-room safe"]],
      ["Service", ["Butler service (ironing, morning coffee & tea, unpacking)"]],
    ],
    photos: [
      ["images/rooms/deluxe-two-queen-1.jpg", "Bedroom"],
      ["images/rooms/deluxe-two-queen-2.jpg", "Bedroom"],
      ["images/rooms/deluxe-two-queen-3.jpg", "Terrace"],
      ["images/rooms/deluxe-two-queen-4.jpg", "Bathroom"],
    ],
  },
  {
    id: "grand-luxe-king",
    specs: ["1 King", "592 sq ft", "Up to 2 adults", "Ocean view"],
    highlights: [
      ["pool", "Private plunge pool", "Your own plunge pool on the terrace"],
      ["butler", "Butler service", "Ask for pressing & ironing, morning coffee or tea, unpacking, and more"],
      ["breakfast", "Breakfast included", "Daily breakfast with our wedding block"],
      ["bath", "Marble bath", "Separate bathtub and shower, with double vanities"],
    ],
    amenities: [["pool", "Private plunge pool"], ["terrace", "Terrace"], ["ac", "Air-conditioned"], ["bath", "Marble bathroom"], ["tub", "Separate bathtub and shower"], ["service", "24-hour room service"], ["minibar", "Minibar"], ["wifi", "Complimentary Wi-Fi"]],
    more: [["coffee", "Coffee/tea maker"], ["linens", "Duvet and Frette luxury linens"], ["safe", "In-room safe"], ["water", "Complimentary bottled water"], ["robes", "Robes and slippers"], ["mirror", "Lighted makeup mirror"], ["crib", "Cribs available"], ["connect", "Connecting rooms available (some rooms)"]],
    name: "Grand Luxe King",
    highlight: "Plunge pool",
    rate: "$490",
    summary: "Guest room, 1 King, Ocean view, Private pool, Terrace",
    facts: [["Size", "592 sq ft / 55 m²"], ["Bed", "1 King"], ["Max occupancy", "2 adults"], ["Outside", "Private plunge pool, terrace"]],
    details: [
      ["Beds and bedding", ["1 King", "Duvet and Frette luxury linens", "Cribs available"]],
      ["Room features", ["Air-conditioned", "Private plunge pool", "Terrace", "Connecting rooms available (some rooms)"]],
      ["Bath", ["Marble bathroom", "Separate bathtub and shower", "Double vanities", "Lighted makeup mirror", "Robes and slippers"]],
      ["In the room", ["24-hour room service", "Minibar", "Coffee/tea maker", "Complimentary bottled water", "Complimentary Wi-Fi", "In-room safe"]],
      ["Service", ["Butler service (ironing, morning coffee & tea, unpacking)"]],
    ],
    photos: [
      ["images/rooms/grand-luxe-king-2.jpg", "Plunge pool terrace"],
      ["images/rooms/grand-luxe-king-1.jpg", "Bedroom"],
      ["images/rooms/grand-luxe-king-3.jpg", "Bathroom"],
      ["images/rooms/grand-luxe-king-4.jpg", "Tub and shower"],
    ],
  },
  {
    id: "grand-luxe-two-queen",
    specs: ["2 Queen", "592 sq ft", "Up to 3 adults (or 2 + 2 kids)", "Ocean view"],
    highlights: [
      ["pool", "Private plunge pool", "Your own plunge pool on the terrace"],
      ["butler", "Butler service", "Ask for pressing & ironing, morning coffee or tea, unpacking, and more"],
      ["breakfast", "Breakfast included", "Daily breakfast with our wedding block"],
      ["bath", "Marble bath", "Separate bathtub and shower, with double vanities"],
    ],
    amenities: [["pool", "Private plunge pool"], ["terrace", "Terrace"], ["ac", "Air-conditioned"], ["bath", "Marble bathroom"], ["tub", "Separate bathtub and shower"], ["service", "24-hour room service"], ["minibar", "Minibar"], ["wifi", "Complimentary Wi-Fi"]],
    more: [["coffee", "Coffee/tea maker"], ["linens", "Duvet and Frette luxury linens"], ["safe", "In-room safe"], ["water", "Complimentary bottled water"], ["robes", "Robes and slippers"], ["mirror", "Lighted makeup mirror"], ["crib", "Cribs available"], ["connect", "Connecting rooms available (some rooms)"]],
    name: "Grand Luxe Two Queen",
    highlight: "Plunge pool",
    rate: "$499",
    summary: "Guest room, 2 Queen, Ocean view, Private pool, Terrace",
    facts: [["Size", "592 sq ft / 55 m²"], ["Beds", "2 Queen"], ["Max occupancy", "3 adults (or 2 adults + 2 kids)"], ["Outside", "Private plunge pool, terrace"]],
    details: [
      ["Beds and bedding", ["2 Queen", "Duvet and Frette luxury linens", "Cribs available"]],
      ["Room features", ["Air-conditioned", "Private plunge pool", "Terrace", "Connecting rooms available (some rooms)"]],
      ["Bath", ["Marble bathroom", "Separate bathtub and shower", "Double vanities", "Lighted makeup mirror", "Robes and slippers"]],
      ["In the room", ["24-hour room service", "Minibar", "Coffee/tea maker", "Complimentary bottled water", "Complimentary Wi-Fi", "In-room safe"]],
      ["Service", ["Butler service (ironing, morning coffee & tea, unpacking)"]],
    ],
    photos: [
      ["images/rooms/grand-luxe-two-queen-1.jpg", "Bedroom"],
      ["images/rooms/grand-luxe-two-queen-2.jpg", "Plunge pool terrace"],
      ["images/rooms/grand-luxe-two-queen-3.jpg", "Bathroom"],
      ["images/rooms/grand-luxe-two-queen-4.jpg", "Tub and shower"],
    ],
  },
];

(function () {
  const grid = document.getElementById("rooms-grid");
  const modal = document.getElementById("room-modal");
  const card = modal.querySelector(".room-modal-card");
  const track = document.getElementById("room-gallery-track");
  const cap = document.getElementById("room-gallery-cap");
  const count = document.getElementById("room-gallery-count");
  let current = null;
  let slide = 0;
  let opener = null;


  // thin-stroke line icons (24px grid)
  const ICON_PATHS = {
    terrace: '<path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6"/>',
    pool: '<path d="M2 17c2 0 2-1.5 4-1.5S8 17 10 17s2-1.5 4-1.5S16 17 18 17s2-1.5 4-1.5M2 21c2 0 2-1.5 4-1.5S8 21 10 21s2-1.5 4-1.5S16 21 18 21s2-1.5 4-1.5M8 16V5a2 2 0 0 1 4 0M14 16V5a2 2 0 0 1 4 0M8 9h6M8 12.5h6"/>',
    butler: '<path d="M18 8a6 6 0 0 0-12 0c-2.5 0-4 1.2-4 2.5S4 13 7 13h10c3 0 5-1.2 5-2.5S20.5 8 18 8zM4 17h16M12 4V2.5"/>',
    breakfast: '<path d="M4 10h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-4zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M7 3.5c0 1 1 1.5 1 2.5M11 3.5c0 1 1 1.5 1 2.5M3 21.5h16"/>',
    bath: '<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2zM6 12V5.5A2.5 2.5 0 0 1 8.5 3c1.2 0 2.2.8 2.5 2M6 19l-1 2M18 19l1 2"/>',
    living: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3v-5zM6 18v2M18 18v2"/>',
    ac: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 4 12 6.5 14.5 4M9.5 20l2.5-2.5 2.5 2.5"/>',
    tub: '<path d="M4 11h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM6 11V5a2 2 0 0 1 4 0M7 18l-1 2M17 18l1 2"/>',
    service: '<path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 8V6M10.5 6h3"/>',
    minibar: '<rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M6 10h12M15 6v2M15 12.5v2"/>',
    coffee: '<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9zM16 10.5h1.5a2 2 0 0 1 0 4H16M4 21h14"/>',
    wifi: '<path d="M2.5 9.5a14 14 0 0 1 19 0M5.5 12.8a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0M12 19.2h.01"/>',
    linens: '<path d="M3 7h18v11H3zM3 10h18M7 7V5h4v2"/>',
    safe: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="11" cy="12" r="3"/><path d="M11 12h.01M17.5 9v6"/>',
    water: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    robes: '<path d="M9 3 4 6l1.5 4L7 9.5V21h10V9.5l1.5.5L20 6l-5-3-3 3-3-3zM12 6v15"/>',
    mirror: '<rect x="6" y="3" width="12" height="15" rx="6"/><path d="M12 18v3M9 21h6"/>',
    crib: '<path d="M3 6v14M21 6v14M3 9h18M3 17h18M7 9v8M11 9v8M15 9v8"/>',
    connect: '<rect x="3" y="5" width="7" height="14" rx="1"/><rect x="14" y="5" width="7" height="14" rx="1"/><path d="M10 12h4"/>',
  };
  function icon(name) {
    return '<svg class="room-ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || "") + '</svg>';
  }
  function setMore(open) {
    const more = document.getElementById("room-amenities-more");
    const toggle = document.getElementById("room-more-toggle");
    more.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Show fewer amenities" : "Show all amenities";
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const CHEV_L = '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg>';
  const CHEV_R = '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7.5 3.5L14 10l-6.5 6.5"/></svg>';

  ROOMS.forEach((room) => {
    // a div (not <button>) so the carousel arrows and dots can be real buttons
    const tile = document.createElement("div");
    tile.className = "room-tile";
    tile.dataset.room = room.id;
    tile.dataset.slide = "0";
    tile.tabIndex = 0;
    tile.setAttribute("role", "button");
    tile.setAttribute("aria-haspopup", "dialog");
    tile.setAttribute("aria-label", room.name + ", " + room.rate + " per night. View photos and details");
    const n = room.photos.length;
    tile.innerHTML =
      '<span class="room-tile-photo">' +
        '<span class="room-tile-track">' +
          room.photos.map(([src, c], i) =>
            '<span class="room-tile-slide"><img src="' + src + '" alt="' + esc(room.name + ", " + c.toLowerCase()) + '" decoding="async"' + (i ? ' loading="lazy"' : "") + ' draggable="false"></span>'
          ).join("") +
        '</span>' +
        (n > 1
          ? '<button type="button" class="room-tile-nav prev" aria-label="Previous photo of ' + esc(room.name) + '">' + CHEV_L + '</button>' +
            '<button type="button" class="room-tile-nav next" aria-label="Next photo of ' + esc(room.name) + '">' + CHEV_R + '</button>' +
            '<span class="room-tile-dots">' +
              room.photos.map((_, i) => '<button type="button" class="room-tile-dot' + (i ? "" : " is-active") + '" data-i="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + n + '"' + (i ? "" : ' aria-current="true"') + '></button>').join("") +
            '</span>'
          : "") +
      '</span>' +
      '<span class="room-tile-body">' +
        '<span class="room-tile-name">' + esc(room.name) + '</span>' +
        '<span class="room-tile-highlight">' + esc(room.highlight) + '</span>' +
        '<span class="room-tile-foot">' +
          '<span class="room-tile-rate">' + esc(room.rate) + '<small> / night</small></span>' +
          '<span class="room-tile-cue" aria-hidden="true">Details' +
            '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7.5 3.5L14 10l-6.5 6.5"/></svg>' +
          '</span>' +
        '</span>' +
      '</span>';

    const tileTrack = tile.querySelector(".room-tile-track");
    const dots = Array.from(tile.querySelectorAll(".room-tile-dot"));
    function showTileSlide(i) {
      const k = ((i % n) + n) % n;
      tile.dataset.slide = String(k);
      tileTrack.style.transform = "translateX(" + (-k * 100) + "%)";
      dots.forEach((d, di) => {
        d.classList.toggle("is-active", di === k);
        if (di === k) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
      });
    }
    const step = (dir) => showTileSlide(Number(tile.dataset.slide) + dir);

    // arrows and dots cycle the photo without opening the modal
    tile.querySelectorAll(".room-tile-nav, .room-tile-dot").forEach((ctl) => {
      ctl.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (ctl.classList.contains("room-tile-dot")) showTileSlide(Number(ctl.dataset.i));
        else step(ctl.classList.contains("next") ? 1 : -1);
      });
      ctl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); });
    });

    // horizontal swipe on touch; a swipe must not also open the modal
    let tx = null, ty = null, swiped = false;
    const photo = tile.querySelector(".room-tile-photo");
    photo.addEventListener("touchstart", (e) => {
      tx = e.touches[0].clientX; ty = e.touches[0].clientY; swiped = false;
    }, { passive: true });
    photo.addEventListener("touchend", (e) => {
      if (tx === null) return;
      const dx = e.changedTouches[0].clientX - tx;
      const dy = e.changedTouches[0].clientY - ty;
      tx = ty = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        swiped = true;
        step(dx < 0 ? 1 : -1);
      }
    });

    const open = () => openRoom(room, tile, Number(tile.dataset.slide));
    tile.addEventListener("click", () => {
      if (swiped) { swiped = false; return; }
      open();
    });
    tile.addEventListener("keydown", (e) => {
      if (e.target !== tile) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
    grid.appendChild(tile);
  });

  function renderSlide() {
    const n = current.photos.length;
    slide = (slide + n) % n;
    track.style.transform = "translateX(" + (-slide * 100) + "%)";
    cap.textContent = current.photos[slide][1];
    count.textContent = String(slide + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
  }

  function openRoom(room, from, startAt) {
    current = room;
    slide = startAt || 0;
    opener = from || null;
    track.innerHTML = room.photos.map(([src, c]) =>
      '<div class="room-gallery-slide"><img src="' + src + '" alt="' + esc(room.name + ", " + c.toLowerCase()) + '"></div>'
    ).join("");
    renderSlide();
    document.getElementById("room-modal-title").textContent = room.name;
    document.getElementById("room-specs").textContent = room.specs.join("  \u00b7  ");
    document.getElementById("room-highlights").innerHTML = room.highlights.map(([ic, t, d]) =>
      '<li class="room-highlight">' + icon(ic) + '<span><strong>' + esc(t) + '</strong><span>' + esc(d) + '</span></span></li>'
    ).join("");
    const amenity = ([ic, label]) => '<li>' + icon(ic) + '<span>' + esc(label) + '</span></li>';
    document.getElementById("room-amenities").innerHTML = room.amenities.map(amenity).join("");
    document.getElementById("room-amenities-extra").innerHTML = room.more.map(amenity).join("");
    setMore(false);
    ["room-modal-rate", "room-bar-rate"].forEach((id) => { document.getElementById(id).textContent = room.rate; });

    [["room-book-btn", "room-book-soon", "room-book-soon-btn"], ["room-bar-book-btn", "room-bar-soon", "room-bar-soon-btn"]].forEach(([b, s, sb]) => {
      const book = document.getElementById(b);
      const soon = document.getElementById(s);
      const soonBtn = document.getElementById(sb);
      if (ST_REGIS_CHECKOUT_URL) {
        book.href = ST_REGIS_CHECKOUT_URL;
        book.hidden = false;
        soon.hidden = true;
        soonBtn.hidden = true;
      } else {
        book.hidden = true;
        soonBtn.hidden = false;
        soon.hidden = true;
      }
    });

    modal.hidden = false;
    document.documentElement.classList.add("room-modal-lock");
    document.getElementById("room-modal-scroll").scrollTop = 0;
    modal.querySelector(".room-modal-close").focus({ preventScroll: true });
    if (history.replaceState) history.replaceState(null, "", "#" + room.id);
  }

  function closeRoom() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.documentElement.classList.remove("room-modal-lock");
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    if (opener) opener.focus({ preventScroll: true });
  }

  modal.querySelector(".room-modal-close").addEventListener("click", closeRoom);
  document.getElementById("room-more-toggle").addEventListener("click", (e) => {
    setMore(e.currentTarget.getAttribute("aria-expanded") !== "true");
  });
  modal.addEventListener("click", (e) => { if (e.target === modal) closeRoom(); });
  modal.querySelector(".room-gallery-nav.prev").addEventListener("click", () => { slide--; renderSlide(); });
  modal.querySelector(".room-gallery-nav.next").addEventListener("click", () => { slide++; renderSlide(); });

  // swipe on touch screens
  let touchX = null;
  const gallery = modal.querySelector(".room-gallery");
  gallery.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  gallery.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) { slide += dx < 0 ? 1 : -1; renderSlide(); }
    touchX = null;
  });

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeRoom();
    if (e.key === "ArrowLeft") { slide--; renderSlide(); }
    if (e.key === "ArrowRight") { slide++; renderSlide(); }
  });

  // open directly from a link like rooms.html#grand-luxe-king
  const wanted = ROOMS.find((r) => "#" + r.id === location.hash);
  if (wanted) openRoom(wanted, null);
})();
