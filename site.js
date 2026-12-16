/* Общий скрипт всех страниц: подсветка сегодняшнего дня, копирование телефона. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Сегодняшний день по московскому времени: 1 = понедельник … 7 = воскресенье
  var today;
  try {
    var map = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
    today = map[new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Europe/Moscow' }).format(new Date())];
  } catch (e) { today = (new Date().getDay() + 6) % 7 + 1; }
  $$('.day[data-day="' + today + '"]').forEach(function (d) {
    d.classList.add('is-today');
    var b = $('.today-badge', d);
    if (b) b.hidden = false;
  });

  // Загружаем ролик только при прокрутке до персональных тренировок.
  const clip = document.querySelector('.personal-photo');
  if (clip && 'IntersectionObserver' in window &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
    let autoPlay = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.25) {
        clip.pause();
      } else if (autoPlay) {
        clip.play().catch(() => { autoPlay = false; });
      }
    }, { threshold: 0.25 });
    clip.addEventListener('pause', () => {
      const bounds = clip.getBoundingClientRect();
      const visible = Math.min(innerHeight, bounds.bottom) - Math.max(0, bounds.top);
      if (visible >= bounds.height / 4) autoPlay = false;
    });
    observer.observe(clip);
  }

  document.querySelectorAll('[data-copy]').forEach(button => {
    const label = button.textContent;
    let reset;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = 'Номер скопирован';
      } catch {
        const number = button.parentElement.querySelector('a[href^="tel:"]');
        const range = document.createRange();
        range.selectNodeContents(number);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = 'Скопируйте выделенный номер';
      }
      reset = setTimeout(() => { button.textContent = label; }, 3000);
    });
  });
})();

(() => {
  const notice = document.querySelector("[data-cookie-notice]");
  if (!notice) return;

  const bottom = notice.closest(".site-bottom");
  const mobileBar = bottom.querySelector(".mobile-bar");
  function reserveSpace() {
    const fixed = getComputedStyle(bottom).position === "fixed" ? bottom : mobileBar;
    document.documentElement.style.setProperty("--bottom-height", fixed.offsetHeight + "px");
  }
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(reserveSpace);
    observer.observe(bottom);
    observer.observe(mobileBar);
  }
  window.addEventListener("resize", reserveSpace);
  reserveSpace();

  const dismissalKey = "gb-cookie-notice-dismissed";
  try {
    if (sessionStorage.getItem(dismissalKey) === "1") return;
  } catch {
    // The notice still works when browser storage is unavailable.
  }

  notice.querySelector("[data-dismiss-cookie-notice]").addEventListener("click", () => {
    notice.hidden = true;
    reserveSpace();
    try {
      sessionStorage.setItem(dismissalKey, "1");
    } catch {
      // Closing the notice does not depend on browser storage.
    }
  });
  notice.hidden = false;
  reserveSpace();
})();
