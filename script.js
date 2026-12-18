(() => {
    'use strict';
  
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  
    // 1. Menu mobile
    function initBurger() {
      const burger = $('#burger');
      const menu = $('#navLinks');
      if (!burger || !menu) return;
  
      const setOpen = (open) => {
        menu.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
      };
  
      burger.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
      menu.addEventListener('click', (e) => {
        if (e.target.closest('a')) setOpen(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setOpen(false);
      });
    }
  
    // 2. Lien actif de la navigation au défilement
    function initActiveLink() {
      const links = $$('.nav-links a');
      const sections = $$('main > section[id]');
      const linkFor = (sec) => links.find((a) => a.getAttribute('href') === '#' + (sec.dataset.nav || sec.id));
  
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const current = linkFor(entry.target);
          links.forEach((a) => a.classList.toggle('is-active', a === current));
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
  
      sections.forEach((sec) => io.observe(sec));
    }
  
    // 3. Filtres (Tout, catégories G*, projets P*)
    function initFilters() {
      const buttons = $$('.filter');
      const cards = $$('.rt-card');
      const items = $$('.ac-item');
  
      function apply(f) {
        buttons.forEach((b) => {
          const on = b.dataset.filter === f;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
  
        const isGroup = /^G\d$/.test(f);
        const isProject = /^P\d$/.test(f);
  
        items.forEach((li) => {
          li.hidden = isProject && !(li.dataset.saes || '').split(' ').includes(f);
        });
  
        cards.forEach((card) => {
          card.hidden = isGroup
            ? card.dataset.rt !== f
            : (isProject && !$$('.ac-item', card).some((li) => !li.hidden));
        });
      }
  
      buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter)));
    }
  
    // 4. Modales et lightbox des images de preuves
    const modal = $('#modal');
    const modalBody = $('#modalBody');
    const modalClose = $('#modalClose');
    const lightbox = $('#lightbox');
    const lbImg = $('#lightboxImg');
    const lbCap = $('#lightboxCap');
    let opener = null;
  
    function openModal(id, trigger) {
      const host = document.getElementById(id);
      const source = host && $('.modal-source', host);
      if (!source || !modal || !modalBody) return;
  
      if (!modal.classList.contains('is-open')) opener = trigger;
      modalBody.innerHTML = source.innerHTML;
      const title = $('h3', modalBody);
      if (title) title.id = 'modalTitle';
  
      modal.classList.add('is-open');
      modal.scrollTop = 0;
      document.body.classList.add('no-scroll');
      modalClose?.focus();
    }
  
    function closeModal() {
      if (!modal) return;
      modal.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
      if (modalBody) modalBody.innerHTML = '';
      if (opener) {
        opener.focus();
        opener = null;
      }
    }
  
    function openLightbox(img) {
      if (!lightbox || !lbImg) return;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      const cap = img.closest('figure') && $('figcaption', img.closest('figure'));
      if (lbCap) lbCap.textContent = cap ? cap.textContent : '';
      lightbox.classList.add('is-open');
    }
  
    function closeLightbox() {
      if (!lightbox || !lbImg) return;
      lightbox.classList.remove('is-open');
      lbImg.removeAttribute('src');
    }
  
    function initModals() {
      document.addEventListener('click', (e) => {
        const opn = e.target.closest('[data-open]');
        if (opn) {
          openModal(opn.dataset.open, opn);
          return;
        }
        const img = e.target.closest('.proof img');
        if (img) {
          openLightbox(img);
          return;
        }
        if (e.target.closest('#lightbox')) {
          closeLightbox();
          return;
        }
        if (e.target === modal || e.target.closest('#modalClose')) closeModal();
      });
  
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (lightbox?.classList.contains('is-open')) closeLightbox();
        else if (modal?.classList.contains('is-open')) closeModal();
      });
    }
  
    // 5. Boutons « Copier »
    function initCopy() {
      $$('.copy-btn').forEach((btn) => {
        const initialLabel = btn.textContent;
        btn.addEventListener('click', async () => {
          const val = $('.c-val', btn.closest('.c-card'))?.textContent.trim();
          if (!val) return;
          try {
            await navigator.clipboard.writeText(val);
          } catch {
            const temp = document.createElement('textarea');
            temp.value = val;
            document.body.append(temp);
            temp.select();
            document.execCommand('copy');
            temp.remove();
          }
          btn.textContent = 'Copié';
          setTimeout(() => { btn.textContent = initialLabel; }, 1500);
        });
      });
    }
  
    // 6. Formulaire client mailto (sans serveur)
    function initMailForm() {
      const form = $('#mailForm');
      const status = $('#formStatus');
      if (!form) return;
  
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const to = $('#contactEmail')?.textContent.trim() || '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
          if (status) status.textContent = 'Renseigne une adresse email valide dans la carte Email.';
          return;
        }
        const data = new FormData(form);
        const subject = (data.get('objet') || '').toString().trim() || 'Contact portfolio';
        const body = `Nom : ${data.get('nom')}\nEmail : ${data.get('email')}\n\n${data.get('message')}`;
        if (status) status.textContent = 'Ouverture de votre messagerie...';
        window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      });
    }
  
    // 7. Bouton retour en haut
    function initToTop() {
      const btn = $('#toTop');
      if (!btn) return;
      const toggle = () => btn.classList.toggle('is-visible', window.scrollY > 600);
      window.addEventListener('scroll', toggle, { passive: true });
      btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      toggle();
    }
  
    // 8. Masque les images de cartes absentes pendant le développement
    document.addEventListener('error', (e) => {
      if (e.target.tagName === 'IMG' && e.target.closest('.card-img')) e.target.remove();
    }, true);
  
    // Initialisation
    initBurger();
    initActiveLink();
    initFilters();
    initModals();
    initCopy();
    initMailForm();
    initToTop();
  
    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  })();
