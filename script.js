(() => {
  // Páginas del calendario en orden cronológico exacto (tamaño web, protegidas contra guardado directo)
  const PAGES = [
    {
      label: "Portada",
      src: "assets/00-portada.jpg",
      alt: "Portada del Calendario Coloreao 2027 dibujada a mano",
      accent: "#73913D",
      accentSoft: "rgba(115, 145, 61, 0.30)",
    },
    {
      label: "Enero",
      src: "assets/01-enero.jpg?v=8",
      alt: "Enero 2027 — Perrito patinando y osito tomando chocolate caliente",
      accent: "#3E7DB5",
      accentSoft: "rgba(62, 125, 181, 0.31)",
    },
    {
      label: "Febrero",
      src: "assets/02-febrero.jpg?v=8",
      alt: "Febrero 2027 — Tarde tranquila leyendo con vinilos en el sofá",
      accent: "#D48E24",
      accentSoft: "rgba(212, 142, 36, 0.32)",
    },
    {
      label: "Marzo",
      src: "assets/03-marzo.jpg?v=8",
      alt: "Marzo 2027 — Gatitos volando una cometa y escuchando música en el prado",
      accent: "#6A8B3C",
      accentSoft: "rgba(106, 139, 60, 0.31)",
    },
    {
      label: "Abril",
      src: "assets/04-abril.jpg?v=8",
      alt: "Abril 2027 — Mapache y osito saltando en charcos con chubasquero",
      accent: "#2982BC",
      accentSoft: "rgba(41, 130, 188, 0.30)",
    },
    {
      label: "Mayo",
      src: "assets/05-mayo.jpg?v=8",
      alt: "Mayo 2027 — Conejito y perrito recogiendo girasoles y tulipanes",
      accent: "#C94382",
      accentSoft: "rgba(201, 67, 130, 0.28)",
    },
    {
      label: "Junio",
      src: "assets/06-junio.jpg?v=8",
      alt: "Junio 2027 — Dos focas junto a una hoguera sobre una tabla",
      accent: "#248F8E",
      accentSoft: "rgba(36, 143, 142, 0.30)",
    },
    {
      label: "Julio",
      src: "assets/07-julio.jpg?v=8",
      alt: "Julio 2027 — Conejito y perrito en la playa con sombrilla y sudoku",
      accent: "#CE951E",
      accentSoft: "rgba(206, 149, 30, 0.33)",
    },
    {
      label: "Agosto",
      src: "assets/08-agosto.jpg?v=8",
      alt: "Agosto 2027 — Oso panda DJ en una fiesta nocturna con amigos",
      accent: "#644C96",
      accentSoft: "rgba(100, 76, 150, 0.29)",
    },
    {
      label: "Septiembre",
      src: "assets/09-septiembre.jpg?v=8",
      alt: "Septiembre 2027 — Vuelta a clase con cuadernos y lápices de color",
      accent: "#7C9339",
      accentSoft: "rgba(124, 147, 57, 0.31)",
    },
    {
      label: "Octubre",
      src: "assets/10-octubre.jpg?v=8",
      alt: "Octubre 2027 — Ratón brujo y osito fantasma celebrando Halloween",
      accent: "#D46622",
      accentSoft: "rgba(212, 102, 34, 0.30)",
    },
    {
      label: "Noviembre",
      src: "assets/11-noviembre.jpg?v=8",
      alt: "Noviembre 2027 — Merienda calentita en la terraza de una cafetería",
      accent: "#356B3F",
      accentSoft: "rgba(53, 107, 63, 0.29)",
    },
    {
      label: "Diciembre",
      src: "assets/12-diciembre.jpg?v=8",
      alt: "Diciembre 2027 — Erizo y osito horneando galletas junto al árbol de Navidad",
      accent: "#C93D53",
      accentSoft: "rgba(201, 61, 83, 0.28)",
    },
  ];

  // Referencias del DOM
  const root = document.documentElement;
  const calendarBook = document.getElementById("calendarBook");
  const imgFront = document.getElementById("imgFront");
  const imgBack = document.getElementById("imgBack");
  const imgFlipFront = document.getElementById("imgFlipFront");
  const flipLayer = document.getElementById("flipLayer");
  const underShade = document.getElementById("underShade");
  const tapHint = document.getElementById("tapHint");

  // Menú desplegable
  const menuToggle = document.getElementById("menuToggle");
  const menuClose = document.getElementById("menuClose");
  const menuDrawer = document.getElementById("menuDrawer");
  const menuBackdrop = document.getElementById("menuBackdrop");
  const menuLinks = document.querySelectorAll(".menu-link");

  // Rejilla de todos los meses + lightbox
  const monthsGrid = document.getElementById("monthsGrid");
  const monthModal = document.getElementById("monthModal");
  const lightbox = document.getElementById("lightbox");
  const monthModalImg = document.getElementById("monthModalImg");
  const monthModalCaption = document.getElementById("monthModalCaption");
  const monthModalClose = document.getElementById("monthModalClose");
  const monthPrev = document.getElementById("monthPrev");
  const monthNext = document.getElementById("monthNext");

  const MONTHS = PAGES.slice(1);
  let currentIndex = 0;
  let lightboxIndex = 0;
  let isAnimating = false;
  let hasInteracted = false;
  let pointerStartX = null;
  let lightboxTouchX = null;

  // Precargar páginas del calendario para giros instantáneos
  PAGES.forEach((p) => {
    const pre = new Image();
    pre.src = p.src;
  });

  function applyTheme(page) {
    root.style.setProperty("--accent", page.accent);
    root.style.setProperty("--accent-soft", page.accentSoft);
  }

  function hideHint() {
    if (!hasInteracted) {
      hasInteracted = true;
      tapHint.classList.add("is-hidden");
    }
  }

  function goTo(targetIndex, forcedDirection = null) {
    const total = PAGES.length;
    const normalized = ((targetIndex % total) + total) % total;
    if (normalized === currentIndex || isAnimating) return;

    hideHint();
    isAnimating = true;
    calendarBook.classList.add("is-flipping");

    const direction =
      forcedDirection || (normalized > currentIndex ? "forward" : "backward");

    const fromPage = PAGES[currentIndex];
    const toPage = PAGES[normalized];

    flipLayer.classList.remove("anim-forward", "anim-backward", "is-active");
    underShade.classList.remove("anim-under");
    void flipLayer.offsetWidth;

    if (direction === "forward") {
      imgFlipFront.src = fromPage.src;
      imgBack.src = toPage.src;
      imgFront.src = toPage.src;
      imgFront.alt = toPage.alt;

      flipLayer.classList.add("is-active", "anim-forward");
      underShade.classList.add("anim-under");
    } else {
      imgBack.src = fromPage.src;
      imgFront.src = fromPage.src;
      imgFlipFront.src = toPage.src;

      flipLayer.classList.add("is-active", "anim-backward");
    }

    currentIndex = normalized;
    applyTheme(toPage);

    const duration = direction === "forward" ? 620 : 580;

    window.setTimeout(() => {
      imgFront.src = toPage.src;
      imgFront.alt = toPage.alt;
      imgBack.src = PAGES[(currentIndex + 1) % total].src;
      flipLayer.classList.remove("anim-forward", "anim-backward", "is-active");
      underShade.classList.remove("anim-under");
      calendarBook.classList.remove("is-flipping");
      isAnimating = false;
    }, duration);
  }

  function nextPage() {
    goTo(currentIndex + 1, "forward");
  }

  function prevPage() {
    goTo(currentIndex - 1, "backward");
  }

  // Clic en el calendario: cuarto izquierdo retrocede, resto avanza
  calendarBook.addEventListener("click", (event) => {
    const rect = calendarBook.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    if (clickX < rect.width * 0.24) {
      prevPage();
    } else {
      nextPage();
    }
  });

  calendarBook.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      nextPage();
    }
  });

  // Gestos táctiles (swipe) en móvil
  calendarBook.addEventListener("touchstart", (event) => {
    pointerStartX = event.touches[0].clientX;
  }, { passive: true });

  calendarBook.addEventListener("touchend", (event) => {
    if (pointerStartX === null) return;
    const deltaX = event.changedTouches[0].clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(deltaX) > 42) {
      if (deltaX < 0) nextPage();
      else prevPage();
    }
  }, { passive: true });

  // Menú desplegable superior
  function openMenu() {
    menuDrawer.hidden = false;
    menuBackdrop.hidden = false;
    menuDrawer.setAttribute("aria-hidden", "false");
    menuBackdrop.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      menuDrawer.classList.add("is-open");
      menuBackdrop.classList.add("is-open");
    });
  }

  function closeMenu() {
    if (menuDrawer.hidden) return;
    menuDrawer.classList.remove("is-open");
    menuBackdrop.classList.remove("is-open");
    menuDrawer.setAttribute("aria-hidden", "true");
    menuBackdrop.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    window.setTimeout(() => {
      menuDrawer.hidden = true;
      menuBackdrop.hidden = true;
    }, 260);
  }

  menuToggle.addEventListener("click", () => {
    if (menuDrawer.hidden) openMenu();
    else closeMenu();
  });

  menuClose.addEventListener("click", closeMenu);
  menuBackdrop.addEventListener("click", closeMenu);

  menuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
    });
  });

  // Construir rejilla 3×4 con los 12 meses por separado
  MONTHS.forEach((month, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "month-card";
    btn.setAttribute("aria-label", `Ampliar ${month.label} 2027`);

    const img = document.createElement("img");
    img.src = month.src;
    img.alt = month.alt;
    img.loading = "lazy";
    img.draggable = false;

    btn.appendChild(img);
    btn.addEventListener("click", () => openLightbox(idx));
    monthsGrid.appendChild(btn);
  });

  function renderLightbox() {
    const month = MONTHS[lightboxIndex];
    monthModalImg.src = month.src;
    monthModalImg.alt = month.alt;
    monthModalCaption.textContent = `${month.label} · 2027`;
  }

  function openLightbox(index) {
    lightboxIndex = ((index % MONTHS.length) + MONTHS.length) % MONTHS.length;
    renderLightbox();
    monthModal.hidden = false;
    monthModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function stepLightbox(delta) {
    lightboxIndex = ((lightboxIndex + delta) % MONTHS.length + MONTHS.length) % MONTHS.length;
    renderLightbox();
  }

  function closeLightbox() {
    if (monthModal.hidden) return;
    monthModal.hidden = true;
    monthModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  monthPrev.addEventListener("click", () => stepLightbox(-1));
  monthNext.addEventListener("click", () => stepLightbox(1));
  monthModalClose.addEventListener("click", closeLightbox);
  monthModal.addEventListener("click", (event) => {
    if (event.target === monthModal) closeLightbox();
  });

  // Deslizar izquierda/derecha dentro del lightbox en móvil
  lightbox.addEventListener("touchstart", (event) => {
    lightboxTouchX = event.touches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener("touchend", (event) => {
    if (lightboxTouchX === null) return;
    const dx = event.changedTouches[0].clientX - lightboxTouchX;
    lightboxTouchX = null;
    if (Math.abs(dx) > 40) {
      stepLightbox(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  // Bloquear menú contextual (clic derecho / pulsación larga) sobre las páginas del calendario
  [calendarBook, monthsGrid, monthModal].forEach((el) => {
    el.addEventListener("contextmenu", (event) => event.preventDefault());
  });

  // Navegación por teclado global (y dentro del lightbox)
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      closeLightbox();
      return;
    }
    if (!menuDrawer.hidden) return;

    if (!monthModal.hidden) {
      if (event.key === "ArrowRight") stepLightbox(1);
      else if (event.key === "ArrowLeft") stepLightbox(-1);
      return;
    }

    if (event.key === "ArrowRight") {
      nextPage();
    } else if (event.key === "ArrowLeft") {
      prevPage();
    }
  });

  // Estado inicial
  applyTheme(PAGES[0]);
})();
