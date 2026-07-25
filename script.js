/* ==========================================================================
   PRINTING PRESS — script.js
   Vanilla JavaScript only. No dependencies.
   Handles: mobile nav, smooth scroll, form validation, scroll-to-top,
   product filtering, footer year, and scroll-reveal animations.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ------------------------------------------------------------------------
     1. MOBILE HAMBURGER MENU
     ------------------------------------------------------------------------ */
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');
  var navOverlay = document.getElementById('navOverlay');

  function closeMenu() {
    hamburger.classList.remove('active');
    navLinks.classList.remove('active');
    navOverlay.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    var isOpen = navLinks.classList.toggle('active');
    hamburger.classList.toggle('active', isOpen);
    navOverlay.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (hamburger && navLinks && navOverlay) {
    hamburger.addEventListener('click', toggleMenu);
    navOverlay.addEventListener('click', closeMenu);

    // Close the mobile menu whenever a nav link is tapped
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Close menu on resize back to desktop width
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) closeMenu();
    });
  }

  /* ------------------------------------------------------------------------
     2. SMOOTH SCROLL FOR ON-PAGE ANCHOR LINKS
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href*="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = anchor.getAttribute('href');
      var hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;

      var targetId = href.substring(hashIndex + 1);
      var samePage = href.substring(0, hashIndex) === '' ||
                      href.substring(0, hashIndex) === window.location.pathname.split('/').pop();

      if (!targetId) return;
      var target = document.getElementById(targetId);

      if (samePage && target) {
        e.preventDefault();
        var headerOffset = document.querySelector('.site-header').offsetHeight;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerOffset - 12;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. SCROLL-TO-TOP BUTTON
     ------------------------------------------------------------------------ */
  var scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    window.addEventListener('scroll', function () {
      scrollTopBtn.classList.toggle('show', window.scrollY > 420);
    });
    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     4. SCROLL-REVEAL FADE-IN ANIMATIONS
     ------------------------------------------------------------------------ */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // Fallback: reveal everything immediately if IntersectionObserver is unsupported
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------------------------
     5. PRODUCT FILTER (Products page only)
     ------------------------------------------------------------------------ */
  var filterBar = document.getElementById('filterBar');
  var productGrid = document.getElementById('productGrid');
  var noResults = document.getElementById('noResults');

  if (filterBar && productGrid) {
    var filterButtons = filterBar.querySelectorAll('.filter-btn');
    var productCards = productGrid.querySelectorAll('.product-card');

    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;

      filterButtons.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      var filter = btn.getAttribute('data-filter');
      var visibleCount = 0;

      productCards.forEach(function (card) {
        var matches = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !matches);
        if (matches) visibleCount++;
      });

      if (noResults) {
        noResults.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. CONTACT FORM VALIDATION
     ------------------------------------------------------------------------ */
  var contactForm = document.getElementById('contactForm');
  var formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    var fields = {
      name: { input: document.getElementById('name'), group: document.getElementById('group-name') },
      mobile: { input: document.getElementById('mobile'), group: document.getElementById('group-mobile') },
      email: { input: document.getElementById('email'), group: document.getElementById('group-email') },
      message: { input: document.getElementById('message'), group: document.getElementById('group-message') }
    };

    var mobilePattern = /^[0-9]{10}$/;  
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setError(field, hasError) {
      field.group.classList.toggle('has-error', hasError);
    }

    function validateName() {
      var value = fields.name.input.value.trim();
      var valid = value.length >= 2;
      setError(fields.name, !valid);
      return valid;
    }

    function validateMobile() {
      var value = fields.mobile.input.value.trim().replace(/\s|-/g, '');
      var valid = mobilePattern.test(value);
      setError(fields.mobile, !valid);
      return valid;
    }

    function validateEmail() {
      var value = fields.email.input.value.trim();
      var valid = emailPattern.test(value);
      setError(fields.email, !valid);
      return valid;
    }

    function validateMessage() {
      var value = fields.message.input.value.trim();
      var valid = value.length >= 10;
      setError(fields.message, !valid);
      return valid;
    }

    // Validate on blur for immediate feedback
    fields.name.input.addEventListener('blur', validateName);
    fields.mobile.input.addEventListener('blur', validateMobile);
    fields.email.input.addEventListener('blur', validateEmail);
    fields.message.input.addEventListener('blur', validateMessage);

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var isValid = [
        validateName(),
        validateMobile(),
        validateEmail(),
        validateMessage()
      ].every(Boolean);

      if (!isValid) {
        var firstError = contactForm.querySelector('.has-error input, .has-error textarea');
        if (firstError) firstError.focus();
        if (formSuccess) formSuccess.classList.remove('show');
        return;
      }

      // No backend is wired up — simulate a successful submission.
      // In production, replace this block with a fetch() call to your API.
      if (formSuccess) {
        formSuccess.classList.add('show');
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      contactForm.reset();
      Object.keys(fields).forEach(function (key) {
        setError(fields[key], false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. FOOTER — AUTO-UPDATE COPYRIGHT YEAR
     ------------------------------------------------------------------------ */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
