    const nav = document.getElementById("nav");
    const progress = document.getElementById("pageProgress");
    const siteCursorGlow = document.getElementById("siteCursorGlow");
    const hamburger = document.getElementById("hamburger");
    const mobileNav = document.getElementById("mobileNav");
    const hero = document.querySelector(".hero");
    const heroContent = document.querySelector(".hero-content");
    const navAnchorLinks = Array.from(document.querySelectorAll(".nav-links a"));
    let storySection = null;
    let storyTimeline = null;
    let storyItems = [];

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    function updateStoryTimeline() {
      if (!storySection || !storyTimeline || !storyItems.length) return;
      const rect = storyTimeline.getBoundingClientRect();
      const lineStart = rect.height * 0.125;
      const lineLength = Math.max(rect.height * 0.75, 1);
      const activationY = window.innerHeight * 0.78;
      const progressValue = clamp((activationY - rect.top - lineStart) / lineLength, 0, 1);

      storySection.style.setProperty("--story-progress", (progressValue * 100).toFixed(2) + "%");
      storyItems.forEach((item) => {
        const point = parseFloat(item.dataset.point || "0");
        item.classList.toggle("is-active", progressValue + 0.012 >= point);
      });
    }

    function updateActiveNav() {
      let activeHref = "";
      navAnchorLinks.forEach((link) => {
        const target = document.querySelector(link.getAttribute("href"));
        if (target && target.getBoundingClientRect().top <= 170) {
          activeHref = link.getAttribute("href");
        }
      });
      navAnchorLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === activeHref);
      });
    }

    function handleScroll() {
      const currentScroll = window.scrollY;
      nav.classList.toggle("scrolled", currentScroll > 80);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? currentScroll / max * 100 : 0) + "%";
      updateStoryTimeline();
      updateActiveNav();
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("active");
      mobileNav.classList.toggle("active");
      document.body.style.overflow = mobileNav.classList.contains("active") ? "hidden" : "";
    });

    function closeMobileNav() {
      hamburger.classList.remove("active");
      mobileNav.classList.remove("active");
      document.body.style.overflow = "";
    }

    window.closeMobileNav = closeMobileNav;

    if (siteCursorGlow && window.matchMedia("(pointer: fine)").matches) {
      window.addEventListener("pointermove", (event) => {
        siteCursorGlow.style.setProperty("--glow-x", event.clientX + "px");
        siteCursorGlow.style.setProperty("--glow-y", event.clientY + "px");
      }, { passive: true });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (event) {
        const target = document.querySelector(this.getAttribute("href"));
        if (target) {
          event.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          closeMobileNav();
        }
      });
    });

    const revealElements = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });

      revealElements.forEach((element) => revealObserver.observe(element));
    } else {
      revealElements.forEach((element) => element.classList.add("visible"));
    }

    storySection = document.querySelector(".story-section");
    storyTimeline = storySection ? storySection.querySelector(".story-timeline") : null;
    storyItems = storySection ? Array.from(storySection.querySelectorAll(".story-item")) : [];
    updateStoryTimeline();
    window.addEventListener("resize", updateStoryTimeline, { passive: true });

    document.querySelectorAll(".interactive-card, .about-card, .story-card, .contact-info, .contact-form").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mouse-x", x + "px");
        card.style.setProperty("--mouse-y", y + "px");

        if (card.classList.contains("story-card")) {
          const rotateY = ((x / rect.width) - 0.5) * 10;
          const rotateX = ((0.5 - y / rect.height)) * 8;
          card.style.setProperty("--tilt-x", rotateX.toFixed(2) + "deg");
          card.style.setProperty("--tilt-y", rotateY.toFixed(2) + "deg");
        }
      });

      card.addEventListener("pointerleave", () => {
        if (card.classList.contains("story-card")) {
          card.style.setProperty("--tilt-x", "0deg");
          card.style.setProperty("--tilt-y", "0deg");
        }
      });
    });

    document.querySelectorAll(".contact-form").forEach((form) => {
      const submitLabel = form.querySelector(".contact-submit span");
      const status = form.querySelector(".form-status");

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        form.classList.add("is-sent");
        if (submitLabel) submitLabel.textContent = "Request Sent";
        if (status) {
          status.textContent = "Request received. Our care coordinator will contact you within one business day.";
        }
      });
    });

    const heroFrameCanvas = document.getElementById("heroFrameCanvas");
    let heroProgress = 0;
    const heroMetrics = {
      top: 0,
      height: 1,
      range: 1,
      pinState: ""
    };

    function measureHero() {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      heroMetrics.top = window.scrollY + rect.top;
      heroMetrics.height = hero.offsetHeight || window.innerHeight;
      heroMetrics.range = Math.max(heroMetrics.height - window.innerHeight, 1);
    }

    function setHeroPinState(state) {
      if (!hero || heroMetrics.pinState === state) return;
      heroMetrics.pinState = state;
      hero.classList.toggle("is-pinned", state === "pinned");
      hero.classList.toggle("is-after", state === "after");
    }

    function updateHeroTextMotion() {
      if (!hero || !heroContent) return;
      const localScroll = window.scrollY - heroMetrics.top;
      heroProgress = clamp(localScroll / heroMetrics.range, 0, 1);

      if (localScroll < 0) {
        setHeroPinState("before");
      } else if (localScroll >= heroMetrics.range) {
        setHeroPinState("after");
      } else {
        setHeroPinState("pinned");
      }

      const exit = clamp((heroProgress - 0.74) / 0.26, 0, 1);
      const y = -170 * heroProgress;
      const opacity = clamp(1 - exit * 0.92, 0, 1);
      const blur = exit * 12;

      heroContent.style.setProperty("--hero-copy-y", y.toFixed(2) + "px");
      heroContent.style.setProperty("--hero-copy-opacity", opacity.toFixed(3));
      heroContent.style.setProperty("--hero-copy-blur", blur.toFixed(2) + "px");
    }

    measureHero();
    window.addEventListener("resize", measureHero, { passive: true });

    if (heroFrameCanvas) {
      const frameCtx = heroFrameCanvas.getContext("2d", { alpha: false, desynchronized: true });
      const frameCount = 121;
      const frameBase = "assets/media/hero-frames/frame_";
      const frameExt = ".jpg";
      const frames = new Array(frameCount);
      const loadingFrames = new Set();
      const queuedFrames = new Set();
      let loadQueue = [];
      let activeLoads = 0;
      let loadedFrames = 0;
      let frameProgress = 0;
      let lastFrameIndex = -1;
      let canvasDirty = true;
      let lastRenderAt = performance.now();
      let resizeTimer;

      function resizeHeroFrameCanvas() {
        const cssWidth = Math.max(window.innerWidth, 1);
        const cssHeight = Math.max(window.innerHeight, 1);
        const dpr = clamp(window.devicePixelRatio || 1, 1, 1.35);
        const scale = Math.min(dpr, 1440 / cssWidth, 900 / cssHeight);
        const width = Math.max(Math.round(cssWidth * scale), 1);
        const height = Math.max(Math.round(cssHeight * scale), 1);

        if (heroFrameCanvas.width !== width || heroFrameCanvas.height !== height) {
          heroFrameCanvas.width = width;
          heroFrameCanvas.height = height;
          canvasDirty = true;
        }
      }

      function drawCover(source, context, width, height) {
        const sourceWidth = source.naturalWidth || source.width || width;
        const sourceHeight = source.naturalHeight || source.height || height;
        const sourceRatio = sourceWidth / sourceHeight;
        const targetRatio = width / height;
        let sx = 0;
        let sy = 0;
        let sw = sourceWidth;
        let sh = sourceHeight;

        if (sourceRatio > targetRatio) {
          sw = sourceHeight * targetRatio;
          sx = (sourceWidth - sw) / 2;
        } else {
          sh = sourceWidth / targetRatio;
          sy = (sourceHeight - sh) / 2;
        }

        context.drawImage(source, sx, sy, sw, sh, 0, 0, width, height);
      }

      function frameUrl(index) {
        return frameBase + String(index).padStart(3, "0") + frameExt;
      }

      function nearestFrame(index) {
        const clamped = clamp(index, 0, frameCount - 1);
        for (let offset = 0; offset < frameCount; offset++) {
          const left = clamped - offset;
          const right = clamped + offset;
          if (frames[left]) return frames[left];
          if (frames[right]) return frames[right];
        }
        return null;
      }

      function drawHeroFrame(progressValue, force) {
        if (!frameCtx) return;
        const width = heroFrameCanvas.width;
        const height = heroFrameCanvas.height;
        const frameIndex = Math.round(clamp(progressValue, 0, 1) * (frameCount - 1));
        const frame = nearestFrame(frameIndex);

        ensurePriorityFrames(frameIndex);
        if (!force && !canvasDirty && frameIndex === lastFrameIndex && frame) return;

        frameCtx.clearRect(0, 0, width, height);
        if (frame) {
          drawCover(frame, frameCtx, width, height);
          lastFrameIndex = frameIndex;
          canvasDirty = false;
        }
      }

      function enqueueFrame(index, priority) {
        const clamped = clamp(index, 0, frameCount - 1);
        if (frames[clamped] || loadingFrames.has(clamped) || queuedFrames.has(clamped)) return;
        queuedFrames.add(clamped);
        if (priority) {
          loadQueue.unshift(clamped);
        } else {
          loadQueue.push(clamped);
        }
      }

      function ensurePriorityFrames(center) {
        for (let radius = 0; radius <= 10; radius++) {
          enqueueFrame(center - radius, true);
          enqueueFrame(center + radius, true);
        }
        pumpFrameQueue();
      }

      function loadFrame(index) {
        return new Promise((resolve) => {
          const image = new Image();
          image.decoding = "async";
          image.onload = async () => {
            try {
              frames[index] = "createImageBitmap" in window ? await createImageBitmap(image) : image;
            } catch (error) {
              frames[index] = image;
            }
            loadedFrames++;
            if (index === 0 || index === lastFrameIndex) {
              canvasDirty = true;
              drawHeroFrame(frameProgress, true);
            }
            resolve();
          };
          image.onerror = resolve;
          image.src = frameUrl(index);
        });
      }

      function pumpFrameQueue() {
        const concurrency = navigator.hardwareConcurrency && navigator.hardwareConcurrency < 6 ? 4 : 8;
        while (activeLoads < concurrency && loadQueue.length) {
          const index = loadQueue.shift();
          queuedFrames.delete(index);
          if (frames[index] || loadingFrames.has(index)) continue;
          activeLoads++;
          loadingFrames.add(index);
          loadFrame(index).finally(() => {
            activeLoads--;
            loadingFrames.delete(index);
            pumpFrameQueue();
          });
        }
      }

      function primeFrameQueue() {
        for (let index = 0; index < frameCount; index++) enqueueFrame(index, false);
        pumpFrameQueue();
      }

      function renderFrameLoop(now) {
        const delta = Math.min((now - lastRenderAt) / 16.67, 2.4);
        lastRenderAt = now;
        updateHeroTextMotion();
        frameProgress += (heroProgress - frameProgress) * clamp(0.2 * delta, 0.1, 0.48);
        if (Math.abs(heroProgress - frameProgress) < 0.0008) frameProgress = heroProgress;
        drawHeroFrame(frameProgress, false);
        requestAnimationFrame(renderFrameLoop);
      }

      window.addEventListener("resize", () => {
        measureHero();
        resizeHeroFrameCanvas();
        drawHeroFrame(frameProgress, true);
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          canvasDirty = true;
          drawHeroFrame(frameProgress, true);
        }, 120);
      }, { passive: true });

      resizeHeroFrameCanvas();
      updateHeroTextMotion();
      primeFrameQueue();
      requestAnimationFrame(renderFrameLoop);
    }

    const canvas = document.getElementById("fog-canvas-sec12");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      let width;
      let height;
      const blobs = [
        { x: 0, y: 0, r: 0, vx: 0.22, vy: 0.16, color: "rgba(143, 209, 199, 0.07)" },
        { x: 0, y: 0, r: 0, vx: -0.18, vy: 0.22, color: "rgba(239, 125, 103, 0.045)" },
        { x: 0, y: 0, r: 0, vx: 0.14, vy: -0.2, color: "rgba(255, 255, 255, 0.035)" }
      ];

      function resizeFog() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        blobs.forEach((blob) => {
          blob.x = Math.random() * width;
          blob.y = Math.random() * height;
          blob.r = Math.min(width, height) * 0.52;
        });
      }

      window.addEventListener("resize", resizeFog);
      resizeFog();

      function animateFog() {
        ctx.clearRect(0, 0, width, height);
        blobs.forEach((blob) => {
          blob.x += blob.vx;
          blob.y += blob.vy;
          if (blob.x < -blob.r || blob.x > width + blob.r) blob.vx *= -1;
          if (blob.y < -blob.r || blob.y > height + blob.r) blob.vy *= -1;
          const gradient = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.r);
          gradient.addColorStop(0, blob.color);
          gradient.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2);
          ctx.fill();
        });
        requestAnimationFrame(animateFog);
      }

      animateFog();
    }
