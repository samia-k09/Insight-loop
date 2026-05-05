/**
 * InsightLoop — js/pages/index.js
 * Landing page: GSAP animations, stat counters, AI chat demo, navbar scroll.
 */

// ── Register GSAP ScrollTrigger ──────────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

// ── Navbar Scroll Effect ─────────────────────────────────────────────────────
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });
})();

// ── Hero Animations (on page load) ──────────────────────────────────────────
(function animateHero() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from('#hero-badge', { opacity: 0, y: 20, duration: 0.6 })
    .from('#hero-headline', { opacity: 0, y: 30, duration: 0.7 }, '-=0.3')
    .from('#hero-sub',      { opacity: 0, y: 20, duration: 0.6 }, '-=0.4')
    .from('#hero-cta > *',  { opacity: 0, y: 20, stagger: 0.12, duration: 0.5 }, '-=0.3')
    .from('#hero-stats > *', { opacity: 0, y: 15, stagger: 0.1, duration: 0.5 }, '-=0.2')
    .from('#hero-visual',   { opacity: 0, x: 40, duration: 0.8 }, '-=0.6');
})();

// ── Animated Stat Counters ───────────────────────────────────────────────────
(function initCounters() {
  const statEls = document.querySelectorAll('.hero__stat-val[data-count]');

  statEls.forEach(el => {
    const target = parseInt(el.dataset.count, 10);

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 2,
          ease: 'power2.out',
          onUpdate: function () {
            const v = Math.round(this.targets()[0].val);
            el.textContent = target >= 1000
              ? (v >= 1000 ? (v / 1000).toFixed(0) + 'K+' : v.toString())
              : v + (target === 98 ? '%' : '+');
          }
        });
      }
    });
  });
})();

// ── How It Works — stagger animate on scroll ─────────────────────────────────
(function animateHIW() {
  gsap.from('#hiw-steps .hiw-step', {
    scrollTrigger: { trigger: '#hiw-steps', start: 'top 80%', once: true },
    opacity: 0,
    x: -40,
    stagger: 0.2,
    duration: 0.7,
    ease: 'power2.out'
  });
})();

// ── Feature Cards — stagger animate on scroll ────────────────────────────────
(function animateFeatures() {
  gsap.from('#features-grid .feature-card', {
    scrollTrigger: { trigger: '#features-grid', start: 'top 80%', once: true },
    opacity: 0,
    y: 40,
    stagger: 0.1,
    duration: 0.6,
    ease: 'power2.out'
  });
})();

// ── AI Chat Demo ─────────────────────────────────────────────────────────────
(function initChatDemo() {
  const chatBody = document.getElementById('demo-chat-body');
  if (!chatBody) return;

  const conversation = [
    {
      role: 'user',
      text: 'What are the top 3 complaints this month?'
    },
    {
      role: 'ai',
      text: 'Based on <strong>247 responses</strong> this month, your top 3 complaints are:<br><br>1. 🌡️ <strong>Food Temperature</strong> — mentioned in 34 responses<br>2. ⏱️ <strong>Long Wait Times</strong> — 28 responses<br>3. 👤 <strong>Staff Behavior</strong> — 19 responses<br><br>Food temperature complaints also correlate with high urgency ratings.'
    },
    {
      role: 'user',
      text: 'Which of these is most urgent?'
    },
    {
      role: 'ai',
      text: '🔴 <strong>Food Temperature</strong> is most urgent — 18 of those 34 responses also rated overall experience <strong>1 or 2 stars</strong>, and 12 indicated they would <em>not</em> recommend your business. I recommend addressing kitchen processes immediately.'
    }
  ];

  let index = 0;
  let triggered = false;

  function appendMessage(msg) {
    const el = document.createElement('div');
    el.className = `demo-msg demo-msg--${msg.role}`;

    const iconClass = msg.role === 'ai' ? 'bi-robot' : 'bi-person-fill';
    const iconColor = msg.role === 'ai' ? 'var(--color-accent)' : 'var(--color-accent-2)';

    el.innerHTML = `
      <div class="demo-msg__icon" style="color:${iconColor}">
        <i class="bi ${iconClass}"></i>
      </div>
      <div class="demo-msg__bubble">${msg.text}</div>
    `;
    chatBody.appendChild(el);
    chatBody.scrollTop = chatBody.scrollHeight;

    // Trigger visibility with a tiny delay
    requestAnimationFrame(() => {
      requestAnimationFrame(() => el.classList.add('visible'));
    });
  }

  function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'demo-msg demo-msg--ai visible';
    typing.id = 'typing-indicator';
    typing.innerHTML = `
      <div class="demo-msg__icon" style="color:var(--color-accent)"><i class="bi bi-robot"></i></div>
      <div class="demo-msg__bubble">
        <div class="demo-typing">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;
    chatBody.appendChild(typing);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  }

  function playNext() {
    if (index >= conversation.length) {
      // Loop the demo after a pause
      setTimeout(() => {
        chatBody.innerHTML = '';
        index = 0;
        playNext();
      }, 5000);
      return;
    }

    const msg = conversation[index];
    index++;

    if (msg.role === 'user') {
      appendMessage(msg);
      setTimeout(playNext, 1200);
    } else {
      showTyping();
      setTimeout(() => {
        removeTyping();
        appendMessage(msg);
        setTimeout(playNext, 2200);
      }, 1800);
    }
  }

  // Start when scrolled into view
  ScrollTrigger.create({
    trigger: '#demo-chat',
    start: 'top 80%',
    once: true,
    onEnter: () => {
      if (!triggered) {
        triggered = true;
        setTimeout(playNext, 600);
      }
    }
  });
})();

// ── Industries Grid — stagger animate ────────────────────────────────────────
(function animateIndustries() {
  gsap.from('#industries-grid .industry-tile', {
    scrollTrigger: { trigger: '#industries-grid', start: 'top 85%', once: true },
    opacity: 0,
    scale: 0.92,
    stagger: 0.08,
    duration: 0.5,
    ease: 'back.out(1.7)'
  });
})();

// ── Testimonials — stagger animate ───────────────────────────────────────────
(function animateTestimonials() {
  gsap.from('#testimonials-grid .testimonial-card', {
    scrollTrigger: { trigger: '#testimonials-grid', start: 'top 85%', once: true },
    opacity: 0,
    y: 30,
    stagger: 0.15,
    duration: 0.6,
    ease: 'power2.out'
  });
})();

// ── CTA Banner ───────────────────────────────────────────────────────────────
(function animateCTA() {
  gsap.from('#cta-banner', {
    scrollTrigger: { trigger: '#cta-banner', start: 'top 85%', once: true },
    opacity: 0,
    scale: 0.97,
    duration: 0.7,
    ease: 'power2.out'
  });
})();

// ── Generate decorative dot grid (for auth pages too if needed) ──────────────
(function buildDotGrids() {
  document.querySelectorAll('.auth-brand__dots').forEach(container => {
    for (let i = 0; i < 64; i++) {
      const dot = document.createElement('div');
      dot.className = 'auth-brand__dot';
      container.appendChild(dot);
    }
  });
})();

// ── Smooth scroll for anchor links ───────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
