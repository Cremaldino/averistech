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

  // 8. CORPORATE 4-CAPABILITY INTERACTIVE CONSOLE (index.html)
  const capTabs = document.querySelectorAll(".ol-cap-tab[data-cap]");
  if (capTabs.length > 0) {
    const capabilities = {
      venture: {
        tag: "VENTURE BUILDING & ENGINEERING",
        title: "Dall'architettura al prodotto in produzione",
        desc: "Ideazione, progettazione architetturale e sviluppo end-to-end di prodotti digitali scalabili, con standard enterprise e velocità di esecuzione da startup.",
        k1: "Approccio",
        v1: "Full-Stack In-House",
        k2: "Asset Proprietari",
        v2: "inQuadra · Wroomy · PetsGo"
      },
      agentic: {
        tag: "AI ARCHITECTURE & AGENTIC WORKFLOWS",
        title: "Agenti AI autonomi con supervisione umana",
        desc: "Progettiamo pipeline di Vision AI e orchestrazione LLM con logica Human-in-the-loop: l'intelligenza artificiale esegue il lavoro ripetitivo e il management mantiene il controllo.",
        k1: "Governance AI",
        v1: "Human-in-the-Loop",
        k2: "Privacy Modelli",
        v2: "Zero Data Retention UE"
      },
      saas: {
        tag: "SAAS PLATFORMS & ECOSYSTEMS",
        title: "Piattaforme cloud multi-tenant B2B e B2B2C",
        desc: "Architetture SaaS sicure, modulari e predisposte per integrarsi con i gestionali e i sistemi già presenti in azienda tramite API RESTful e connettori non invasivi.",
        k1: "Architettura",
        v1: "Multi-Tenant Cloud",
        k2: "Integrazioni",
        v2: "API RESTful & ERP"
      },
      data: {
        tag: "DATA ANALYTICS & MARKET INTELLIGENCE",
        title: "Decisioni guidate dai dati in tempo reale",
        desc: "Motori di pricing predittivo, monitoraggio scostamenti e vendor rating oggettivo per trasformare grandi volumi di dati frammentati in vantaggio operativo.",
        k1: "Motori Attivi",
        v1: "AutoScore™ · Price Intel",
        k2: "Target",
        v2: "CFO · Dealer · Operations"
      }
    };

    capTabs.forEach(btn => {
      btn.addEventListener("click", () => {
        capTabs.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const c = capabilities[btn.dataset.cap];
        if (!c) return;
        document.getElementById("cap-tag").textContent = c.tag;
        document.getElementById("cap-title").textContent = c.title;
        document.getElementById("cap-desc").textContent = c.desc;
        document.getElementById("cap-k1").textContent = c.k1;
        document.getElementById("cap-v1").textContent = c.v1;
        document.getElementById("cap-k2").textContent = c.k2;
        document.getElementById("cap-v2").textContent = c.v2;
      });
    });
  }

  // 9. INDUSTRIAL MACHINE SPEC DECK (index.html)
  const machineBtns = document.querySelectorAll(".ol-machine-btn[data-machine]");
  if (machineBtns.length > 0) {
    const machines = {
      inquadra: {
        logo: "media/inquadra-logo-transparent.png",
        domain: "averistech.it/inquadra.html",
        title: "inQuadra",
        desc: "Piattaforma SaaS per PMI e medie imprese che automatizza Ciclo Passivo (riconciliazione a 3 vie tra Ordini, DDT e Fatture SDI) e Ciclo Attivo (acquisizione ordini clienti da PDF ed email), integrandosi senza cambiare gestionale.",
        primaryHref: "inquadra.html",
        primaryText: "Esplora la Piattaforma inQuadra →",
        secondaryHref: "inquadra.html#calculator",
        secondaryText: "Simula il ROI Aziendale",
        inp: "Ordini d'acquisto ERP, bolle DDT cartacee/PDF, fatture SDI XML e ordini clienti via email",
        engine: "Vision AI (99,4% accuratezza) + Riconciliazione a 3 vie riga per riga + Price Intelligence",
        out: "Dati validati pronti per l'ERP, blocco anomalie di prezzo/quantità e bozza contestazione fornitore"
      },
      wroomy: {
        logo: "media/wroomy-logo.png",
        domain: "wroomy.it",
        title: "Wroomy",
        desc: "Motore SaaS di Market Intelligence per il settore automotive. Aggrega e normalizza in tempo reale migliaia di annunci per fornire valutazioni predittive oggettive a dealer, flotte aziendali e privati.",
        primaryHref: "wroomy.html",
        primaryText: "Apri Scheda Progetto →",
        secondaryHref: "https://wroomy.it",
        secondaryText: "Visita wroomy.it ↗",
        inp: "Annunci di mercato, storico deprezzamento, chilometraggio, allestimenti e domanda locale",
        engine: "Algoritmo proprietario AutoScore™ basato su modelli di Machine Learning e pricing predittivo",
        out: "Quotazione reale certificata, benchmark competitivo per dealer B2B e valutazione istantanea B2C"
      },
      petsgo: {
        logo: "media/logo_petsgo.png",
        domain: "petsgo.it",
        title: "PetsGo",
        desc: "Ecosistema mobile e cloud per il pet care e la telemedicina veterinaria. Unisce app native iOS e Android per i proprietari con dashboard B2B per cliniche, libretto sanitario digitale e prenotazioni.",
        primaryHref: "petsgo.html",
        primaryText: "Apri Scheda Progetto →",
        secondaryHref: "https://petsgo.it",
        secondaryText: "Visita petsgo.it ↗",
        inp: "Profili pet, libretti sanitari, piani vaccinali, terapie e disponibilità delle strutture veterinarie",
        engine: "Architettura Headless Cloud multi-tenant + Booking Engine + App native iOS & Android",
        out: "Mappa strutture pet-friendly, promemoria sanitari automatici e gestione appuntamenti B2B2C"
      },
      freelancerhost: {
        logo: "media/logo-freelancerhost.jpg",
        domain: "freelancerhost.com · In Stand-by",
        title: "FreelancerHost",
        desc: "Hub editoriale e archivio di guide pratiche dedicate a freelancer, consulenti e professionisti digitali su strumenti di lavoro e produttività autonoma. Attualmente in stand-by editoriale.",
        primaryHref: "freelancerhost.html",
        primaryText: "Apri Scheda Progetto →",
        secondaryHref: "https://freelancerhost.com",
        secondaryText: "Visita l'archivio ↗",
        inp: "Esperienza operativa sul lavoro autonomo, recensioni tool digitali e workflow quotidiani",
        engine: "Architettura editoriale leggera orientata a SEO e consultazione rapida",
        out: "Archivio pubblico di guide pratiche e risorse per liberi professionisti (online in sola lettura)"
      }
    };

    machineBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        machineBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const m = machines[btn.dataset.machine];
        if (!m) return;
        document.getElementById("spec-logo").src = m.logo;
        document.getElementById("spec-domain").textContent = m.domain;
        document.getElementById("spec-title").textContent = m.title;
        document.getElementById("spec-desc").textContent = m.desc;
        const pLink = document.getElementById("spec-link-primary");
        pLink.href = m.primaryHref;
        pLink.textContent = m.primaryText;
        const sLink = document.getElementById("spec-link-secondary");
        sLink.href = m.secondaryHref;
        sLink.textContent = m.secondaryText;
        if (m.secondaryHref.startsWith("http")) {
          sLink.target = "_blank";
          sLink.rel = "noopener noreferrer";
        } else {
          sLink.removeAttribute("target");
          sLink.removeAttribute("rel");
        }
        document.getElementById("spec-in").textContent = m.inp;
        document.getElementById("spec-engine").textContent = m.engine;
        document.getElementById("spec-out").textContent = m.out;
      });
    });
  }

  // 10. INQUADRA LIVE INTERACTIVE WORKBENCH (inquadra.html)
  const wbTabs = document.querySelectorAll(".wb-tab[data-wb-scenario]");
  const wbRunBtn = document.getElementById("wb-run-btn");
  if (wbTabs.length > 0 && wbRunBtn) {
    const wbScenarios = {
      price: {
        steps: [
          { code: "ODA", title: "Ordine d'Acquisto #ODA-8842", meta: "ERP Zucchetti • Fornitore: Metallurgica Veneta Srl", val: "€ 3.450,00 (50 pz)", status: "ok" },
          { code: "DDT", title: "DDT Ricevuto #DDT-4192/B", meta: "Scansione Vision OCR • Magazzino Centrale", val: "50 pz Accettati ✓", status: "ok" },
          { code: "SDI", title: "Fattura Elettronica #FPR-109", meta: "SDI XML Inbound • Importo: € 3.620,00", val: "Discrepanza +€ 170", status: "warning" }
        ],
        tag: "Discrepanza Intercettata & Risolta",
        speed: "Elaborato in 0.74s",
        body: "<strong>Anomalia rilevata:</strong> Rincaro non pattuito di € 3,40/pz su riga 2 (\"Flangia Inox\"). Bozza di contestazione e richiesta Nota di Credito generate in automatico. Pagamento bloccato a tutela dei margini.",
        pill: "Pronto per invio all'ERP"
      },
      qty: {
        steps: [
          { code: "ODA", title: "Ordine d'Acquisto #ODA-9104", meta: "ERP TeamSystem • Logistica Nord Spa", val: "120 colli (€ 4.800)", status: "ok" },
          { code: "DDT", title: "DDT con Riserva #DDT-881", meta: "Vision AI legge nota a mano \"108 colli\"", val: "108 colli (-12 pz)", status: "warning" },
          { code: "SDI", title: "Fattura Elettronica #FT-2240", meta: "SDI XML Inbound • Fatturati 120 colli", val: "Eccedenza 12 colli", status: "warning" }
        ],
        tag: "Ammanco Rilevato in Bolla",
        speed: "Elaborato in 0.82s",
        body: "<strong>Anomalia quantità:</strong> 12 colli mancanti rispetto alla fattura da € 4.800,00. Fattura messa in quarantena contabile con calcolo automatico dello storno di € 480,00.",
        pill: "Quarantena & Storno € 480"
      },
      active: {
        steps: [
          { code: "PDF", title: "Ordine Cliente Email #ORD-331", meta: "Allegato PDF non strutturato • 18 righe", val: "18 righe estratte ✓", status: "ok" },
          { code: "AI", title: "Abbinamento Codici & Listini", meta: "Normalizzazione articoli e sconti cliente", val: "100% abbinati ✓", status: "ok" },
          { code: "ERP", title: "Caricamento su Gestionale", meta: "API RESTful pronta verso SAP / Mexal", val: "Ordine #OC-412 ✓", status: "ok" }
        ],
        tag: "Ordine Validato & Sincronizzato",
        speed: "Elaborato in 0.61s",
        body: "<strong>Ciclo Attivo completato:</strong> Tutte le 18 righe ordine, quantità, date di consegna e condizioni commerciali sono state mappate sull'ERP senza alcun data entry manuale (-14 min risparmiati).",
        pill: "Sincronizzato su ERP"
      }
    };

    let activeWbKey = "price";
    const statusPill = document.getElementById("wb-status-pill");
    const stepEls = [1, 2, 3].map(i => document.getElementById(`wb-step-${i}`));

    const runWorkbench = (key, animate = true) => {
      activeWbKey = key;
      const s = wbScenarios[key];
      if (!s) return;

      s.steps.forEach((st, idx) => {
        const i = idx + 1;
        document.getElementById(`wb-code-${i}`).textContent = st.code;
        document.getElementById(`wb-title-${i}`).textContent = st.title;
        document.getElementById(`wb-meta-${i}`).textContent = st.meta;
        const valEl = document.getElementById(`wb-val-${i}`);
        valEl.textContent = st.val;
        valEl.className = `step-status ${st.status}`;
        stepEls[idx]?.classList.remove("wb-processing");
      });

      const finish = () => {
        stepEls.forEach(el => el?.classList.remove("wb-processing"));
        document.getElementById("wb-res-tag-text").textContent = s.tag;
        document.getElementById("wb-res-speed").textContent = s.speed;
        document.getElementById("wb-res-body").innerHTML = s.body;
        document.getElementById("wb-res-pill-text").textContent = s.pill;
        if (statusPill) statusPill.textContent = "VERIFIED";
      };

      if (!animate) {
        finish();
        return;
      }

      if (statusPill) statusPill.textContent = "RECONCILING";
      document.getElementById("wb-res-speed").textContent = "Analisi Vision AI...";
      stepEls[0]?.classList.add("wb-processing");
      setTimeout(() => {
        stepEls[0]?.classList.remove("wb-processing");
        stepEls[1]?.classList.add("wb-processing");
      }, 220);
      setTimeout(() => {
        stepEls[1]?.classList.remove("wb-processing");
        stepEls[2]?.classList.add("wb-processing");
      }, 450);
      setTimeout(finish, 700);
    };

    wbTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        wbTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        runWorkbench(tab.dataset.wbScenario, true);
      });
    });

    wbRunBtn.addEventListener("click", () => {
      runWorkbench(activeWbKey, true);
    });
  }

  // 11. FLOATING COMMAND DOCK SCROLLSPY (ACTIVE SECTION HIGHLIGHT)
  const dockAnchorLinks = Array.from(document.querySelectorAll('.ol-command-dock .ol-dock-link[href^="#"]'));
  if (dockAnchorLinks.length > 0 && "IntersectionObserver" in window) {
    const dockSections = dockAnchorLinks
      .map(link => ({ link, el: document.querySelector(link.getAttribute("href")) }))
      .filter(item => item.el);

    if (dockSections.length > 0) {
      const dockObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            dockAnchorLinks.forEach(l => l.classList.remove("active"));
            const match = dockSections.find(item => item.el === entry.target);
            if (match && !match.link.classList.contains("cta")) {
              match.link.classList.add("active");
            }
          }
        });
      }, { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 });

      dockSections.forEach(item => dockObserver.observe(item.el));
    }
  }
});
