const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

// Add scrolled class for navbar background
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// Toggle mobile nav
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
});

// Close mobile nav on link click
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
    });
});

// Scroll Reveal
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px'
});

// Observe all .reveal elements (stagger cards)
document.querySelectorAll('.reveal').forEach((el, i) => {
    // Cards get a stagger delay
    if (el.classList.contains('gallery-card')) {
        el.style.transitionDelay = `${(i % 3) * 0.09}s`;
    }
    revealObserver.observe(el);
});

// Gallery Filter

const filterBtns = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.gallery-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {

        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        cards.forEach(card => {
            const match = filter === 'all' || card.dataset.category === filter;
            if (match) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });

        buildVisibleIndex();
    });
});

// Lightbox / Modal

const modal = document.getElementById('modal');
const backdrop = document.getElementById('modalBackdrop');
const modalImg = document.getElementById('modalImg');
const modalName = document.getElementById('modalName');
const modalTag = document.getElementById('modalTag');
const modalSpec = document.getElementById('modalSpec');
const modalCounter = document.getElementById('modalCounter');
const modalClose = document.getElementById('modalClose');
const modalPrev = document.getElementById('modalPrev');
const modalNext = document.getElementById('modalNext');

let visibleCards = [];
let currentIndex = 0;

function buildVisibleIndex() {
    visibleCards = Array.from(cards).filter(c => !c.classList.contains('hidden'));
}

buildVisibleIndex();

function getCardData(card) {
    return {
        src: card.querySelector('img').src,
        alt: card.querySelector('img').alt,
        name: card.querySelector('.card-name').textContent,
        tag: card.querySelector('.card-tag').textContent,
        spec: card.querySelector('.card-spec').textContent,
    };
}

function openModal(index) {
    currentIndex = index;
    const card = visibleCards[currentIndex];
    const data = getCardData(card);

    // Update image & caption
    modalImg.src = data.src;
    modalImg.alt = data.alt;
    modalName.textContent = data.name;
    modalTag.textContent = data.tag;
    modalSpec.textContent = data.spec;
    modalCounter.textContent = `${currentIndex + 1} / ${visibleCards.length}`;

    // Animate open
    modal.classList.add('active');
    backdrop.classList.add('active');
    document.body.classList.add('modal-open');
}

function closeModal() {
    modal.classList.remove('active');
    backdrop.classList.remove('active');
    document.body.classList.remove('modal-open');
    // Clear src after transition to free memory
    setTimeout(() => { modalImg.src = ''; }, 380);
}

function prevImage() {
    const newIndex = (currentIndex - 1 + visibleCards.length) % visibleCards.length;
    openModal(newIndex);
}

function nextImage() {
    const newIndex = (currentIndex + 1) % visibleCards.length;
    openModal(newIndex);
}

cards.forEach(card => {
    card.addEventListener('click', () => {
        buildVisibleIndex(); // refresh in case filters changed
        const idx = visibleCards.indexOf(card);
        if (idx !== -1) openModal(idx);
    });
});

modalClose.addEventListener('click', closeModal);
backdrop.addEventListener('click', closeModal);

modalPrev.addEventListener('click', (e) => { e.stopPropagation(); prevImage(); });
modalNext.addEventListener('click', (e) => { e.stopPropagation(); nextImage(); });

// Keyboard Navigation
document.addEventListener('keydown', (e) => {
  if (!modal.classList.contains('active')) return;

  switch (e.key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      e.preventDefault();
      prevImage();
      break;
    case 'ArrowRight':
    case 'ArrowDown':
      e.preventDefault();
      nextImage();
      break;
    case 'Escape':
      closeModal();
      break;
  }
});

// Touch Support (Mobile)
let touchStartX = 0;
let touchStartY = 0;
const SWIPE_THRESHOLD = 50; // minimum px to register a swipe

modal.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].clientX;
  touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

modal.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;

  // Only trigger if horizontal swipe is dominant
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE_THRESHOLD) {
    if (dx < 0) {
      nextImage(); // swipe left → next
    } else {
      prevImage(); // swipe right → prev
    }
  }
}, { passive: true });

function preloadAdjacentImages() {
  const prevIdx = (currentIndex - 1 + visibleCards.length) % visibleCards.length;
  const nextIdx = (currentIndex + 1) % visibleCards.length;

  [prevIdx, nextIdx].forEach(idx => {
    const src = visibleCards[idx]?.querySelector('img')?.src;
    if (src) {
      const img = new Image();
      img.src = src.replace('w=800', 'w=1200');
    }
  });
}

// Preload on modal open after a short delay
const openObserver = new MutationObserver(() => {
  if (modal.classList.contains('active')) {
    setTimeout(preloadAdjacentImages, 200);
  }
});
openObserver.observe(modal, { attributes: true, attributeFilter: ['class'] });

// Smooth active nav highlight
const sections = document.querySelectorAll('section[id], footer[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.id;
            navAnchors.forEach(a => {
                a.style.color = a.getAttribute('href') === `#${id}`
                    ? 'var(--white)'
                    : '';
            });
        }
    });
}, { threshold: 0.35 });

sections.forEach(s => sectionObserver.observe(s));
