/* =========================================================
   КамчаткаТуры — основная логика
   ========================================================= */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initBurger();
  initSlider();
  initBookingForm();
});

/* ---------------------------------------------------------
   1. Год в футере
   --------------------------------------------------------- */
function initYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/* ---------------------------------------------------------
   2. Бургер-меню (мобильная навигация)
   --------------------------------------------------------- */
function initBurger() {
  const burger = document.getElementById("burger");
  const nav = document.querySelector(".nav");
  if (!burger || !nav) return;

  const closeMenu = () => {
    burger.classList.remove("is-active");
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  };

  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    burger.classList.toggle("is-active", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  // Закрываем меню при клике по ссылке
  nav.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // Закрываем при клике вне меню
  document.addEventListener("click", (e) => {
    if (!nav.classList.contains("is-open")) return;
    if (nav.contains(e.target) || burger.contains(e.target)) return;
    closeMenu();
  });

  // Закрываем по Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  // Сбрасываем меню при переходе на десктоп
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMenu();
  });
}

/* ---------------------------------------------------------
   3. Слайдер туров
   --------------------------------------------------------- */
function initSlider() {
  const track = document.getElementById("sliderTrack");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const dotsContainer = document.getElementById("sliderDots");

  if (!track || !prevBtn || !nextBtn || !dotsContainer) return;

  const slides = Array.from(track.children);
  const total = slides.length;
  if (total === 0) return;

  let currentIndex = 0;
  let autoplayId = null;

  /* --- Построение точек навигации --- */
  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "slider__dot";
    dot.setAttribute("aria-label", `Перейти к туру ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsContainer.appendChild(dot);
    return dot;
  });

  /* --- Переключение на слайд --- */
  function goTo(index) {
    currentIndex = (index + total) % total;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === currentIndex);
    });

    // Скрываем невидимые слайды от скринридеров
    slides.forEach((slide, i) => {
      slide.setAttribute("aria-hidden", String(i !== currentIndex));
    });
  }

  /* --- Кнопки --- */
  prevBtn.addEventListener("click", () => {
    goTo(currentIndex - 1);
    restartAutoplay();
  });

  nextBtn.addEventListener("click", () => {
    goTo(currentIndex + 1);
    restartAutoplay();
  });

  /* --- Автопрокрутка --- */
  function startAutoplay() {
    autoplayId = setInterval(() => goTo(currentIndex + 1), 5000);
  }

  function stopAutoplay() {
    if (autoplayId) {
      clearInterval(autoplayId);
      autoplayId = null;
    }
  }

  function restartAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  // Пауза при наведении / фокусе на слайдере
  const slider = document.getElementById("slider");
  if (slider) {
    slider.addEventListener("mouseenter", stopAutoplay);
    slider.addEventListener("mouseleave", startAutoplay);
    slider.addEventListener("focusin", stopAutoplay);
    slider.addEventListener("focusout", startAutoplay);
  }

  /* --- Свайпы для тач-устройств --- */
  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
      stopAutoplay();
    },
    { passive: true }
  );

  track.addEventListener(
    "touchend",
    (e) => {
      touchEndX = e.changedTouches[0].clientX;
      const delta = touchEndX - touchStartX;
      const threshold = 50;

      if (Math.abs(delta) > threshold) {
        goTo(delta < 0 ? currentIndex + 1 : currentIndex - 1);
      }
      startAutoplay();
    },
    { passive: true }
  );

  /* --- Клавиатура --- */
  document.addEventListener("keydown", (e) => {
    // Только если слайдер в зоне видимости и фокус не в поле ввода
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "ArrowLeft") {
      goTo(currentIndex - 1);
      restartAutoplay();
    }
    if (e.key === "ArrowRight") {
      goTo(currentIndex + 1);
      restartAutoplay();
    }
  });

  /* --- Инициализация --- */
  goTo(0);
  startAutoplay();
}

/* ---------------------------------------------------------
   4. Форма заявки — валидация и отправка
   --------------------------------------------------------- */
function initBookingForm() {
  const form = document.getElementById("bookingForm");
  const messageEl = document.getElementById("formMessage");
  if (!form || !messageEl) return;

  const nameInput = document.getElementById("name");
  const phoneInput = document.getElementById("phone");
  const tourSelect = document.getElementById("tour");

  /* --- Утилита: показать сообщение --- */
  function setMessage(text, type) {
    messageEl.textContent = text;
    messageEl.classList.remove("is-error", "is-success");
    if (type) messageEl.classList.add(type);
  }

  /* --- Утилита: пометить поле --- */
  function setFieldState(input, isValid) {
    const field = input.closest(".form__field");
    if (!field) return;
    field.classList.toggle("is-invalid", !isValid);
    field.classList.toggle("is-valid", isValid);
  }

  function clearFieldState(input) {
    const field = input.closest(".form__field");
    if (!field) return;
    field.classList.remove("is-invalid", "is-valid");
  }

  /* --- Валидаторы --- */
  const isValidName = (value) => {
    const trimmed = value.trim();
    return trimmed.length >= 2 && /^[A-Za-zА-Яа-яЁё\s-]+$/.test(trimmed);
  };

  const isValidPhone = (value) => {
    // Разрешаем +7, 8, скобки, пробелы, дефисы
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 12;
  };

  /* --- Валидация при вводе --- */
  nameInput.addEventListener("input", () => {
    if (nameInput.value.trim() === "") {
      clearFieldState(nameInput);
    } else {
      setFieldState(nameInput, isValidName(nameInput.value));
    }
  });

  phoneInput.addEventListener("input", () => {
    if (phoneInput.value.trim() === "") {
      clearFieldState(phoneInput);
    } else {
      setFieldState(phoneInput, isValidPhone(phoneInput.value));
    }
  });

  tourSelect.addEventListener("change", () => {
    setFieldState(tourSelect, tourSelect.value !== "");
  });

  /* --- Автоформат телефона --- */
  phoneInput.addEventListener("blur", () => {
    const raw = phoneInput.value.replace(/\D/g, "");
    if (!raw) return;

    let normalized = raw;
    if (normalized.startsWith("8")) {
      normalized = "7" + normalized.slice(1);
    }
    if (!normalized.startsWith("7")) {
      normalized = "7" + normalized;
    }

    const digits = normalized.slice(0, 11); // 7 + 10 цифр
    const p = digits.slice(1);

    let formatted = "+7";
    if (p.length > 0) formatted += ` (${p.slice(0, 3)}`;
    if (p.length >= 3) formatted += ")";
    if (p.length > 3) formatted += ` ${p.slice(3, 6)}`;
    if (p.length > 6) formatted += `-${p.slice(6, 8)}`;
    if (p.length > 8) formatted += `-${p.slice(8, 10)}`;

    phoneInput.value = formatted;
    setFieldState(phoneInput, isValidPhone(phoneInput.value));
  });

  /* --- Отправка --- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameValid = isValidName(nameInput.value);
    const phoneValid = isValidPhone(phoneInput.value);
    const tourValid = tourSelect.value !== "";

    setFieldState(nameInput, nameValid);
    setFieldState(phoneInput, phoneValid);
    setFieldState(tourSelect, tourValid);

    if (!nameValid) {
      setMessage("Пожалуйста, укажите корректное имя (минимум 2 буквы).", "is-error");
      nameInput.focus();
      return;
    }

    if (!phoneValid) {
      setMessage("Введите корректный номер телефона (10–12 цифр).", "is-error");
      phoneInput.focus();
      return;
    }

    if (!tourValid) {
      setMessage("Пожалуйста, выберите тур.", "is-error");
      tourSelect.focus();
      return;
    }

    // Имитация успешной отправки
    const tourName = tourSelect.options[tourSelect.selectedIndex].text;
    setMessage(
      `Спасибо, ${nameInput.value.trim()}! Заявка на «${tourName}» отправлена. Мы свяжемся с вами в течение дня.`,
      "is-success"
    );

    form.reset();
    [nameInput, phoneInput, tourSelect].forEach(clearFieldState);

    // Плавный скролл к сообщению
    messageEl.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}