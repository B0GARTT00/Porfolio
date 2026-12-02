document.documentElement.classList.add("js");

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());
document.querySelector("#hero-year").textContent = String(new Date().getFullYear());

const revealElements = document.querySelectorAll(
  ".work-section .section-heading, .project-card, .about-mark, .about-copy, .stack-heading, .stack-card, .contact-inner",
);
revealElements.forEach((element) => element.classList.add("reveal"));

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const supportsIntersectionObserver = "IntersectionObserver" in window;
if (prefersReducedMotion || !supportsIntersectionObserver) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
  );
  revealElements.forEach((element) => revealObserver.observe(element));
}

const previewVideo = document.querySelector(".project-preview-video");
if (previewVideo) {
  previewVideo.addEventListener("error", () => {
    console.error("Smart Buy project preview failed to load.", previewVideo.error);
  });

  const showPreviewFrame = () => {
    if (Number.isFinite(previewVideo.duration)) {
      previewVideo.currentTime = Math.min(0.15, previewVideo.duration / 2);
    }
  };
  if (previewVideo.readyState >= HTMLMediaElement.HAVE_METADATA) {
    showPreviewFrame();
  } else {
    previewVideo.addEventListener("loadedmetadata", showPreviewFrame, { once: true });
  }
}

if (previewVideo && !prefersReducedMotion && supportsIntersectionObserver) {
  const previewObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.play().catch((error) => {
          console.error("Smart Buy project preview failed to play.", error);
        });
      } else {
        entry.target.pause();
      }
    });
  }, { threshold: 0.35 });
  previewObserver.observe(previewVideo);
}
