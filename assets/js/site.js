(() => {
  const ui = window.PORTFOLIO_UI || {};
  const root = document.documentElement;
  root.classList.add("js");

  const yearElement = document.querySelector("#year");
  if (yearElement) yearElement.textContent = new Date().getFullYear();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const themeSwitch = document.querySelector("#theme-switch");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const topbar = document.querySelector(".topbar");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const revealItems = document.querySelectorAll(".reveal");
  const interest = document.querySelector("#dynamic-interest");

  /* ---------- Language switch: remember the reader's explicit choice ---------- */
  document.querySelectorAll(".language-switch a[data-lang]").forEach(link => {
    link.addEventListener("click", () => {
      const chosen = link.dataset.lang;
      let stored = false;
      try {
        window.localStorage.setItem("portfolio-lang", chosen);
        stored = true;
      } catch (error) {
        stored = false;
      }
      const target = new URL(link.href, window.location.href);
      if (!stored) target.searchParams.set("lang", chosen);
      target.hash = window.location.hash;
      link.href = target.toString();
    });
  });

  /* ---------- Theme ---------- */
  const applyTheme = (theme, preference) => {
    root.dataset.theme = theme;
    root.dataset.themePreference = preference;
    themeSwitch.checked = theme === "dark";
    themeMeta.content = theme === "dark" ? "#151a18" : "#f5f3ef";
  };

  applyTheme(root.dataset.theme, root.dataset.themePreference);
  themeSwitch.addEventListener("change", () => {
    const theme = themeSwitch.checked ? "dark" : "light";
    applyTheme(theme, theme);
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch (error) {
      console.warn("Unable to save the theme preference.", error);
    }
  });

  systemTheme.addEventListener("change", event => {
    if (root.dataset.themePreference === "system") {
      applyTheme(event.matches ? "dark" : "light", "system");
    }
  });

  /* ---------- Header, reveal animations, active section ---------- */
  if (topbar) {
    const updateTopbar = () => topbar.classList.toggle("is-scrolled", window.scrollY > 12);
    updateTopbar();
    window.addEventListener("scroll", updateTopbar, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  const updateActiveLink = () => {
    let currentSection = sections[0];
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.8) {
        currentSection = section;
      }
    });
    navLinks.forEach(link => {
      if (link.getAttribute("href") === `#${currentSection.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  updateActiveLink();
  window.addEventListener("scroll", updateActiveLink, { passive: true });

  /* ---------- Rotating hero keywords ---------- */
  const interests = ui.interests || [];
  if (interest && !reducedMotion && interests.length) {
    let index = 0;
    window.setInterval(() => {
      index = (index + 1) % interests.length;
      interest.textContent = interests[index];
      interest.style.animation = "none";
      void interest.offsetWidth;
      interest.style.animation = "";
    }, 5000);
  }

  /* ---------- Legal notice ---------- */
  const legalNotice = document.querySelector("#legal-notice");
  const legalNoticeLink = document.querySelector("#legal-notice-link");
  legalNoticeLink.addEventListener("click", event => {
    event.preventDefault();
    legalNotice.showModal();
  });
  legalNotice.addEventListener("click", event => {
    if (event.target === legalNotice) legalNotice.close();
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.querySelector(".image-lightbox");
  const lightboxImage = lightbox.querySelector("img");
  const lightboxCaption = lightbox.querySelector("figcaption");
  const lightboxPrevious = lightbox.querySelector(".image-lightbox-navigation--previous");
  const lightboxNext = lightbox.querySelector(".image-lightbox-navigation--next");
  let lightboxScrollPosition = 0;
  let lightboxGalleryFigures = [];
  let lightboxFigureIndex = 0;

  const updateLightboxImage = () => {
    const figure = lightboxGalleryFigures[lightboxFigureIndex];
    const image = figure.querySelector("img");
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = figure.querySelector("figcaption")?.textContent || image.alt;
    lightboxPrevious.disabled = lightboxFigureIndex === 0;
    lightboxNext.disabled = lightboxFigureIndex === lightboxGalleryFigures.length - 1;
  };

  /* ---------- Expand / collapse ---------- */
  const setToggleState = (toggle, expanded) => {
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    toggle.firstChild.textContent = `${expanded ? ui.less_details : ui.more_details} `;
    toggle.querySelector("span").textContent = expanded ? "↑" : "↓";
  };

  const setCardExpanded = (card, expanded) => {
    document.querySelectorAll(".project-card").forEach(otherCard => {
      otherCard.querySelector(".project-details").hidden = true;
      setToggleState(otherCard.querySelector(".see-more"), false);
    });
    if (expanded) {
      card.querySelector(".project-details").hidden = false;
      setToggleState(card.querySelector(".see-more"), true);
    }
  };

  /* ---------- Galleries ---------- */
  const initializeGallery = (gallery, label) => {
    const track = document.createElement("div");
    track.className = "project-gallery-track";
    track.tabIndex = 0;
    track.setAttribute("role", "group");
    track.setAttribute("aria-label", `${ui.images_of} ${label}`);

    const figures = Array.from(gallery.querySelectorAll("figure"));
    figures.forEach(figure => track.append(figure));
    gallery.setAttribute("role", "region");
    gallery.setAttribute("aria-label", `${ui.gallery_of} ${label}`);

    const previous = document.createElement("button");
    previous.className = "gallery-control gallery-control--previous";
    previous.type = "button";
    previous.setAttribute("aria-label", ui.scroll_left);
    previous.textContent = "‹";

    const next = document.createElement("button");
    next.className = "gallery-control gallery-control--next";
    next.type = "button";
    next.setAttribute("aria-label", ui.scroll_right);
    next.textContent = "›";

    const updateGalleryControls = () => {
      previous.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    };

    const scrollGallery = direction => {
      const figureWidth = track.querySelector("figure").getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      track.scrollBy({
        left: direction * (figureWidth + gap),
        behavior: reducedMotion ? "auto" : "smooth"
      });
    };

    previous.addEventListener("click", () => scrollGallery(-1));
    next.addEventListener("click", () => scrollGallery(1));
    track.addEventListener("scroll", updateGalleryControls, { passive: true });
    window.addEventListener("resize", updateGalleryControls);
    if ("ResizeObserver" in window) {
      new ResizeObserver(updateGalleryControls).observe(track);
    }
    gallery.append(previous, track, next);
    updateGalleryControls();

    figures.forEach(figure => {
      const image = figure.querySelector("img");
      if (!image) return;
      const trigger = document.createElement("button");
      trigger.className = "image-lightbox-trigger";
      trigger.type = "button";
      trigger.setAttribute("aria-label", `${ui.enlarge_image} ${image.alt}`);
      figure.insertBefore(trigger, image);
      trigger.append(image);
      trigger.addEventListener("click", () => {
        lightboxGalleryFigures = figures;
        lightboxFigureIndex = figures.indexOf(figure);
        lightboxScrollPosition = window.scrollY;
        updateLightboxImage();
        const hasMultipleImages = lightboxGalleryFigures.length > 1;
        lightboxPrevious.hidden = !hasMultipleImages;
        lightboxNext.hidden = !hasMultipleImages;
        lightbox.showModal();
        window.scrollTo({ top: lightboxScrollPosition, left: 0, behavior: "instant" });
      });
    });
  };

  document.querySelectorAll(".project-card").forEach((card, index) => {
    const panel = card.querySelector(".project-details");
    const toggle = card.querySelector(".see-more");
    const detailsId = `project-details-${index + 1}`;

    panel.id = detailsId;
    panel.hidden = true;
    toggle.setAttribute("aria-controls", detailsId);
    toggle.addEventListener("click", () => setCardExpanded(card, panel.hidden));

    const mainImage = card.querySelector(".project-visual img");
    if (mainImage) {
      const mainImageTrigger = document.createElement("button");
      mainImageTrigger.className = "project-visual-trigger";
      mainImageTrigger.type = "button";
      mainImageTrigger.setAttribute("aria-label", `${ui.show_details} ${mainImage.alt}`);
      mainImage.before(mainImageTrigger);
      mainImageTrigger.append(mainImage);
      mainImageTrigger.addEventListener("click", () => setCardExpanded(card, panel.hidden));
    }
  });

  document.querySelectorAll(".experience-card").forEach((card, index) => {
    const panel = card.querySelector(".experience-details");
    const toggle = card.querySelector(".experience-toggle");
    const detailsId = `experience-details-${index + 1}`;

    panel.id = detailsId;
    toggle.setAttribute("aria-controls", detailsId);
    toggle.addEventListener("click", () => {
      const shouldExpand = panel.hidden;
      document.querySelectorAll(".experience-card").forEach(otherCard => {
        otherCard.querySelector(".experience-details").hidden = true;
        setToggleState(otherCard.querySelector(".experience-toggle"), false);
      });
      if (shouldExpand) {
        panel.hidden = false;
        setToggleState(toggle, true);
      }
    });
  });

  document.querySelectorAll(".project-gallery").forEach(gallery => {
    const card = gallery.closest(".project-card, .experience-card");
    initializeGallery(gallery, card.querySelector("h3").textContent);
  });

  lightboxPrevious.addEventListener("click", () => {
    if (lightboxFigureIndex > 0) {
      lightboxFigureIndex -= 1;
      updateLightboxImage();
    }
  });

  lightboxNext.addEventListener("click", () => {
    if (lightboxFigureIndex < lightboxGalleryFigures.length - 1) {
      lightboxFigureIndex += 1;
      updateLightboxImage();
    }
  });

  lightbox.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" && lightboxFigureIndex > 0) {
      event.preventDefault();
      lightboxFigureIndex -= 1;
      updateLightboxImage();
    } else if (event.key === "ArrowRight" && lightboxFigureIndex < lightboxGalleryFigures.length - 1) {
      event.preventDefault();
      lightboxFigureIndex += 1;
      updateLightboxImage();
    }
  });

  lightbox.addEventListener("close", () => {
    window.scrollTo({ top: lightboxScrollPosition, left: 0, behavior: "instant" });
  });

  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) lightbox.close();
  });
})();
