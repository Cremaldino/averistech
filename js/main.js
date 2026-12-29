/**
 * AverisTech - Main Interactive UI Script
 * Handles navbar scroll effects, mobile hamburger menu, smooth scrolling,
 * and contact form submission with Toast notifications.
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. SCROLL NAVBAR GLASSMORPHISM EFFECT
  const navbar = document.getElementById("navbar");
  const handleScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll(); // Initial check

  // 1b. HERO BACKGROUND SCROLL DISSOLVE (HOMEPAGE & APP PAGES)
  const heroBackdrop = document.getElementById("home-hero-backdrop");
  const heroSection = heroBackdrop ? heroBackdrop.closest("section") : document.getElementById("hero");
  if (heroSection && heroBackdrop) {
    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ticking = false;

    const updateHeroDissolve = () => {
      ticking = false;
      const heroHeight = heroSection.offsetHeight || 520;
      const fadeEnd = heroHeight * 0.52;
      const scrollTop = Math.max(0, window.scrollY || window.pageYOffset || 0);
      const progress = Math.min(1, scrollTop / fadeEnd);

      heroBackdrop.style.opacity = String(Math.max(0, 1 - Math.pow(progress, 0.85)).toFixed(3));
      if (!prefersReducedMotion) {
        const shiftY = (scrollTop * 0.16).toFixed(1);
        heroBackdrop.style.transform = `translate3d(0, ${shiftY}px, 0)`;
      }
    };

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeroDissolve);
      }
    }, { passive: true });

    updateHeroDissolve();
  }

  // 2. MOBILE HAMBURGER MENU TOGGLE
  const navToggleBtn = document.getElementById("nav-toggle");
  const navLinksList = document.getElementById("nav-links");

  if (navToggleBtn && navLinksList) {
    navToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = navLinksList.classList.toggle("open");
      navToggleBtn.classList.toggle("active", isOpen);
      navToggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Close mobile menu when clicking a link
    const navLinks = navLinksList.querySelectorAll("a");
    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        navLinksList.classList.remove("open");
        navToggleBtn.classList.remove("active");
        navToggleBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Close on click outside
    document.addEventListener("click", (e) => {
      if (!navLinksList.contains(e.target) && !navToggleBtn.contains(e.target) && navLinksList.classList.contains("open")) {
        navLinksList.classList.remove("open");
        navToggleBtn.classList.remove("active");
        navToggleBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 3. CONTACT FORM SUBMISSION (MAILTO METHOD) & TOAST NOTIFICATION
  const contactForm = document.getElementById("contact-form");
  const toastNotification = document.getElementById("toast-notification");

  if (contactForm && toastNotification) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("form-name")?.value.trim() || "Visitatore";
      const email = document.getElementById("form-email")?.value.trim() || "";
      const subject = document.getElementById("form-subject")?.value.trim() || "Contatto dal sito web";
      const message = document.getElementById("form-message")?.value.trim() || "";

      const targetEmail = "info@averistech.it";
      const mailtoSubject = encodeURIComponent(`[AverisTech Contatto] ${subject}`);
      const mailtoBody = encodeURIComponent(
        `Nome / Azienda: ${name}\nEmail del mittente: ${email}\n\nMessaggio:\n${message}`
      );
      const mailtoUrl = `mailto:${targetEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

      // Show Toast Notification
      toastNotification.classList.add("show");

      // Open email client with pre-filled message
      window.location.href = mailtoUrl;

      // Clear Form Fields
      contactForm.reset();

      // Automatically hide toast after 4.5 seconds
      setTimeout(() => {
        toastNotification.classList.remove("show");
      }, 4500);
    });
  }

  // 4. INQUADRA LEAD FORM SUBMISSION (CLOUDFLARE WORKER BACKEND)
  const CLOUDFLARE_WORKER_URL = "https://averistech-inquadra-lead.vincenzo-cesarini.workers.dev";

  const roiLeadForm = document.getElementById("roi-lead-form");
  const btnSubmitLead = document.getElementById("btn-submit-lead");
  const toastMessage = document.getElementById("toast-message");

  if (roiLeadForm) {
    roiLeadForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const nome = document.getElementById("form-nome")?.value.trim() || "";
      const email = document.getElementById("form-email")?.value.trim() || "";
      const tel = document.getElementById("form-tel")?.value.trim() || "";
      const azienda = document.getElementById("form-azienda")?.value.trim() || "";
      const erp = document.getElementById("form-erp")?.value || "Non specificato";
      const docs = document.getElementById("form-docs")?.value || "500";
      const honeypot = document.getElementById("form-honeypot")?.value || "";

      // 1. Loading UI State
      const originalBtnHtml = btnSubmitLead ? btnSubmitLead.innerHTML : "Richiedi Informazioni";
      if (btnSubmitLead) {
        btnSubmitLead.disabled = true;
        btnSubmitLead.innerHTML = `
          <svg style="display:inline-block; vertical-align:middle; width:18px; height:18px; margin-right:8px; animation: spin 1s linear infinite;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
            <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"></path>
          </svg>
          Invio in corso...
        `;
      }

      // Check if running directly as a local file (file://)
      if (window.location.protocol === "file:") {
        setTimeout(() => {
          if (btnSubmitLead) {
            btnSubmitLead.innerHTML = "✓ Test Locale Completato";
            btnSubmitLead.style.background = "var(--iq-emerald, #059669)";
            btnSubmitLead.style.borderColor = "var(--iq-emerald, #059669)";
          }
          if (toastMessage) {
            toastMessage.textContent = "Modalità test locale: i browser bloccano le chiamate API esterne dai file aperti direttamente (file://). Per l'invio reale apri http://localhost:8000/inquadra.html o la pagina online.";
          }
          if (toastNotification) {
            toastNotification.classList.add("show");
          }

          roiLeadForm.reset();
          const docsInput = document.getElementById("form-docs");
          const calcDocs = document.getElementById("calc-docs");
          if (docsInput && calcDocs) {
            docsInput.value = calcDocs.value;
          }

          setTimeout(() => {
            if (btnSubmitLead) {
              btnSubmitLead.disabled = false;
              btnSubmitLead.innerHTML = originalBtnHtml;
              btnSubmitLead.style.background = "";
              btnSubmitLead.style.borderColor = "";
            }
            if (toastNotification) {
              toastNotification.classList.remove("show");
            }
          }, 4500);
        }, 500);
        return;
      }

      try {
        // 2. Direct Background POST to Cloudflare Worker
        const response = await fetch(CLOUDFLARE_WORKER_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify({
            name: nome,
            email: email,
            phone: tel,
            company: azienda,
            erp: erp,
            volume_documenti: `${docs} doc/mese`,
            _honeypot: honeypot
          })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          // Success State
          if (btnSubmitLead) {
            btnSubmitLead.innerHTML = "✓ Richiesta Inviata!";
            btnSubmitLead.style.background = "var(--iq-emerald, #059669)";
            btnSubmitLead.style.borderColor = "var(--iq-emerald, #059669)";
          }

          if (toastMessage) {
            toastMessage.textContent = "Richiesta inviata con successo! Un nostro analista ti contatterà entro 24 ore.";
          }
          if (toastNotification) {
            toastNotification.classList.add("show");
          }

          // Reset Form and restore slider docs value
          roiLeadForm.reset();
          const docsInput = document.getElementById("form-docs");
          const calcDocs = document.getElementById("calc-docs");
          if (docsInput && calcDocs) {
            docsInput.value = calcDocs.value;
          }

          setTimeout(() => {
            if (btnSubmitLead) {
              btnSubmitLead.disabled = false;
              btnSubmitLead.innerHTML = originalBtnHtml;
              btnSubmitLead.style.background = "";
              btnSubmitLead.style.borderColor = "";
            }
          }, 4500);
        } else {
          const detail = result.details ? (typeof result.details === "string" ? result.details : JSON.stringify(result.details)) : "";
          const errorMsg = detail ? `${result.error || "Errore"}: ${detail}` : (result.error || result.message || "Errore durante la trasmissione dei dati");
          throw new Error(errorMsg);
        }
      } catch (err) {
        console.error("Errore invio form inQuadra:", err);

        // Error State
        if (btnSubmitLead) {
          btnSubmitLead.disabled = false;
          btnSubmitLead.innerHTML = originalBtnHtml;
        }

        if (toastMessage) {
          toastMessage.textContent = "Errore durante l'invio. Riprova tra poco o scrivi direttamente a info@averistech.it.";
        }
        if (toastNotification) {
          toastNotification.classList.add("show");
        }
      } finally {
        setTimeout(() => {
          if (toastNotification) {
            toastNotification.classList.remove("show");
          }
        }, 5500);
      }
    });
  }

  // 5. VENTURE LAB EXPANDABLE LEDGER (SINGLE-OPEN ACCORDION)
  const ventureRows = document.querySelectorAll(".venture-ledger .venture-row");
  if (ventureRows.length > 1) {
    ventureRows.forEach(row => {
      row.addEventListener("toggle", () => {
        if (row.open) {
          ventureRows.forEach(other => {
            if (other !== row && other.open) {
              other.open = false;
            }
          });
        }
      });
    });
  }

  // 7. INQUADRA INTERACTIVE BEFORE / AFTER MODE SWITCHER
  const compareLedger = document.getElementById("ds-compare-ledger");
  const modeButtons = document.querySelectorAll(".ds-mode-btn[data-compare-view]");
  if (compareLedger && modeButtons.length > 0) {
    modeButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const view = btn.getAttribute("data-compare-view");
        compareLedger.setAttribute("data-view", view);
        modeButtons.forEach(b => {
          const isSelected = b === btn;
          b.classList.toggle("active", isSelected);
          b.setAttribute("aria-selected", isSelected ? "true" : "false");
        });
      });
    });
  }
});
