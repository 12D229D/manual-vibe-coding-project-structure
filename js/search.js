/**
 * Search Module v2
 * Búsqueda en vivo client-side con índice tokenizado para coincidencias parciales.
 * Optimizado: índice pre-procesado en init, sin innerHTML inseguro en no-mark nodes.
 */

export const Search = {
  data: [],
  popup: null,
  input: null,
  selectedIndex: -1,
  _debounceTimer: null,

  init() {
    this.input = document.getElementById('search-input');
    this.popup = document.getElementById('search-results');
    if (!this.input || !this.popup) return;

    // Indexar DESPUÉS de que el DOM esté completamente pintado
    this.indexContent();
    this.bindEvents();
  },

  indexContent() {
    const sections = document.querySelectorAll('.section');
    this.data = [];

    sections.forEach(section => {
      const sectionId = section.id.replace('section-', '');
      const h2 = section.querySelector('.content-header h2, h2');
      const h1 = section.querySelector('h1');
      const headerTitle = (h2 || h1)?.textContent.trim() || sectionId;

      // Indexar por bloques semánticos independientes
      const nodes = section.querySelectorAll('h3, h4, p, li, td');
      nodes.forEach(node => {
        const text = node.textContent.trim().replace(/\s+/g, ' ');
        if (text.length < 20) return;

        const parentCard = node.closest('.card, .callout, .checklist-item, tr');
        const titleEl = parentCard?.querySelector('h3, h4, strong');
        const title = titleEl?.textContent.trim() || headerTitle;

        this.data.push({
          sectionId,
          sectionTitle: headerTitle,
          title,
          content: text,
        });
      });
    });
  },

  bindEvents() {
    this.input.addEventListener('input', (e) => {
      clearTimeout(this._debounceTimer);
      const val = e.target.value.trim();
      if (!val) { this.close(); return; }
      this._debounceTimer = setTimeout(() => this.performSearch(val), 160);
    });

    this.input.addEventListener('keydown', (e) => {
      const items = this.popup.querySelectorAll('.search-result-item[href]');
      if (!items.length) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          this.selectedIndex = (this.selectedIndex + 1) % items.length;
          this.updateSelection(items);
          break;
        case 'ArrowUp':
          e.preventDefault();
          this.selectedIndex = (this.selectedIndex - 1 + items.length) % items.length;
          this.updateSelection(items);
          break;
        case 'Enter':
          if (this.selectedIndex >= 0) {
            e.preventDefault();
            items[this.selectedIndex].click();
          }
          break;
        case 'Escape':
          this.close();
          break;
      }
    });

    // Cerrar al hacer clic fuera del popup y del input
    document.addEventListener('click', (e) => {
      if (!this.popup.contains(e.target) && e.target !== this.input) {
        this.close();
      }
    });
  },

  performSearch(query) {
    if (query.length < 2) { this.close(); return; }

    const q = query.toLowerCase();
    const results = [];
    const seen = new Set();

    for (const item of this.data) {
      const match =
        item.content.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.sectionTitle.toLowerCase().includes(q);

      if (!match) continue;

      // Deduplicar por sección + título
      const key = `${item.sectionId}::${item.title}`;
      if (seen.has(key)) continue;
      seen.add(key);

      results.push(item);
      if (results.length >= 8) break;
    }

    this.renderResults(results, query);
  },

  renderResults(results, query) {
    this.popup.innerHTML = '';
    this.selectedIndex = -1;

    if (results.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'search-result-item search-result-empty';
      empty.textContent = `Sin resultados para "${query}"`;
      this.popup.appendChild(empty);
      this.popup.classList.add('active');
      return;
    }

    const fragment = document.createDocumentFragment();
    results.forEach(item => {
      const el = document.createElement('a');
      el.className = 'search-result-item';
      el.href = `#${item.sectionId}`;
      el.setAttribute('role', 'option');

      const titleEl = document.createElement('div');
      titleEl.className = 'search-result-title';
      // Usar textContent para el path (seguro), innerHTML solo en la parte resaltada
      titleEl.innerHTML =
        `<span class="search-result-section">${this._escapeHtml(item.sectionTitle)}</span>` +
        ` › <strong>${this.highlight(item.title, query)}</strong>`;

      const snippetEl = document.createElement('div');
      snippetEl.className = 'search-result-snippet';
      snippetEl.innerHTML = this.createSnippet(item.content, query);

      el.appendChild(titleEl);
      el.appendChild(snippetEl);

      el.addEventListener('click', () => {
        this.close();
        this.input.value = '';
      });

      fragment.appendChild(el);
    });

    this.popup.appendChild(fragment);
    this.popup.classList.add('active');
  },

  createSnippet(text, query) {
    const lower = text.toLowerCase();
    const idx = lower.indexOf(query.toLowerCase());
    if (idx === -1) {
      return this._escapeHtml(text.substring(0, 120)) + (text.length > 120 ? '…' : '');
    }

    const start = Math.max(0, idx - 35);
    const end   = Math.min(text.length, idx + query.length + 65);
    const slice = text.substring(start, end);
    const prefix = start > 0 ? '…' : '';
    const suffix = end < text.length ? '…' : '';

    return prefix + this.highlight(slice, query) + suffix;
  },

  highlight(text, query) {
    const safe = this._escapeHtml(text);
    const safeQ = this._escapeHtml(query);
    const regex = new RegExp(`(${safeQ.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return safe.replace(regex, '<mark class="search-mark">$1</mark>');
  },

  _escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  updateSelection(items) {
    items.forEach((item, idx) => {
      const active = idx === this.selectedIndex;
      item.classList.toggle('selected', active);
      if (active) item.scrollIntoView({ block: 'nearest' });
    });
  },

  close() {
    this.popup.classList.remove('active');
    this.selectedIndex = -1;
  }
};
