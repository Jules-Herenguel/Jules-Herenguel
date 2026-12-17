(() => {
  const $ = (sel, root = document) => root.querySelector(sel);

  // 1. Menu mobile
  const burger = $('#burger');
  const menu = $('#mobileMenu');

  if (burger && menu) {
    burger.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(isOpen));
    });

    menu.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        menu.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 2. Fenêtre modale (injecte le contenu d'un bloc caché via data-modal)
  const modal = $('#modal');
  const modalBody = $('#mBody');
  const closeBtn = $('#mClose');
  let lastTrigger = null;

  function openModal(source, trigger) {
    if (!source || !modal || !modalBody) return;
    lastTrigger = trigger;
    modalBody.innerHTML = source.innerHTML;
    const title = $('h3', modalBody);
    if (title) title.id = 'mTitle';
    modal.classList.add('is-open');
    modal.scrollTop = 0;
    document.body.classList.add('no-scroll');
    closeBtn?.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    if (modalBody) modalBody.innerHTML = '';
    lastTrigger?.focus();
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-modal]');
    if (trigger) {
      const target = document.getElementById(trigger.dataset.modal);
      openModal(target, trigger);
    } else if (e.target === modal || e.target === closeBtn) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('is-open')) {
      closeModal();
    }
  });

  // 3. Boutons « Copier »
  document.querySelectorAll('.copy').forEach((btn) => {
    const originalLabel = btn.textContent;

    btn.addEventListener('click', async () => {
      const valueEl = btn.closest('.contact-item')?.querySelector('.contact-value');
      if (!valueEl) return;

      const value = valueEl.textContent.trim();

      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = value;
        document.body.append(temp);
        temp.select();
        document.execCommand('copy');
        temp.remove();
      }

      btn.textContent = 'Copié';
      setTimeout(() => {
        btn.textContent = originalLabel;
      }, 1500);
    });
  });

  // 4. Année automatique du pied de page
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();