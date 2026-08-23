/* ============================================
   1. SCROLL PROGRESS BAR
   Calculates how far down the page we've scrolled
   and sets the width of the bar at the top accordingly.
============================================ */
const scrollProgress = document.getElementById('scrollProgress');

window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = (scrollTop / docHeight) * 100;
  scrollProgress.style.width = `${percent}%`;
});

/* ============================================
   2. NAVBAR: shrink on scroll + highlight active link
============================================ */
const mainNav = document.getElementById('mainNav');
const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  // Shrink navbar after scrolling down a bit
  mainNav.classList.toggle('scrolled', window.scrollY > 60);

  // Figure out which section is currently in view
  let current = '';
  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
});

// Auto-close the mobile menu after tapping a link
const navMenu = document.getElementById('navMenu');
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    if (navMenu.classList.contains('show')) {
      const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navMenu);
      bsCollapse.hide();
    }
  });
});

/* ============================================
   3. TYPED ROLE EFFECT
   Cycles through a list of roles, typing and
   deleting each one letter by letter.
============================================ */
const roles = ['Business Analyst', 'Web Developer', 'Problem Solver', 'Fast Learner'];
const typedEl = document.getElementById('typedRole');
let roleIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  const currentRole = roles[roleIndex];

  if (!deleting) {
    charIndex++;
    typedEl.textContent = currentRole.slice(0, charIndex);
    if (charIndex === currentRole.length) {
      deleting = true;
      setTimeout(typeLoop, 1400); // pause when word is fully typed
      return;
    }
  } else {
    charIndex--;
    typedEl.textContent = currentRole.slice(0, charIndex);
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }

  setTimeout(typeLoop, deleting ? 40 : 80);
}

typeLoop();

/* ============================================
   4. SCROLL-TRIGGERED ANIMATIONS
   Used for: fade-in reveals, animated counters,
   and animated skill bars — all powered by one
   IntersectionObserver watching different elements.
============================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// --- Animated counters (the stats strip numbers) ---
const counters = document.querySelectorAll('.stat-number');

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 50)); // ~50 increments

      const interval = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(interval);
        }
        el.textContent = current;
      }, 30);

      counterObserver.unobserve(el); // only run once per counter
    }
  });
}, { threshold: 0.5 });

counters.forEach((el) => counterObserver.observe(el));

// --- Animated skill bars ---
const skillFills = document.querySelectorAll('.skill-fill');

const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      el.style.width = `${el.dataset.percent}%`;
      skillObserver.unobserve(el);
    }
  });
}, { threshold: 0.4 });

skillFills.forEach((el) => skillObserver.observe(el));

/* ============================================
   5. PROJECT FILTER
   Shows/hides project cards based on the
   selected category button.
============================================ */
const filterButtons = document.querySelectorAll('.filter-btn');
const projectItems = document.querySelectorAll('.project-item');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    // Update which button looks active
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    projectItems.forEach((item) => {
      const matches = filter === 'all' || item.dataset.category === filter;
      item.classList.toggle('hidden', !matches);
    });
  });
});

/* ============================================
   6. 3D TILT EFFECT ON PROJECT CARDS
   Tracks the mouse position over each card and
   rotates it slightly toward the cursor.
============================================ */
document.querySelectorAll('.tilt-card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;   // mouse position within the card
    const y = e.clientY - rect.top;

    // Convert position into a small rotation angle (max ~8 degrees)
    const rotateX = ((y / rect.height) - 0.5) * -8;
    const rotateY = ((x / rect.width) - 0.5) * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  });

  // Reset the card when the mouse leaves
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
  });
});

/* ============================================
   7. BACK TO TOP BUTTON
============================================ */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  backToTop.style.display = window.scrollY > 500 ? 'flex' : 'none';
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============================================
   8. CONTACT FORM VALIDATION
   Checks the fields and shows inline errors.
   NOTE: does not send an email by itself — connect
   to a service like Formspree, or your own backend,
   to actually receive submissions.
============================================ */
const form = document.getElementById('contactForm');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  let isValid = true;

  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const message = document.getElementById('message');

  document.getElementById('nameError').textContent = '';
  document.getElementById('emailError').textContent = '';
  document.getElementById('messageError').textContent = '';
  document.getElementById('formSuccess').textContent = '';

  if (name.value.trim() === '') {
    document.getElementById('nameError').textContent = 'Please enter your name.';
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.value.trim())) {
    document.getElementById('emailError').textContent = 'Please enter a valid email.';
    isValid = false;
  }

  if (message.value.trim() === '') {
    document.getElementById('messageError').textContent = 'Please write a short message.';
    isValid = false;
  }

  if (isValid) {
    document.getElementById('formSuccess').textContent = 'Thanks! Your message is ready to send.';
    form.reset();
  }
});

/* ============================================
   9. AUTO-UPDATE FOOTER YEAR
============================================ */
document.getElementById('year').textContent = new Date().getFullYear();
