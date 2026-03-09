document.addEventListener("DOMContentLoaded", () => {
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      mainNav.classList.toggle("is-open");
      navToggle.classList.toggle("is-open");
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        navToggle.classList.remove("is-open");
      });
    });
  }

  const slider = document.getElementById("gallerySlider");
  if (slider) {
    const track = slider.querySelector(".slider-track");
    const slides = Array.from(slider.querySelectorAll(".slide"));
    const prevBtn = slider.querySelector(".prev");
    const nextBtn = slider.querySelector(".next");
    const dotsContainer = slider.querySelector(".slider-dots");

    if (!track || slides.length === 0 || !prevBtn || !nextBtn || !dotsContainer) return;

    let currentIndex = 0;

    slides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.className = "slider-dot";
      if (index === 0) dot.classList.add("is-active");
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
      dot.addEventListener("click", () => goToSlide(index));
      dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll(".slider-dot"));

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      const offset = -currentIndex * 100;
      track.style.transform = `translateX(${offset}%)`;
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === currentIndex);
      });
    }

    prevBtn.addEventListener("click", () => {
      goToSlide(currentIndex - 1);
    });

    nextBtn.addEventListener("click", () => {
      goToSlide(currentIndex + 1);
    });

    let autoSlideId = setInterval(() => {
      goToSlide(currentIndex + 1);
    }, 5000);

    slider.addEventListener("mouseenter", () => clearInterval(autoSlideId));
    slider.addEventListener("mouseleave", () => {
      autoSlideId = setInterval(() => {
        goToSlide(currentIndex + 1);
      }, 5000);
    });
  }
});

