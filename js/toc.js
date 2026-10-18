/**
 * TOC (Table of Contents) Module v2
 * Genera tabla de contenidos dinámica por sección activa.
 * Exporta updateActiveSectionTOC como método público para que app.js lo llame al navegar.
 */

export const TOC = {
  init() {
    this.updateActiveSectionTOC();
    // Escuchar cambios de hash para sincronizar el TOC
    window.addEventListener('hashchange', () => this.updateActiveSectionTOC());
  },

  updateActiveSectionTOC() {
    const activeSection = document.querySelector('.section.active');
    if (!activeSection) return;

    const tocContainer = activeSection.querySelector('.section-quick-toc');
    if (!tocContainer) return;

    const headings = activeSection.querySelectorAll('h2, h3');
    if (!headings.length) { tocContainer.innerHTML = ''; return; }

    tocContainer.innerHTML = '';
    const tocList = document.createElement('ul');
    tocList.className = 'quick-toc-list';
    tocList.setAttribute('role', 'list');

    headings.forEach((heading, idx) => {
      // Asignar ID si no lo tiene
      if (!heading.id) {
        const slug = heading.textContent
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9áéíóúüñ]+/gi, '-')
          .replace(/^-+|-+$/g, '');
        heading.id = `${activeSection.id}-h${idx}-${slug}`.substring(0, 60);
      }

      const li = document.createElement('li');
      li.className = `toc-item toc-${heading.tagName.toLowerCase()}`;

      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent.replace(/^\d+\.\s+/, '').trim();
      link.className = 'toc-link';

      link.addEventListener('click', (e) => {
        e.preventDefault();
        heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Actualizar URL sin disparar hashchange completo
        history.pushState(null, '', `#${heading.id}`);
      });

      li.appendChild(link);
      tocList.appendChild(li);
    });

    tocContainer.appendChild(tocList);
  }
};
