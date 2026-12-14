(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isLight = localStorage.getItem('bitperfect-theme') === 'light';

  // ============================================================
  // 1. THEME TOGGLE (Persisted in localStorage)
  // ============================================================
  const themeBtn = document.getElementById('themeToggle');
  const themeIcon = themeBtn ? themeBtn.querySelector('i') : null;

  function applyTheme(light) {
    isLight = light;
    document.body.classList.toggle('light-mode', light);
    if (themeIcon) {
      themeIcon.className = light ? 'fas fa-moon' : 'fas fa-sun';
    }
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
      themeBtn.setAttribute('title', light ? 'Switch to Obsidian CRT (Dark)' : 'Switch to Warm E-Paper (Light)');
    }
  }

  applyTheme(isLight);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = !isLight;
      localStorage.setItem('bitperfect-theme', next ? 'light' : 'dark');
      applyTheme(next);
    });
  }

  // ============================================================
  // 2. HOVER-RAISE PIXEL BOARD (Toned Down for Readability)
  // ============================================================
  (function initPixelBoard() {
    const canvas = document.createElement('canvas');
    canvas.id = 'pixelBoard';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pix = 22;
    let cols = 0;
    let rows = 0;
    let pixels = [];
    let mouseX = -999;
    let mouseY = -999;
    let lastMouseMove = 0;
    let lastDraw = 0;
    const hoverRadius = 72;
    const hoverRadiusSq = hoverRadius * hoverRadius;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / pix) + 1;
      rows = Math.ceil(h / pix) + 1;
      pixels = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          pixels.push({
            x: c * pix,
            y: r * pix,
            phase: Math.random() * Math.PI * 2,
            baseBright: 0.025 + Math.random() * 0.035,
            isCyber: Math.random() < 0.12
          });
        }
      }
    }

    function getFill(p, alpha) {
      if (isLight) {
        return p.isCyber
          ? `rgba(91, 67, 122, ${alpha * 0.75})`
          : `rgba(59, 82, 43, ${alpha * 0.7})`;
      }
      return p.isCyber
        ? `rgba(212, 191, 228, ${alpha})`
        : `rgba(184, 197, 165, ${alpha})`;
    }

    function getShadow(alpha) {
      return isLight
        ? `rgba(10, 0, 26, ${alpha * 0.22})`
        : `rgba(0, 0, 0, ${alpha * 0.45})`;
    }

    function draw(now) {
      if (!prefersReducedMotion) {
        requestAnimationFrame(draw);
      }
      const isMouseActive = now - lastMouseMove < 400;
      if (!isMouseActive && now - lastDraw < 45 && lastDraw !== 0) {
        return;
      }
      lastDraw = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const time = (now || performance.now()) / 1000;

      for (const p of pixels) {
        const wave = prefersReducedMotion ? 0 : Math.sin(time * 0.35 + p.phase) * 0.018;
        const dx = p.x + pix / 2 - mouseX;
        const dy = p.y + pix / 2 - mouseY;
        const distSq = dx * dx + dy * dy;
        let mouseBoost = 0;
        if (distSq < hoverRadiusSq) {
          mouseBoost = (1 - Math.sqrt(distSq) / hoverRadius) * 0.22;
        }
        const bright = Math.max(0.015, Math.min(0.42, p.baseBright + wave + mouseBoost));

        if (mouseBoost > 0.02 && !prefersReducedMotion) {
          const raise = Math.min(4, mouseBoost * 16);
          ctx.fillStyle = getShadow(mouseBoost);
          ctx.fillRect(p.x + 3, p.y + 3, pix - 2 + raise, pix - 2 + raise);
          ctx.fillStyle = getFill(p, bright + mouseBoost * 0.35);
          ctx.fillRect(p.x - raise * 0.4, p.y - raise * 0.4, pix - 2 + raise, pix - 2 + raise);
        } else {
          ctx.fillStyle = getFill(p, bright);
          ctx.fillRect(p.x, p.y, pix - 2, pix - 2);
        }
      }
    }

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      lastMouseMove = performance.now();
    }, { passive: true });
    window.addEventListener('mouseleave', () => {
      mouseX = -999;
      mouseY = -999;
    });
    window.addEventListener('resize', () => {
      resize();
      if (prefersReducedMotion) draw(performance.now());
    });

    resize();
    draw(performance.now());
  })();

  // ============================================================
  // 3. MOBILE NAVIGATION
  // ============================================================
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.textContent = open ? 'CLOSE' : 'MENU';
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.textContent = 'MENU';
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ============================================================
  // 4. TYPED ROLE PROMPT
  // ============================================================
  const typedEl = document.getElementById('typedText');
  if (typedEl) {
    const roles = [
      'AI Engineer Intern @ Vinsmart Future',
      'RAG & Agentic Systems Architect',
      'AI Safety & Content Moderation Dev',
      'VLM & Document OCR Engineer',
      'On-Device Speech & CV Builder'
    ];
    if (prefersReducedMotion) {
      typedEl.textContent = roles[0];
    } else {
      let roleIdx = 0;
      let charIdx = 0;
      let deleting = false;
      function typeEffect() {
        const cur = roles[roleIdx];
        if (deleting) {
          typedEl.textContent = cur.substring(0, charIdx--);
          if (charIdx < 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            setTimeout(typeEffect, 380);
            return;
          }
          setTimeout(typeEffect, 28);
        } else {
          typedEl.textContent = cur.substring(0, charIdx++);
          if (charIdx > cur.length) {
            deleting = true;
            setTimeout(typeEffect, 1900);
            return;
          }
          setTimeout(typeEffect, 55);
        }
      }
      typeEffect();
    }
  }

  // ============================================================
  // 5. COUNTERS, SCROLL REVEAL, ACTIVE NAV & PROGRESS BAR
  // ============================================================
  function animateCounters() {
    document.querySelectorAll('.counter').forEach((c) => {
      const target = parseInt(c.dataset.target, 10);
      const pad = parseInt(c.dataset.pad, 10) || 0;
      if (isNaN(target)) return;
      const format = (n) => (pad ? String(n).padStart(pad, '0') : String(n));
      if (prefersReducedMotion) {
        c.textContent = format(target);
        return;
      }
      (function step() {
        const val = parseInt(c.textContent, 10) || 0;
        const inc = Math.max(1, Math.ceil(target / 24));
        if (val < target) {
          c.textContent = format(Math.min(val + inc, target));
          requestAnimationFrame(step);
        } else {
          c.textContent = format(target);
        }
      })();
    });
  }

  const statsContainer = document.querySelector('.stats-bar, .hero-telemetry-strip');
  if (statsContainer) {
    let counted = false;
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !counted) {
            counted = true;
            animateCounters();
            statsObserver.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );
    statsObserver.observe(statsContainer);
  }

  if (!prefersReducedMotion) {
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    function revealInOrAboveView() {
      const triggerY = window.innerHeight + 40;
      revealEls.forEach((el) => {
        if (!el.classList.contains('visible') && el.getBoundingClientRect().top < triggerY) {
          el.classList.add('visible');
        }
      });
    }
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            revObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );
    revealEls.forEach((el) => revObs.observe(el));
    window.addEventListener('scroll', revealInOrAboveView, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealInOrAboveView, 60));
    revealInOrAboveView();
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  }

  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a');
  const progressFill = document.getElementById('scrollProgressFill');
  const backBtn = document.getElementById('backToTop');

  function onScroll() {
    const scrollY = window.scrollY;
    let currentId = '';
    sections.forEach((sec) => {
      const top = sec.offsetTop - 160;
      if (scrollY >= top && scrollY < top + sec.offsetHeight) {
        currentId = sec.id;
      }
    });
    navItems.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });

    if (progressFill) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (scrollY / max) * 100)) : 100;
      progressFill.style.width = pct + '%';
    }

    if (backBtn) {
      backBtn.classList.toggle('show', scrollY > 700);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backBtn) {
    backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ============================================================
  // 6. PROJECT MODALS & FULLSCREEN IMAGE VIEWER
  // ============================================================
  const projectData = [
    {
      title: 'BILINGUAL SEMI-AUTOMATED CONTENT MODERATION — VSF (AI IN ACTION)',
      role: 'AI Engineer Intern (R&D) · Vinsmart Future',
      body: '<p>Bilingual (VI + EN) semi-automated text content moderation system built during the Vinsmart Future (VSF) internship, routing ambiguous or high-risk cases to human review:</p><ul><li>MVP model (2,000-item bilingual benchmark, Nemotron SEA-LION E4B + Rule Set v2): 92.5% reject precision (96.1% on 300-item slice), 79.8% automated coverage, and 7.1% critical miss rate (92.9% positive catch-or-review rate; 2.8% EN critical miss)</li><li>100-item T4 evaluation &amp; ruleset audit: 6.0% critical miss rate (0.0% EN) and 98.1% rule-deny precision (415 TP / 8 FP)</li><li>Projected throughput &amp; footprint: 20,000+ automated decisions/day per T4 shard (0.239–0.299 items/s at P=12, ~4.5 GB VRAM peak)</li><li>Reliability &amp; tooling: 95.3% schema-valid fail-closed execution, automated regression tests, and an interactive result-data analysis dashboard</li></ul>',
      tech: ['Node.js', 'JavaScript', 'PowerShell', 'LLM / Guard Adapters', 'Rule Engine v2', 'HTML/CSS', 'Test Harness'],
      links: [],
      images: [
        { src: '', label: 'SEMI-AUTOMATED MODERATION BENCHMARKS & RESULT-DATA ANALYSIS', icon: 'fas fa-shield-alt' }
      ]
    },
    {
      title: 'EVIDELLE — VMEC CLINICAL SUMMARY AGENT (AI IN ACTION)',
      role: 'AI Engineer & System Architect · VinUniversity / VinGroup',
      body: '<p>AI assistant synthesizing fragmented, multi-source medical records into structured, chronological clinical summaries to reduce physicians\' review time:</p><ul><li>Implemented a RAG pipeline with LangChain/LangGraph and OpenAI-compatible LLMs generating draft summaries with verifiable source citations</li><li>Enforced a strict human-in-the-loop workflow where AI outputs remain in DRAFT state requiring physician confirmation</li><li>Architected FastAPI + PostgreSQL backend for clinical timelines, evidence tracking, and audit trails</li><li>Ensured reliability with 500+ automated pytest tests and Docker Compose full-stack containerization</li></ul>',
      tech: ['Python', 'FastAPI', 'LangChain', 'LangGraph', 'PostgreSQL', 'Next.js', 'React', 'Docker Compose', 'Pytest'],
      links: [],
      images: [
        { src: '', label: 'HUMAN-IN-THE-LOOP CLINICAL RAG WORKFLOW', icon: 'fas fa-notes-medical' }
      ]
    },
    {
      title: 'REAL-TIME BILINGUAL SPEECH TRANSLATION — VAIC 2026',
      role: 'AI System Tester & Audio Diarization Lead (07/2026)',
      body: '<p>Real-time English-Vietnamese speech translation app built during the Vietnam AI Innovation Challenge 2026 (3-day hackathon, 6-person team):</p><ul><li>Contributed to initial pipeline architecture for fully on-device ASR and translation (no internet required)</li><li>Led offline speaker diarization using sherpa-onnx + pyannote segmentation for multi-speaker conversations</li><li>Verified speaker-turn boundaries and low-latency audio handoff across the ASR -> translation -> LAN relay pipeline under a 3-day deadline</li></ul>',
      tech: ['React Native', 'TypeScript', 'sherpa-onnx', 'ML Kit', 'Expo 57', 'TCP Socket'],
      links: [
        { icon: 'fab fa-github', text: 'REPO', url: 'https://github.com/EntityEbisu/sea-vietnam-vaic' },
        { icon: 'fas fa-video', text: 'DEMO', url: 'https://drive.google.com/drive/folders/11HhkjrO4ydowqf0zzYQsknLcimNAEdfU?usp=drive_link' }
      ],
      images: [
        { src: 'profile_pictures/projects/android_translator/app_pic_welcome.jpg', label: 'WELCOME SCREEN', icon: 'fas fa-mobile-alt' },
        { src: 'profile_pictures/projects/android_translator/app_chat_console.jpg', label: 'CHAT CONSOLE', icon: 'fas fa-comments' },
        { src: 'profile_pictures/projects/android_translator/app_system_architecture.png', label: 'SYSTEM ARCHITECTURE', icon: 'fas fa-project-diagram' }
      ]
    },
    {
      title: 'AGENTIC CONVERSATIONAL AI SYSTEM (RAG + WORKFLOW ORCHESTRATION)',
      role: 'AI Engineer / System Architect (08/2025)',
      body: '<p>Designed and developed a modular conversational AI system simulating e-commerce customer support workflows:</p><ul><li>RAG pipeline with HuggingFace embeddings + ChromaDB</li><li>Deterministic multi-turn workflow orchestration with session memory, validation, and controlled tool execution</li><li>FastAPI backend with modular routing between workflow execution and retrieval-based responses</li><li>Streamlit frontend for interactive demo; evaluated trade-offs against LLM-native agent architectures</li></ul>',
      tech: ['Python', 'FastAPI', 'ChromaDB', 'HuggingFace', 'Streamlit', 'SQLite', 'Docker', 'OpenRouter'],
      links: [
        { icon: 'fab fa-github', text: 'REPO', url: 'https://github.com/EntityEbisu/ai-agent-system' },
        { icon: 'fas fa-video', text: 'DEMO', url: 'https://drive.google.com/file/d/1W2dSLgPNfV5QncPiIsaLtiA7A6l-DTyS/view' }
      ],
      images: [
        { src: '', label: 'RAG WORKFLOW & ORCHESTRATION ARCHITECTURE', icon: 'fas fa-robot' }
      ]
    },
    {
      title: 'VLM-BASED MULTILINGUAL OCR INFERENCE SYSTEM',
      role: 'AI Engineer (07/2025 – 09/2025)',
      body: '<p>Benchmarked and deployed lightweight Vision-Language Models for multilingual OCR under resource constraints:</p><ul><li>Selected deployment-feasible models based on accuracy, latency, and VRAM usage</li><li>Built a local production-style inference API using FastAPI and PyTorch (pypdfium2 + Pillow)</li><li>Implemented PDF -> image -> OCR -> structured text pipeline</li><li>Containerized with Docker for reproducibility and extensibility toward RAG document pipelines</li></ul>',
      tech: ['PyTorch', 'Transformers', 'FastAPI', 'Uvicorn', 'pypdfium2', 'Pillow', 'Docker', 'Linux', 'Conda'],
      links: [{ icon: 'fab fa-github', text: 'REPO', url: 'https://github.com/EntityEbisu/vlm-ocr-api' }],
      images: [
        { src: 'profile_pictures/projects/vlm_ocr/system_flow.png', label: 'SYSTEM FLOW', icon: 'fas fa-project-diagram' },
        { src: 'profile_pictures/projects/vlm_ocr/benchmark_conditions.png', label: 'BENCHMARK CONDITIONS', icon: 'fas fa-sliders-h' },
        { src: 'profile_pictures/projects/vlm_ocr/model_selection.png', label: 'MODEL SELECTION', icon: 'fas fa-chart-bar' }
      ]
    }
  ];

  const modalOverlay = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalTitle = document.getElementById('modalTitle');
  const modalRole = document.getElementById('modalRole');
  const modalBody = document.getElementById('modalBody');
  const modalTech = document.getElementById('modalTech');
  const modalLinks = document.getElementById('modalLinks');
  const carouselTrack = document.getElementById('carouselTrack');
  const carouselDots = document.getElementById('carouselDots');
  let currentImageIdx = 0;
  let currentImages = [];

  function buildPlaceholderHTML(img) {
    return `
      <div class="modal-img-placeholder pattern-grid">
        <i class="${img.icon || 'fas fa-image'}"></i>
        <span>${img.label}</span>
        <small style="color: var(--text-muted); font-size: 0.7rem;">[ TO BE UPDATED / PREVIEW NOT AVAILABLE ]</small>
      </div>`;
  }

  function renderCarousel() {
    if (!carouselTrack || !carouselDots) return;
    carouselTrack.innerHTML = currentImages
      .map((img, i) => {
        const inner = img.src
          ? `<img class="modal-img-real" src="${img.src}" alt="${img.label}" data-viewer="${i}" data-fallback-idx="${i}" />`
          : buildPlaceholderHTML(img);
        return `<div class="carousel-slide${i === currentImageIdx ? ' active' : ''}" data-index="${i}">${inner}</div>`;
      })
      .join('');

    // Graceful fallback if local image assets aren't next to the HTML
    carouselTrack.querySelectorAll('img.modal-img-real').forEach((imgEl) => {
      imgEl.addEventListener('error', () => {
        const idx = parseInt(imgEl.dataset.fallbackIdx, 10);
        const slide = imgEl.closest('.carousel-slide');
        if (slide && currentImages[idx]) {
          slide.innerHTML = buildPlaceholderHTML(currentImages[idx]);
        }
      });
    });

    carouselDots.innerHTML = currentImages
      .map((_, i) => `<span class="carousel-dot${i === currentImageIdx ? ' active' : ''}" data-index="${i}"></span>`)
      .join('');
  }

  function goToSlide(idx) {
    if (!currentImages.length) return;
    if (idx < 0) idx = currentImages.length - 1;
    if (idx >= currentImages.length) idx = 0;
    currentImageIdx = idx;
    carouselTrack.querySelectorAll('.carousel-slide').forEach((el, i) => el.classList.toggle('active', i === idx));
    carouselDots.querySelectorAll('.carousel-dot').forEach((el, i) => el.classList.toggle('active', i === idx));
  }

  function openProjectModal(idx) {
    const p = projectData[idx];
    if (!p || !modalOverlay) return;
    modalTitle.textContent = p.title;
    modalRole.textContent = p.role;
    modalBody.innerHTML = p.body;
    modalTech.innerHTML = p.tech.map((t) => `<span>${t}</span>`).join('');
    modalLinks.innerHTML = p.links
      .map((l) => `<a class="btn btn-secondary" href="${l.url}" target="_blank" rel="noopener"><i class="${l.icon}"></i> ${l.text}</a>`)
      .join('');
    modalLinks.style.display = p.links.length ? 'flex' : 'none';
    currentImages = p.images || [];
    currentImageIdx = 0;
    renderCarousel();
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.project-link-btn--details, .project-thumb[data-project]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openProjectModal(parseInt(trigger.dataset.project, 10));
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeProjectModal);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeProjectModal();
    });
  }

  // Fullscreen Image Viewer
  const imageViewer = document.getElementById('imageViewer');
  const viewerContent = document.getElementById('imageViewerContent');
  const viewerClose = document.getElementById('viewerClose');

  function openImageViewer(idx) {
    const img = currentImages[idx];
    if (!img || !imageViewer || !viewerContent) return;
    if (img.src) {
      viewerContent.innerHTML = `<img src="${img.src}" alt="${img.label}" />`;
      const viewerImg = viewerContent.querySelector('img');
      viewerImg.addEventListener('error', () => {
        viewerContent.innerHTML = `<div class="pixel-card" style="padding: 36px;">${buildPlaceholderHTML(img)}</div>`;
      });
    } else {
      viewerContent.innerHTML = `<div class="pixel-card" style="padding: 36px;">${buildPlaceholderHTML(img)}</div>`;
    }
    imageViewer.classList.add('open');
  }

  function closeImageViewer() {
    if (!imageViewer) return;
    imageViewer.classList.remove('open');
  }

  if (viewerClose) viewerClose.addEventListener('click', closeImageViewer);
  if (imageViewer) {
    imageViewer.addEventListener('click', (e) => {
      if (e.target === imageViewer) closeImageViewer();
    });
  }

  document.addEventListener('click', (e) => {
    const prev = e.target.closest('.carousel-prev');
    const next = e.target.closest('.carousel-next');
    const dot = e.target.closest('.carousel-dot');
    const viewer = e.target.closest('.modal-img-real');
    if (prev) goToSlide(currentImageIdx - 1);
    else if (next) goToSlide(currentImageIdx + 1);
    else if (dot) goToSlide(parseInt(dot.dataset.index, 10));
    else if (viewer && viewer.closest('.modal-overlay.open')) {
      const slide = viewer.closest('.carousel-slide');
      const imgIdx = parseInt(slide ? slide.dataset.index : viewer.dataset.viewer, 10);
      if (!isNaN(imgIdx) && currentImages[imgIdx]) openImageViewer(imgIdx);
    }
  });

  // ============================================================
  // 7. CV MODAL (Preview + Print/PDF + HTML Download)
  // ============================================================
  const cvModal = document.getElementById('cvModal');
  const cvModalClose = document.getElementById('cvModalClose');

  function openCVModal() {
    if (!cvModal) return;
    cvModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCVModal() {
    if (!cvModal) return;
    cvModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-cv]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openCVModal();
    });
  });

  if (cvModalClose) cvModalClose.addEventListener('click', closeCVModal);
  if (cvModal) {
    cvModal.addEventListener('click', (e) => {
      if (e.target === cvModal) closeCVModal();
    });
  }

  const cvPrintBtn = document.getElementById('cvPrintBtn');
  if (cvPrintBtn) {
    cvPrintBtn.addEventListener('click', () => window.print());
  }

  const cvDownloadBtn = document.getElementById('cvDownloadBtn');
  if (cvDownloadBtn) {
    cvDownloadBtn.addEventListener('click', () => {
      const cvInner = cvModal.querySelector('.modal-content--cv').cloneNode(true);
      const closeBtn = cvInner.querySelector('.modal-close');
      const dlBar = cvInner.querySelector('.cv-download');
      if (closeBtn) closeBtn.remove();
      if (dlBar) dlBar.remove();

      const standalone = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CV_NguyenTrongMinh_AIEngineer</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet" />
  <style>
    body{font-family:'Inter',sans-serif;background:#faf8f3;color:#161814;padding:40px;max-width:820px;margin:0 auto;line-height:1.6;}
    h2,h3,.cv-role,.cv-contact,.cv-entry-title,.cv-entry-date,.cv-skill-cat{font-family:'JetBrains Mono',monospace;}
    .cv-header{text-align:center;padding-bottom:16px;margin-bottom:22px;border-bottom:2px solid #0a001a;}
    .cv-role{color:#3b522b;font-weight:700;}
    .cv-contact{color:#596053;font-size:0.85rem;}
    .cv-section{margin-bottom:20px;}
    .cv-section h3{font-size:0.9rem;color:#3b522b;border-bottom:1.5px solid #0a001a;padding-bottom:4px;margin-bottom:10px;}
    .cv-entry-header{display:flex;justify-content:space-between;gap:12px;}
    .cv-entry-title{font-weight:700;font-size:0.92rem;}
    .cv-entry-date{color:#596053;font-size:0.78rem;}
    ul{padding-left:18px;margin:4px 0 10px;}
    li{font-size:0.9rem;color:#383d34;}
  </style>
</head>
<body>${cvInner.innerHTML}</body>
</html>`;

      const blob = new Blob([standalone], { type: 'text/html' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'CV_NguyenTrongMinh_AIEngineer.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeImageViewer();
      closeProjectModal();
      closeCVModal();
    }
  });

  // ============================================================
  // 8. IMAGE ERROR FALLBACKS (Handles both early & late 404s)
  // ============================================================
  function activateImageFallback(img) {
    const targetId = img.dataset.fallback;
    img.style.display = 'none';
    const fallbackEl = document.getElementById(targetId);
    if (fallbackEl) fallbackEl.style.display = 'flex';
  }

  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) {
      activateImageFallback(img);
    } else {
      img.addEventListener('error', () => activateImageFallback(img));
    }
  });

  // ============================================================
  // 9. CONTACT FORM
  // ============================================================
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('.btn-submit');
      const orig = btn.textContent;
      btn.textContent = 'TRANSMITTING...';
      btn.disabled = true;
      if (formStatus) formStatus.textContent = '';

      const data = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        subject: document.getElementById('subject').value.trim(),
        message: document.getElementById('message').value.trim()
      };

      fetch('https://formsubmit.co/ajax/tminh193.bil@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.success) {
            btn.textContent = 'MESSAGE SENT';
            if (formStatus) formStatus.textContent = '> Packet delivered successfully.';
            this.reset();
            setTimeout(() => {
              btn.textContent = orig;
              btn.disabled = false;
            }, 3000);
          } else {
            throw new Error('Submission failed');
          }
        })
        .catch(() => {
          btn.textContent = 'FAILED — USE EMAIL';
          if (formStatus) formStatus.textContent = '> Delivery blocked or offline. Email tminh193.bil@gmail.com directly.';
          setTimeout(() => {
            btn.textContent = orig;
            btn.disabled = false;
          }, 4000);
        });
    });
  }
})();
