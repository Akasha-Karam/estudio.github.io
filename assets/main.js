// ===============================================================
// Estudio - script principal
// - Búsqueda/filtro sobre las cards (recyclerView)
// - Resaltado activo en el TOC (secciones y subsecciones) al hacer scroll
// - Índice plegable en móvil
// - Botón "Copiar" en los bloques de código
// - Botón "Volver arriba"
// ===============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ---------- Búsqueda en la home ----------
  const searchInput = document.querySelector('#search-input');
  const cards = document.querySelectorAll('.cards-grid .card');

  if (searchInput && cards.length) {
    searchInput.addEventListener('input', e => {
      const q = e.target.value.toLowerCase().trim();
      cards.forEach(card => {
        const txt = card.textContent.toLowerCase();
        card.style.display = txt.includes(q) ? '' : 'none';
      });
    });
  }

  // ---------- TOC activo al hacer scroll (incluye subsecciones) ----------
  const tocLinks = Array.from(document.querySelectorAll('.toc a[href^="#"]'));
  const targets = tocLinks
    .map(a => document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))))
    .filter(Boolean);

  if (tocLinks.length && targets.length) {
    let ticking = false;
    const updateActive = () => {
      ticking = false;
      const offset = 120;
      let current = targets[0];
      for (const t of targets) {
        if (t.getBoundingClientRect().top - offset <= 0) current = t;
        else break;
      }
      tocLinks.forEach(a => {
        const active = a.getAttribute('href') === '#' + current.id;
        a.classList.toggle('active', active);
        if (active && window.innerWidth > 900) {
          const toc = a.closest('.toc');
          if (toc) {
            const aTop = a.offsetTop, h = toc.clientHeight;
            if (aTop < toc.scrollTop || aTop > toc.scrollTop + h - 40) {
              toc.scrollTop = aTop - h / 3;
            }
          }
        }
      });
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(updateActive); }
    }, { passive: true });
    updateActive();
  }

  // ---------- Índice plegable en móvil ----------
  const toc = document.querySelector('.toc');
  if (toc) {
    const title = toc.querySelector('h4');
    if (title) {
      title.setAttribute('role', 'button');
      title.setAttribute('tabindex', '0');
      const toggle = () => toc.classList.toggle('open');
      title.addEventListener('click', toggle);
      title.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
      toc.querySelectorAll('a').forEach(a =>
        a.addEventListener('click', () => toc.classList.remove('open')));
    }
  }

  // ---------- Botón "Copiar" en los bloques de código ----------
  document.querySelectorAll('.content pre').forEach(pre => {
    const code = pre.querySelector('code');
    if (!code) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrapper';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copiar';
    btn.setAttribute('aria-label', 'Copiar código');
    btn.addEventListener('click', async () => {
      const text = code.innerText;
      try {
        await navigator.clipboard.writeText(text);
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) { /* nada */ }
        ta.remove();
      }
      btn.textContent = '¡Copiado!';
      setTimeout(() => { btn.textContent = 'Copiar'; }, 1500);
    });
    wrapper.appendChild(btn);
  });

  // ---------- Botón "Volver arriba" ----------
  if (document.querySelector('.content')) {
    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'back-to-top';
    up.setAttribute('aria-label', 'Volver arriba');
    up.textContent = '↑';
    up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(up);
    const showUp = () => up.classList.toggle('visible', window.scrollY > 600);
    window.addEventListener('scroll', showUp, { passive: true });
    showUp();
  }

});
