document.documentElement.classList.add("js");

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

if (menuToggle && navigation) {
  const closeNavigation = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNavigation();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeNavigation();
      menuToggle.focus();
    }
  });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const revealElements = document.querySelectorAll(
  ".section-heading, .project-card, .about-index, .about-copy, .skill-group, .contact-inner",
);
revealElements.forEach((element) => element.classList.add("reveal"));

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const supportsIntersectionObserver = "IntersectionObserver" in window;

if (!prefersReducedMotion && Element.prototype.animate) {
  document.querySelectorAll(".case-study").forEach((details) => {
    const summary = details.querySelector("summary");
    const body = details.querySelector(".case-study-body");
    if (!summary || !body) return;

    let targetOpen = details.open;
    let animation;
    let bodyAnimation;

    summary.addEventListener("click", (event) => {
      event.preventDefault();
      targetOpen = !targetOpen;

      const startHeight = details.getBoundingClientRect().height;
      if (animation) animation.cancel();
      if (bodyAnimation) bodyAnimation.cancel();
      if (targetOpen) details.open = true;

      const border = parseFloat(getComputedStyle(details).borderTopWidth)
        + parseFloat(getComputedStyle(details).borderBottomWidth);
      const endHeight = targetOpen
        ? details.scrollHeight + border
        : summary.getBoundingClientRect().height + border;

      details.style.overflow = "hidden";
      animation = details.animate(
        [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
        { duration: 420, easing: "cubic-bezier(.2, .7, .2, 1)" },
      );
      bodyAnimation = body.animate(
        targetOpen
          ? [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "translateY(0)" }]
          : [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-8px)" }],
        { duration: 300, easing: "ease-out" },
      );

      const currentAnimation = animation;
      currentAnimation.onfinish = () => {
        if (animation !== currentAnimation) return;
        if (!targetOpen) details.open = false;
        details.style.height = "";
        details.style.overflow = "";
        animation = null;
      };
    });
  });
}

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

if (supportsIntersectionObserver) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const currentSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!currentSection) return;

      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${currentSection.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.2, 0.5] },
  );
  observedSections.forEach((section) => sectionObserver.observe(section));
}

const previewVideos = Array.from(document.querySelectorAll(".project-preview-video"));
previewVideos.forEach((video) => {
  video.addEventListener("error", () => {
    console.error("Project preview video failed to load.", video.error);
  });

  const showPreviewFrame = () => {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = Math.min(0.15, video.duration / 2);
    }
  };

  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
    showPreviewFrame();
  } else {
    video.addEventListener("loadedmetadata", showPreviewFrame, { once: true });
  }
});

if (previewVideos.length && !prefersReducedMotion && supportsIntersectionObserver) {
  const previewObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.play().catch((error) => {
          console.error("Project preview video failed to play.", error);
        });
      } else {
        entry.target.pause();
      }
    });
  }, { threshold: 0.35 });
  previewVideos.forEach((video) => previewObserver.observe(video));
}
