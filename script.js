(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const overviewBtn = document.getElementById('overviewBtn');
  const currentLabel = document.getElementById('currentSlide');
  const totalLabel = document.getElementById('totalSlides');
  const progressBar = document.getElementById('progressBar');
  const overview = document.getElementById('overview');
  const overviewGrid = document.getElementById('overviewGrid');
  const hint = document.getElementById('hint');
  let current = 0;

  const pad = number => String(number).padStart(2, '0');

  function renderOverview() {
    overviewGrid.innerHTML = '';
    slides.forEach((slide, index) => {
      const button = document.createElement('button');
      button.className = `overview-item${index === current ? ' is-current' : ''}`;
      button.innerHTML = `<span>${pad(index + 1)}</span><strong>${slide.dataset.title}</strong>`;
      button.addEventListener('click', () => {
        overview.classList.remove('is-open');
        overview.setAttribute('aria-hidden', 'true');
        show(index);
      });
      overviewGrid.appendChild(button);
    });
  }

  function show(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    currentLabel.textContent = pad(current + 1);
    totalLabel.textContent = pad(slides.length);
    progressBar.style.width = `${((current + 1) / slides.length) * 100}%`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === slides.length - 1;
    document.title = `${pad(current + 1)} · ${slides[current].dataset.title} | II-0603`;
    history.replaceState(null, '', `#${current + 1}`);
    renderOverview();
  }

  function toggleOverview() {
    const isOpen = overview.classList.toggle('is-open');
    overview.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) renderOverview();
  }

  async function toggleFullscreen() {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  }

  prevBtn.addEventListener('click', () => show(current - 1));
  nextBtn.addEventListener('click', () => show(current + 1));
  overviewBtn.addEventListener('click', toggleOverview);
  fullscreenBtn.addEventListener('click', toggleFullscreen);

  document.addEventListener('keydown', event => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(event.key)) {
      event.preventDefault();
      if (!overview.classList.contains('is-open')) show(current + 1);
    }
    if (['ArrowLeft', 'PageUp', 'Backspace'].includes(event.key)) {
      event.preventDefault();
      if (!overview.classList.contains('is-open')) show(current - 1);
    }
    if (event.key.toLowerCase() === 'f') toggleFullscreen();
    if (event.key.toLowerCase() === 'o') toggleOverview();
    if (event.key === 'Escape' && overview.classList.contains('is-open')) toggleOverview();
    if (event.key === 'Home') show(0);
    if (event.key === 'End') show(slides.length - 1);
  });

  let touchStart = 0;
  document.addEventListener('touchstart', event => { touchStart = event.changedTouches[0].screenX; }, { passive: true });
  document.addEventListener('touchend', event => {
    const delta = event.changedTouches[0].screenX - touchStart;
    if (Math.abs(delta) > 55) show(current + (delta < 0 ? 1 : -1));
  }, { passive: true });

  const initial = Number(location.hash.slice(1)) - 1;
  show(Number.isInteger(initial) && initial >= 0 ? initial : 0);
  window.setTimeout(() => hint.classList.add('is-hidden'), 5000);
})();
