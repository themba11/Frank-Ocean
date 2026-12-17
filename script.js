
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // 00. SETTINGS
  // =====================================

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const hasFinePointer = window.matchMedia(
    "(pointer: fine)"
  ).matches;

  const supportsIntersectionObserver =
    "IntersectionObserver" in window;


  // =====================================
  // 01. LOADING SCREEN
  // =====================================

  const loader = document.querySelector("#loader");

  document.body.classList.add("loading");

  function finishLoading() {

    if (!loader) {
      document.body.classList.remove("loading");
      return;
    }

    loader.classList.add("is-done");

    setTimeout(() => {
      loader.classList.add("is-hidden");
      document.body.classList.remove("loading");
    }, 1300);

  }

  const minimumLoadingTime = new Promise(resolve => {
    setTimeout(resolve, 1800);
  });

  const pageLoaded = new Promise(resolve => {

    if (document.readyState === "complete") {
      resolve();
    } else {
      window.addEventListener("load", resolve, { once: true });
    }

  });

  Promise.all([
    minimumLoadingTime,
    pageLoaded
  ]).then(finishLoading);


  // =====================================
  // 02. MOBILE NAVIGATION
  // =====================================

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

    });

    navLinks.querySelectorAll("a").forEach(link => {

      link.addEventListener("click", () => {

        navLinks.classList.remove("open");

        menuToggle.setAttribute(
          "aria-expanded",
          "false"
        );

      });

    });

  }


  // =====================================
  // 03. REUSABLE SCROLL REVEAL
  // =====================================

  function observeElements(elements, className, options = {}) {

    if (!elements.length) return;

    if (prefersReducedMotion || !supportsIntersectionObserver) {

      elements.forEach(element => {
        element.classList.add(className);
      });

      return;
    }

    const observer = new IntersectionObserver(entries => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          entry.target.classList.add(className);
          observer.unobserve(entry.target);

        }

      });

    }, options);

    elements.forEach(element => observer.observe(element));

  }


  // =====================================
  // 04. SECTION REVEALS
  // =====================================

  observeElements(
    document.querySelectorAll(".reveal-section"),
    "visible",
    { threshold: 0.12 }
  );


  // =====================================
  // 05. CINEMATIC TEXT REVEAL
  // =====================================

  observeElements(
    document.querySelectorAll(".cinematic-reveal"),
    "is-revealed",
    {
      threshold: 0.18,
      rootMargin: "0px 0px -40px 0px"
    }
  );


  // =====================================
  // 06. ARCHIVE IMAGE REVEAL
  // =====================================

  observeElements(
    document.querySelectorAll(".image-reveal"),
    "is-revealed",
    { threshold: 0.2 }
  );


  // =====================================
  // 07. TURNTABLE TONEARM
  // =====================================

  const listeningSection = document.querySelector(
    ".vinyl-experience"
  );

  const tonearm = document.querySelector("#tonearm");

  if (listeningSection && tonearm) {

    if (!supportsIntersectionObserver) {

      tonearm.classList.add("is-playing");

    } else {

      const tonearmObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

          tonearm.classList.toggle(
            "is-playing",
            entry.isIntersecting
          );

        });

      }, {
        threshold: 0.35
      });

      tonearmObserver.observe(listeningSection);

    }

  }


  // =====================================
  // 08. SCROLL-CONTROLLED VINYL
  // =====================================

  const vinylSection = document.querySelector(
    ".vinyl-experience"
  );

  const scrollVinyl = document.querySelector("#scrollVinyl");
  const progressFill = document.querySelector(".progress-fill");

  function updateVinyl() {

    if (!vinylSection || !scrollVinyl) return;

    const rect = vinylSection.getBoundingClientRect();

    const distance =
      vinylSection.offsetHeight - window.innerHeight;

    const travelled = Math.min(
      Math.max(-rect.top, 0),
      distance
    );

    const progress = distance > 0
      ? travelled / distance
      : 0;

    if (!prefersReducedMotion) {

      scrollVinyl.style.transform =
        `rotate(${progress * 1080}deg)`;

    }

    if (progressFill) {
      progressFill.style.width = `${progress * 100}%`;
    }

  }


  // =====================================
  // 09. 3D ARCHIVE HEADING
  // =====================================

  const cinematicHeading = document.querySelector(
    ".cinematic-heading"
  );

  const worldsText = document.querySelector(".worlds-text");
  const moodsText = document.querySelector(".moods-text");

  function update3DHeading() {

    if (!cinematicHeading || prefersReducedMotion) return;

    const rect = cinematicHeading.getBoundingClientRect();

    const sectionHeight = cinematicHeading.offsetHeight;
    const viewportHeight = window.innerHeight;

    const progress = Math.max(
      0,
      Math.min(
        1,
        (viewportHeight - rect.top) /
        (sectionHeight + viewportHeight)
      )
    );

    const eased = progress * progress * (3 - 2 * progress);

    if (worldsText) {

      const scale = 0.82 + eased * 0.18;
      const rotateX = 22 - eased * 22;
      const translateY = (1 - eased) * 55;
      const translateZ = eased * 70;

      worldsText.style.transform = `
        perspective(1000px)
        translate3d(0, ${translateY}px, ${translateZ}px)
        rotateX(${rotateX}deg)
        scale(${scale})
      `;

      worldsText.style.opacity = 0.5 + eased * 0.5;

    }

    if (moodsText) {

      const delayedProgress = Math.max(
        0,
        Math.min(1, (progress - 0.12) / 0.88)
      );

      moodsText.style.transform = `
        perspective(1000px)
        translate3d(
          0,
          ${(1 - delayedProgress) * -45}px,
          ${delayedProgress * 90}px
        )
        rotateX(${-18 + delayedProgress * 18}deg)
        scale(${0.8 + delayedProgress * 0.2})
      `;

      moodsText.style.opacity =
        0.45 + delayedProgress * 0.55;

    }

  }


  // =====================================
  // 10. SMOOTH SCROLL UPDATES
  // =====================================

  let animationFrame = null;

  function updateAllScrollAnimations() {

    if (animationFrame !== null) return;

    animationFrame = requestAnimationFrame(() => {

      updateVinyl();
      update3DHeading();

      animationFrame = null;

    });

  }

  window.addEventListener(
    "scroll",
    updateAllScrollAnimations,
    { passive: true }
  );

  window.addEventListener(
    "resize",
    updateAllScrollAnimations
  );

  updateAllScrollAnimations();


  // =====================================
  // 11. SUBTLE CURSOR GLOW
  // =====================================

  const cursorGlow = document.querySelector(".cursor-glow");

  if (hasFinePointer && cursorGlow) {

    window.addEventListener("mousemove", event => {

      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;

    });

  }


  // =====================================
  // 12. HERO VINYL PARALLAX
  // =====================================

  const heroVinyl = document.querySelector("#heroVinyl");

  if (heroVinyl && hasFinePointer && !prefersReducedMotion) {

    window.addEventListener("mousemove", event => {

      const x =
        (event.clientX / window.innerWidth - 0.5) * 12;

      const y =
        (event.clientY / window.innerHeight - 0.5) * 12;

      heroVinyl.style.marginLeft = `${x}px`;
      heroVinyl.style.marginTop = `${y}px`;

    });

  }


  // =====================================
  // 13. MAGNETIC BUTTONS
  // =====================================

  const magneticButtons = document.querySelectorAll(".magnetic");

  if (hasFinePointer && !prefersReducedMotion) {

    magneticButtons.forEach(button => {

      button.addEventListener("mousemove", event => {

        const rect = button.getBoundingClientRect();

        const x =
          event.clientX - rect.left - rect.width / 2;

        const y =
          event.clientY - rect.top - rect.height / 2;

        button.style.transform = `
          translate(${x * 0.12}px, ${y * 0.18}px)
        `;

      });

      button.addEventListener("mouseleave", () => {
        button.style.transform = "translate(0, 0)";
      });

    });

  }


  // =====================================
  // 14. ALBUM ROW INTERACTIONS
  // =====================================

  document.querySelectorAll(".album-row").forEach(row => {

    row.addEventListener("mouseenter", () => {
      row.style.zIndex = "2";
    });

    row.addEventListener("mouseleave", () => {
      row.style.zIndex = "1";
    });

  });


  // =====================================
  // 15. BLONDE PHONE PLAYLIST
  // =====================================

  const tracks = [

    {
      name: "Nikes",
      image: "assets/nikes.webp",
      mood: "DREAMLIKE",
      symbol: "✳",
      colour: "#a5a6a0",
      description:
        "A surreal opening that feels like stepping into a dream. Identity, desire and reflection sit beneath its hazy surface."
    },

    {
      name: "Ivy",
      image: "assets/ivy.webp",
      mood: "NOSTALGIC",
      symbol: "✧",
      colour: "#9b8e91",
      description:
        "A reflection on youth, first love and the complicated beauty of looking back at something that cannot return."
    },

    {
      name: "Pink + White",
      image: "assets/pink-white.webp",
      mood: "SUNLIT",
      symbol: "☼",
      colour: "#e4b9b1",
      description:
        "Warmth, colour and fleeting beauty. A moment that feels like sunlight passing through an old memory."
    },

    {
      name: "Be Yourself",
      image: "assets/be-yourself.webp",
      mood: "REFLECTIVE",
      symbol: "◌",
      colour: "#b7aa92",
      description:
        "A quiet interruption that feels personal and familiar, carrying the weight of advice and growing up."
    },

    {
      name: "Solo",
      image: "assets/solo.webp",
      mood: "INTROSPECTIVE",
      symbol: "◎",
      colour: "#9d9a9e",
      description:
        "An inward journey through independence, solitude and the complicated experience of being alone."
    },

    {
      name: "Self Control",
      image: "assets/self-control.webp",
      mood: "FRAGILE",
      symbol: "♡",
      colour: "#b98f94",
      description:
        "An emotional reflection on attachment, distance and the difficulty of letting someone go."
    },

    {
      name: "Good Guy",
      image: "assets/good-guy.webp",
      mood: "BITTERSWEET",
      symbol: "◇",
      colour: "#aaa2a0",
      description:
        "A brief encounter filled with uncertainty, awkwardness and the quiet disappointment of expectations."
    },

    {
      name: "Nights",
      image: "assets/nights.webp",
      mood: "TRANSITIONAL",
      symbol: "☾",
      colour: "#6e7180",
      description:
        "A shifting atmosphere that moves between different emotional and musical spaces, capturing the feeling of change."
    },

    {
      name: "Solo (Reprise)",
      image: "assets/solo-reprise.webp",
      mood: "UNEXPECTED",
      symbol: "✦",
      colour: "#b39b80",
      description:
        "A sudden change in energy that disrupts the album's introspective atmosphere and opens another perspective."
    },

    {
      name: "Pretty Sweet",
      image: "assets/pretty-sweet.webp",
      mood: "CHAOTIC",
      symbol: "✳",
      colour: "#a4aa9a",
      description:
        "An intense, layered moment that feels restless and unpredictable, full of movement and contrast."
    },

    {
      name: "Facebook Story",
      image: "assets/facebook-story.webp",
      mood: "PERSONAL",
      symbol: "◉",
      colour: "#aaa7a0",
      description:
        "A conversational interlude about communication, relationships and the strange ways modern life shapes connection."
    },

    {
      name: "Close to You",
      image: "assets/close-to-you.webp",
      mood: "DISTANT",
      symbol: "○",
      colour: "#b9b6b1",
      description:
        "A delicate reflection on emotional distance and the desire to reach someone who feels just out of reach."
    },

    {
      name: "White Ferrari",
      image: "assets/white-ferrari.webp",
      mood: "BITTERSWEET",
      symbol: "◇",
      colour: "#e0dcd4",
      description:
        "A drifting, reflective journey through memory, love and the passage of time."
    },

    {
      name: "Seigfried",
      image: "assets/seigfried.webp",
      mood: "EXISTENTIAL",
      symbol: "∞",
      colour: "#7f8990",
      description:
        "A deeply introspective moment exploring identity, uncertainty and the tension between expectations and personal truth."
    },

    {
      name: "Godspeed",
      image: "assets/godspeed.webp",
      mood: "TENDER",
      symbol: "✧",
      colour: "#d0b9aa",
      description:
        "A warm expression of care, acceptance and wishing someone well, even when paths move apart."
    },

    {
      name: "Futura Free",
      image: "assets/futura-free.webp",
      mood: "LIBERATING",
      symbol: "☼",
      colour: "#a9a99b",
      description:
        "A final reflection that looks outward and backward, bringing the album toward a feeling of openness and possibility."
    }

  ];


  const playlistTrackList = document.querySelector(
    "#playlistTrackList"
  );

  const playlistFeatureImage = document.querySelector(
    "#playlistFeatureImage"
  );

  const playlistFeatureIndex = document.querySelector(
    "#playlistFeatureIndex"
  );

  const playlistFeatureMood = document.querySelector(
    "#playlistFeatureMood"
  );

  const playlistFeatureTitle = document.querySelector(
    "#playlistFeatureTitle"
  );

  const playlistFeatureDescription = document.querySelector(
    "#playlistFeatureDescription"
  );

  const playlistAtmosphereName = document.querySelector(
    "#playlistAtmosphereName"
  );

  const playlistDevice = document.querySelector(
    ".playlist-device"
  );

  let selectedTrackIndex = 0;


  // Create one playlist row for every track.

  function renderPlaylist() {

    if (!playlistTrackList) return;

    playlistTrackList.replaceChildren();

    tracks.forEach((track, index) => {

      const button = document.createElement("button");

      button.type = "button";
      button.className = "playlist-track";
      button.dataset.track = index;
      button.setAttribute("aria-pressed", "false");
      button.setAttribute(
        "aria-label",
        `Explore ${track.name}, track ${index + 1}`
      );

      button.style.setProperty(
        "--player-accent",
        track.colour
      );

      button.style.setProperty(
        "--row-delay",
        `${Math.min(index * 45, 650)}ms`
      );


      const number = document.createElement("span");

      number.className = "playlist-track-number mono";
      number.textContent = String(index + 1).padStart(2, "0");


      const artwork = document.createElement("span");

      artwork.className = "playlist-track-art";

      const image = document.createElement("img");

      image.src = track.image;
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";

      image.addEventListener("error", () => {

        console.error(
          `Track artwork could not be loaded: ${track.image}`
        );

        artwork.style.backgroundColor = track.colour;
        image.style.display = "none";

      });

      artwork.appendChild(image);


      const copy = document.createElement("span");

      copy.className = "playlist-track-copy";

      const title = document.createElement("span");

      title.className = "playlist-track-title";
      title.textContent = track.name;

      const mood = document.createElement("span");

      mood.className = "playlist-track-mood";
      mood.textContent = track.mood;

      copy.append(title, mood);


      const indicator = document.createElement("span");

      indicator.className = "playlist-track-indicator";
      indicator.setAttribute("aria-hidden", "true");

      for (let i = 0; i < 3; i++) {

        const bar = document.createElement("i");
        indicator.appendChild(bar);

      }

      button.append(
        number,
        artwork,
        copy,
        indicator
      );

      button.addEventListener("click", () => {
        selectPlaylistTrack(index);
      });

      playlistTrackList.appendChild(button);

    });

  }


  // Update the featured track when a row is selected.

  function selectPlaylistTrack(index) {

    const track = tracks[index];

    if (!track) return;

    selectedTrackIndex = index;

    const rows = playlistTrackList
      ? playlistTrackList.querySelectorAll(".playlist-track")
      : [];

    rows.forEach((row, rowIndex) => {

      const isActive = rowIndex === index;

      row.classList.toggle("active", isActive);

      row.setAttribute(
        "aria-pressed",
        String(isActive)
      );

    });


    if (playlistDevice) {

      playlistDevice.style.setProperty(
        "--player-accent",
        track.colour
      );

    }


    if (playlistFeatureImage) {

      const featureArt =
        playlistFeatureImage.closest(".playlist-feature-art");

      if (featureArt) {
        featureArt.classList.add("is-changing");
      }

      const newImage = new Image();

      newImage.onload = () => {

        playlistFeatureImage.src = track.image;
        playlistFeatureImage.alt = `${track.name} artwork`;

        if (featureArt) {
          requestAnimationFrame(() => {
            featureArt.classList.remove("is-changing");
          });
        }

      };

      newImage.onerror = () => {

        playlistFeatureImage.src = track.image;
        playlistFeatureImage.alt = `${track.name} artwork`;

        if (featureArt) {
          featureArt.classList.remove("is-changing");
        }

        console.error(
          `Could not load featured artwork: ${track.image}`
        );

      };

      newImage.src = track.image;

    }


    if (playlistFeatureIndex) {

      playlistFeatureIndex.textContent =
        `${String(index + 1).padStart(2, "0")} / 16`;

    }

    if (playlistFeatureMood) {
      playlistFeatureMood.textContent = track.mood;
    }

    if (playlistFeatureTitle) {

      playlistFeatureTitle.classList.add("is-changing");

      setTimeout(() => {

        playlistFeatureTitle.textContent = track.name;
        playlistFeatureTitle.classList.remove("is-changing");

      }, 160);

    }

    if (playlistFeatureDescription) {

      playlistFeatureDescription.classList.add("is-changing");

      setTimeout(() => {

        playlistFeatureDescription.textContent =
          track.description;

        playlistFeatureDescription.classList.remove("is-changing");

      }, 160);

    }

    if (playlistAtmosphereName) {
      playlistAtmosphereName.textContent = track.mood;
    }

  }


  // Build and initialise the playlist.

  renderPlaylist();
  selectPlaylistTrack(0);


  // =====================================
  // 16. ATMOSPHERE SWITCHER
  // =====================================

  const paletteButtons =
    document.querySelectorAll(".palette-choice");

  const paletteCurrent =
    document.querySelector("#paletteCurrent");

  const themes = {

    original: {
      name: "THE ORIGINAL PRESSING."
    },

    sunset: {
      name: "A WARMER KIND OF MEMORY."
    },

    ocean: {
      name: "SOMEWHERE BY THE WATER."
    },

    night: {
      name: "AFTER HOURS."
    }

  };


  function applyTheme(themeName, save = true) {

    if (!themes[themeName]) {
      themeName = "original";
    }

    document.body.dataset.theme = themeName;

    paletteButtons.forEach(button => {

      const isActive =
        button.dataset.theme === themeName;

      button.classList.toggle("active", isActive);

      button.setAttribute(
        "aria-pressed",
        String(isActive)
      );

    });

    if (paletteCurrent) {
      paletteCurrent.textContent = themes[themeName].name;
    }

    if (save) {

      try {

        localStorage.setItem(
          "blonde-theme",
          themeName
        );

      } catch (error) {

        console.warn(
          "Theme preference could not be saved.",
          error
        );

      }

    }

  }


  paletteButtons.forEach(button => {

    button.addEventListener("click", () => {
      applyTheme(button.dataset.theme);
    });

  });


  // Restore previously selected theme.

  try {

    const savedTheme =
      localStorage.getItem("blonde-theme");

    applyTheme(savedTheme || "original", false);

  } catch (error) {

    applyTheme("original", false);

  }


  // =====================================
  // 17. MEMORY WALL
  // =====================================

  const memoryForm =
    document.querySelector("#memoryForm");

  const memoryName =
    document.querySelector("#memoryName");

  const memoryMessage =
    document.querySelector("#memoryMessage");

  const memoryCount =
    document.querySelector("#memoryCount");

  const memoryWallCards =
    document.querySelector("#memoryWallCards");


  const MEMORY_STORAGE_KEY = "blonde-memory-wall";
  const MAX_MEMORIES = 30;


  function getMemories() {

    try {

      const saved =
        localStorage.getItem(MEMORY_STORAGE_KEY);

      if (!saved) return [];

      const parsed = JSON.parse(saved);

      return Array.isArray(parsed)
        ? parsed.filter(memory =>
            memory &&
            typeof memory.message === "string" &&
            typeof memory.name === "string"
          )
        : [];

    } catch (error) {

      console.warn("Could not read saved memories.", error);

      return [];

    }

  }


  function saveMemories(memories) {

    try {

      localStorage.setItem(
        MEMORY_STORAGE_KEY,
        JSON.stringify(memories)
      );

      return true;

    } catch (error) {

      console.error("Could not save memory.", error);

      return false;

    }

  }


  function renderMemories() {

    if (!memoryWallCards) return;

    const memories = getMemories();

    memoryWallCards.replaceChildren();

    if (!memories.length) {

      const empty = document.createElement("div");
      empty.className = "memory-empty";

      const symbol = document.createElement("span");
      symbol.textContent = "✳";

      const message = document.createElement("p");

      message.textContent =
        "THE WALL IS WAITING FOR ITS FIRST MEMORY.";

      empty.append(symbol, message);

      memoryWallCards.appendChild(empty);

      return;

    }


    memories.forEach(memory => {

      const card = document.createElement("article");
      card.className = "memory-card";

      const message = document.createElement("p");
      message.className = "memory-card-message";
      message.textContent = memory.message;

      const author = document.createElement("span");
      author.className = "memory-card-author";

      author.textContent =
        `— ${memory.name || "ANONYMOUS"}`;

      card.append(message, author);

      memoryWallCards.appendChild(card);

    });

  }


  // Character counter.

  if (memoryMessage && memoryCount) {

    memoryMessage.addEventListener("input", () => {

      memoryCount.textContent =
        memoryMessage.value.length;

    });

  }


  // Submit memory.

  if (memoryForm) {

    memoryForm.addEventListener("submit", event => {

      event.preventDefault();

      const message =
        memoryMessage.value.trim();

      const name =
        memoryName.value.trim() || "ANONYMOUS";

      if (!message) {
        memoryMessage.focus();
        return;
      }

      const memories = getMemories();

      if (memories.length >= MAX_MEMORIES) {

        alert(
          "The memory wall is full. You can keep up to 30 memories in this browser."
        );

        return;

      }

      const newMemory = {
        name: name.slice(0, 30),
        message: message.slice(0, 180)
      };

      memories.unshift(newMemory);

      const saved = saveMemories(memories);

      if (!saved) {

        alert(
          "Your memory could not be saved. Please check your browser storage settings."
        );

        return;

      }

      memoryForm.reset();

      if (memoryCount) {
        memoryCount.textContent = "0";
      }

      renderMemories();

    });

  }


  // Display saved memories on page load.

  renderMemories();


  // =====================================
  // 18. BACK TO TOP
  // =====================================

  const backToTop =
    document.querySelector(".back-to-top");

  if (backToTop) {

    backToTop.addEventListener("click", event => {

      event.preventDefault();

      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });

    });

  }


  // =====================================
  // 19. IMAGE ERROR CHECK
  // =====================================

  document.querySelectorAll("img").forEach(image => {

    image.addEventListener("error", () => {

      console.error(
        `Image could not be loaded: ${image.getAttribute("src")}`
      );

    });

  });


});
