document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('.section-4');
  const wrapper = section.querySelector('.wrapper');
  const track = section.querySelector('.slides-track');
  const originalSlides = Array.from(track.children);
  const prevBtn = section.querySelector('.arrow-left');
  const nextBtn = section.querySelector('.arrow-right');
  const currentPageEl = section.querySelector('.current-page');
  const totalPagesEl = section.querySelector('.total-pages');

  const GAP = 20;  // должен совпадать с gap в CSS (20px)

  let totalSlides = originalSlides.length;
  let visibleSlides = getVisibleSlides();
  // страниц теперь столько же, сколько слайдов (если слайдов больше, чем видимых)
  let totalPages = totalSlides > visibleSlides ? totalSlides : 1;
  let currentPage = 0;
  let autoPlayInterval = null;
  let isTransitioning = false;

  // ----- Определение количества видимых слайдов -----
  function getVisibleSlides() {
    const width = window.innerWidth;
    if (width >= 1024) return 3;
    if (width >= 768) return 2;
    return 1;
  }

  // ----- Построение бесконечной дорожки (клоны) -----
  function buildInfiniteTrack() {
    track.innerHTML = '';
    if (totalSlides <= visibleSlides) {
      originalSlides.forEach(s => track.appendChild(s));
      return;
    }
    // клоны слева (последние visibleSlides)
    for (let i = totalSlides - visibleSlides; i < totalSlides; i++) {
      track.appendChild(originalSlides[i].cloneNode(true));
    }
    // оригиналы
    originalSlides.forEach(s => track.appendChild(s));
    // клоны справа (первые visibleSlides)
    for (let i = 0; i < visibleSlides; i++) {
      track.appendChild(originalSlides[i].cloneNode(true));
    }
  }

  // ----- Расчёт ширины слайда и начальное позиционирование -----
  function setSizesAndPosition() {
    const wrapperWidth = wrapper.clientWidth;
    const slideWidth = (wrapperWidth - GAP * (visibleSlides - 1)) / visibleSlides;
    const allSlides = track.querySelectorAll('.slide');

    allSlides.forEach(slide => {
      slide.style.width = slideWidth + 'px';
    });

    const trackWidth = allSlides.length * (slideWidth + GAP) - GAP;
    track.style.width = trackWidth + 'px';

    moveToPage(currentPage, false);
  }

  // ----- Перемещение дорожки -----
  function moveToPage(page, animate = true) {
    if (totalSlides <= visibleSlides) {
      track.style.transform = 'translateX(0)';
      return;
    }
    const slideWidth = parseFloat(track.querySelector('.slide').style.width);
    const step = slideWidth + GAP;
    // page — индекс первого оригинального слайда (0..totalSlides-1)
    const offset = (visibleSlides + page) * step;

    track.style.transition = animate ? 'transform 0.5s ease' : 'none';
    track.style.transform = `translateX(-${offset}px)`;
  }

  // ----- Бесшовный возврат с клонов -----
  function handleInfiniteLoop() {
    if (totalSlides <= visibleSlides) return;
    if (currentPage >= totalSlides) {
      currentPage = 0;
      moveToPage(currentPage, false);
    } else if (currentPage < 0) {
      currentPage = totalSlides - 1;
      moveToPage(currentPage, false);
    }
  }

  // ----- Обновление счётчика -----
  function updateCounter() {
    if (totalSlides <= visibleSlides) {
      currentPageEl.textContent = '1';
      totalPagesEl.textContent = '1';
      return;
    }
    currentPageEl.textContent = currentPage + 1;
    totalPagesEl.textContent = totalPages;
  }

  // ----- Листание (покадровое) -----
  function goToNext() {
    if (isTransitioning || totalSlides <= visibleSlides) return;
    isTransitioning = true;
    currentPage++;
    moveToPage(currentPage, true);
    setTimeout(() => {
      handleInfiniteLoop();
      updateCounter();
      isTransitioning = false;
    }, 500);
  }

  function goToPrev() {
    if (isTransitioning || totalSlides <= visibleSlides) return;
    isTransitioning = true;
    currentPage--;
    moveToPage(currentPage, true);
    setTimeout(() => {
      handleInfiniteLoop();
      updateCounter();
      isTransitioning = false;
    }, 500);
  }

  // ----- Автопрокрутка -----
  function startAutoPlay() {
    stopAutoPlay();
    if (totalSlides > visibleSlides) {
      autoPlayInterval = setInterval(goToNext, 4000);
    }
  }

  function stopAutoPlay() {
    clearInterval(autoPlayInterval);
    autoPlayInterval = null;
  }

  // ----- Ресайз -----
  function onResize() {
    const newVisible = getVisibleSlides();
    if (newVisible === visibleSlides) return;

    visibleSlides = newVisible;
    if (totalSlides > visibleSlides) {
      totalPages = totalSlides;
    } else {
      totalPages = 1;
    }
    currentPage = 0;

    buildInfiniteTrack();
    setSizesAndPosition();
    updateCounter();
    startAutoPlay();
  }

  // ----- Старт -----
  function init() {
    buildInfiniteTrack();
    setSizesAndPosition();
    updateCounter();
    startAutoPlay();

    nextBtn.addEventListener('click', goToNext);
    prevBtn.addEventListener('click', goToPrev);
    wrapper.addEventListener('mouseenter', stopAutoPlay);
    wrapper.addEventListener('mouseleave', startAutoPlay);

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(onResize, 150);
    });
  }

  init();
});