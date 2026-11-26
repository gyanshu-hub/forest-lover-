/**
 * FOREST LOVER — Master Application Controller (Light Theme & Strict Scroll Lock)
 * Manages Entry Transition, Scroll Locking State, Context-Aware Cursor,
 * Filterable Gallery with Fullscreen Lightbox, and GSAP Forest Journey.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize 3D Forest World & Procedural Sound Engine
  const forestWorld = new ForestWorld3D('webgl-forest-canvas');
  const audioEngine = new ForestAudioEngine();

  // Strict Pre-Entry State Management
  let hasEntered = false;

  function preventScroll(e) {
    if (!hasEntered) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }

  // Intercept wheel, touch, and scroll keys before entry
  window.addEventListener('wheel', preventScroll, { passive: false });
  window.addEventListener('touchmove', preventScroll, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (!hasEntered) {
      if (['ArrowDown', 'ArrowUp', 'Space', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.code)) {
        e.preventDefault();
      }
    }
  });

  // 2. Custom Cursor with Context-Aware Text
  const cursorDot = document.querySelector('.custom-cursor');
  const cursorFollower = document.querySelector('.custom-cursor-follower');
  const cursorLabel = document.querySelector('.custom-cursor-label');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let followerX = mouseX;
  let followerY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorDot) {
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }
  });

  function renderCursor() {
    followerX += (mouseX - followerX) * 0.16;
    followerY += (mouseY - followerY) * 0.16;
    if (cursorFollower) {
      cursorFollower.style.left = `${followerX}px`;
      cursorFollower.style.top = `${followerY}px`;
    }
    requestAnimationFrame(renderCursor);
  }
  renderCursor();

  // Context-aware Cursor Labels
  function setCursorContext(label = 'EXPLORE') {
    if (cursorLabel) cursorLabel.textContent = label;
  }

  const photoCards = document.querySelectorAll('.photo-card');
  photoCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      cursorDot?.classList.add('hovering');
      cursorFollower?.classList.add('hovering');
      setCursorContext('VIEW PHOTO');
    });
    card.addEventListener('mouseleave', () => {
      cursorDot?.classList.remove('hovering');
      cursorFollower?.classList.remove('hovering');
      setCursorContext('EXPLORE');
    });
  });

  const buttons = document.querySelectorAll('button, a, .filter-pill, .collection-strip, .expedition-card');
  buttons.forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      cursorDot?.classList.add('hovering');
      cursorFollower?.classList.add('hovering');
      setCursorContext('SELECT');
    });
    btn.addEventListener('mouseleave', () => {
      cursorDot?.classList.remove('hovering');
      cursorFollower?.classList.remove('hovering');
      setCursorContext('EXPLORE');
    });
  });

  // 3. Gateway Entrance Transitions (Strict Pre-Entry Scroll Lock Release)
  const gateway = document.getElementById('entrance-gateway');
  const siteHeader = document.querySelector('.site-header');
  const btnEnterWild = document.getElementById('btn-enter-wild');
  const btnEnterSilent = document.getElementById('btn-enter-silent');
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const audioStatusText = document.getElementById('audio-status-text');

  function enterExperience(withAudio) {
    if (hasEntered) return;

    if (withAudio) {
      audioEngine.start();
      audioToggleBtn?.classList.add('active');
      if (audioStatusText) audioStatusText.textContent = 'Natural Ambience Active';
    } else {
      audioEngine.mute();
      audioToggleBtn?.classList.remove('active');
      if (audioStatusText) audioStatusText.textContent = 'Silent Mode';
    }

    // Cinematic Gateway Zoom & Reveal
    gsap.to(gateway, {
      opacity: 0,
      scale: 1.06,
      duration: 1.3,
      ease: 'power3.inOut',
      onComplete: () => {
        gateway.classList.add('entered');
        siteHeader?.classList.remove('hidden');

        // UNLOCK SCROLL ONLY WHEN TRANSITION IS READY
        hasEntered = true;
        document.body.classList.remove('scroll-locked');
        document.documentElement.classList.remove('scroll-locked');

        // Trigger ScrollTrigger refresh
        if (typeof ScrollTrigger !== 'undefined') {
          ScrollTrigger.refresh();
        }
      }
    });

    // Camera move into forest
    if (forestWorld && forestWorld.camera) {
      gsap.to(forestWorld.camera.position, {
        z: 8,
        duration: 2.2,
        ease: 'power2.out'
      });
    }
  }

  btnEnterWild?.addEventListener('click', () => enterExperience(true));
  btnEnterSilent?.addEventListener('click', () => enterExperience(false));

  // Audio Toggle Button in HUD
  audioToggleBtn?.addEventListener('click', () => {
    const isPlaying = audioEngine.toggle();
    if (isPlaying) {
      audioToggleBtn.classList.add('active');
      if (audioStatusText) audioStatusText.textContent = 'Natural Ambience Active';
    } else {
      audioToggleBtn.classList.remove('active');
      if (audioStatusText) audioStatusText.textContent = 'Silent Mode';
    }
  });

  // 4. Fullscreen Navigation Drawer
  const menuTriggerBtn = document.getElementById('menu-trigger-btn');
  const navOverlay = document.getElementById('cinematic-nav-overlay');
  const navLinks = document.querySelectorAll('.nav-link');

  menuTriggerBtn?.addEventListener('click', () => {
    menuTriggerBtn.classList.toggle('open');
    navOverlay?.classList.toggle('open');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuTriggerBtn?.classList.remove('open');
      navOverlay?.classList.remove('open');
    });
  });

  // 5. Category Filtering in Signature Gallery
  const filterPills = document.querySelectorAll('.filter-pill');

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.getAttribute('data-filter');

      photoCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          gsap.to(card, {
            autoAlpha: 1,
            scale: 1,
            duration: 0.5,
            ease: 'power2.out',
            display: 'block'
          });
        } else {
          gsap.to(card, {
            autoAlpha: 0,
            scale: 0.95,
            duration: 0.4,
            ease: 'power2.in',
            display: 'none'
          });
        }
      });
    });
  });

  // 6. Fullscreen Lightbox Modal Viewer
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxMainImg = document.getElementById('lightbox-main-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCategory = document.getElementById('lightbox-category');
  const lightboxLocation = document.getElementById('lightbox-location');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const btnCloseLightbox = document.getElementById('btn-close-lightbox');
  const btnPrevPhoto = document.getElementById('lightbox-btn-prev');
  const btnNextPhoto = document.getElementById('lightbox-btn-next');

  let currentPhotoIndex = 0;
  const photoDataList = [];

  photoCards.forEach((card, index) => {
    const imgEl = card.querySelector('.photo-card-media img');
    const titleEl = card.querySelector('.card-title');
    const badgeEl = card.querySelector('.card-taxonomy-badge');
    const metaEl = card.querySelector('.card-meta span');
    const caption = card.getAttribute('data-caption') || 'Captured in natural wilderness habitat.';

    photoDataList.push({
      src: imgEl ? imgEl.src : '',
      title: titleEl ? titleEl.textContent : 'Wildlife Subject',
      category: badgeEl ? badgeEl.textContent : 'Wildlife',
      location: metaEl ? metaEl.textContent : 'Forest Reserve',
      caption: caption
    });

    card.addEventListener('click', () => {
      openLightbox(index);
    });
  });

  function openLightbox(index) {
    currentPhotoIndex = index;
    updateLightboxContent();
    lightboxModal?.classList.add('active');
  }

  function updateLightboxContent() {
    const data = photoDataList[currentPhotoIndex];
    if (!data) return;

    if (lightboxMainImg) lightboxMainImg.src = data.src;
    if (lightboxTitle) lightboxTitle.textContent = data.title;
    if (lightboxCategory) lightboxCategory.textContent = data.category;
    if (lightboxLocation) lightboxLocation.textContent = data.location;
    if (lightboxCaption) lightboxCaption.textContent = `"${data.caption}"`;
  }

  btnCloseLightbox?.addEventListener('click', () => {
    lightboxModal?.classList.remove('active');
  });

  btnPrevPhoto?.addEventListener('click', (e) => {
    e.stopPropagation();
    currentPhotoIndex = (currentPhotoIndex - 1 + photoDataList.length) % photoDataList.length;
    updateLightboxContent();
  });

  btnNextPhoto?.addEventListener('click', (e) => {
    e.stopPropagation();
    currentPhotoIndex = (currentPhotoIndex + 1) % photoDataList.length;
    updateLightboxContent();
  });

  window.addEventListener('keydown', (e) => {
    if (!lightboxModal?.classList.contains('active')) return;
    if (e.key === 'Escape') lightboxModal.classList.remove('active');
    if (e.key === 'ArrowLeft') btnPrevPhoto?.click();
    if (e.key === 'ArrowRight') btnNextPhoto?.click();
  });

  // 7. GSAP ScrollTrigger Forest Storytelling Journey
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Parallax & Smooth Scale on Forest Journey Scenes
    const storyScenes = document.querySelectorAll('.story-scene');
    storyScenes.forEach(scene => {
      const backdrop = scene.querySelector('.scene-backdrop');
      const caption = scene.querySelector('.scene-caption-box');

      if (backdrop) {
        gsap.fromTo(backdrop, 
          { scale: 1.15, y: -30 },
          {
            scale: 1.0,
            y: 30,
            ease: 'none',
            scrollTrigger: {
              trigger: scene,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }

      if (caption) {
        gsap.fromTo(caption,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: scene,
              start: 'top 75%'
            }
          }
        );
      }
    });

    // Gallery Cards Stagger Reveal
    gsap.from('.photo-card', {
      scrollTrigger: {
        trigger: '.gallery-editorial-grid',
        start: 'top 85%'
      },
      y: 50,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out'
    });
  }

  // 8. Contact Form Submission Feedback
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name')?.value.trim();
    const email = document.getElementById('contact-email')?.value.trim();

    if (!name || !email) {
      if (formFeedback) {
        formFeedback.className = 'form-feedback-message error';
        formFeedback.textContent = 'Please fill out all required fields.';
      }
      return;
    }

    if (formFeedback) {
      formFeedback.className = 'form-feedback-message success';
      formFeedback.textContent = 'Thank you for connecting with the wild. We will respond within 24 hours.';
      contactForm.reset();
    }
  });
});
