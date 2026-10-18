/**
 * App Module — Core Application Logic v2.1
 * Enrutamiento SPA, Tema, Checklist, Pestañas, Copiado y Utilidades
 */

import { TOC } from './toc.js';
import { Search } from './search.js';

const App = {
  theme: 'dark',
  defaultSection: 'inicio',

  init() {
    this.initTheme();
    this.initNavigation();
    this.initSidebar();
    this.initTabs();
    this.initChecklist();
    this.initCopyButtons();
    this.initKeyboardShortcuts();
    TOC.init();
    Search.init();
  },

  /* ==================== Tema Claro / Oscuro ==================== */
  initTheme() {
    const saved = localStorage.getItem('vibe_struct_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.theme = saved || (prefersDark ? 'dark' : 'light');
    this.applyTheme(this.theme);

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme(this.theme);
        localStorage.setItem('vibe_struct_theme', this.theme);
        this.showToast(`Modo ${this.theme === 'dark' ? 'oscuro' : 'claro'} activado`);
      });
    }
  },

  applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
  },

  /* ==================== SPA Router por Hash ==================== */
  initNavigation() {
    window.addEventListener('hashchange', () => this.handleRouting());
    this.handleRouting();
  },

  handleRouting() {
    const hash = window.location.hash.replace('#', '') || this.defaultSection;
    const targetSection = document.getElementById(`section-${hash}`);

    if (!targetSection) return;

    // Desactivar todas las secciones y activar la nueva
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    targetSection.classList.add('active');

    // Actualizar estado visual de los nav-links
    document.querySelectorAll('.nav-link').forEach(link => {
      const isActive = link.getAttribute('data-section') === hash;
      link.classList.toggle('active', isActive);
      link.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.closeSidebar();
  },

  /* ==================== Sidebar Móvil ==================== */
  initSidebar() {
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar    = document.getElementById('sidebar');
    const overlay    = document.getElementById('overlay');

    if (menuToggle && sidebar && overlay) {
      menuToggle.addEventListener('click', () => {
        const isOpen = sidebar.classList.toggle('open');
        overlay.classList.toggle('active', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
      });
      overlay.addEventListener('click', () => this.closeSidebar());
    }
  },

  closeSidebar() {
    const sidebar    = document.getElementById('sidebar');
    const overlay    = document.getElementById('overlay');
    const menuToggle = document.getElementById('menu-toggle');
    if (!sidebar) return;
    sidebar.classList.remove('open');
    if (overlay)    overlay.classList.remove('active');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  },

  /* ==================== Pestañas Interactivas ==================== */
  initTabs() {
    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.tab-btn');
      if (!tabBtn) return;
      const container = tabBtn.closest('.tabs-container');
      if (!container) return;

      const targetId = tabBtn.getAttribute('data-tab');
      container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      container.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      tabBtn.classList.add('active');
      const pane = container.querySelector(`#${targetId}`);
      if (pane) pane.classList.add('active');
    });
  },

  /* ==================== Checklist Interactiva ==================== */
  initChecklist() {
    const widget = document.getElementById('architecture-checklist');
    if (!widget) return;

    const savedState = JSON.parse(localStorage.getItem('vibe_struct_checklist') || '{}');
    const checkboxes = widget.querySelectorAll('.checklist-checkbox');

    checkboxes.forEach(cb => {
      if (savedState[cb.id]) {
        cb.checked = true;
        cb.closest('.checklist-item')?.classList.add('checked');
      }
      cb.addEventListener('change', () => {
        cb.closest('.checklist-item')?.classList.toggle('checked', cb.checked);
        this.updateChecklistScore();
      });
    });

    this.updateChecklistScore(false);
  },

  updateChecklistScore(notify = true) {
    const widget = document.getElementById('architecture-checklist');
    if (!widget) return;

    const checkboxes = widget.querySelectorAll('.checklist-checkbox');
    const total = checkboxes.length;
    if (total === 0) return;

    let checkedCount = 0;
    const state = {};
    checkboxes.forEach(cb => {
      if (cb.checked) checkedCount++;
      state[cb.id] = cb.checked;
    });

    localStorage.setItem('vibe_struct_checklist', JSON.stringify(state));

    const percent = Math.round((checkedCount / total) * 100);
    const scoreVal    = document.getElementById('checklist-score-val');
    const scoreStatus = document.getElementById('checklist-score-status');
    const progressFill = document.getElementById('checklist-progress-fill');

    if (scoreVal)     scoreVal.textContent = `${percent}%`;
    if (progressFill) progressFill.style.width = `${percent}%`;

    if (scoreStatus) {
      if (percent === 100) {
        scoreStatus.textContent = '🚀 Nivel Vibe Pro (Estructura Óptima)';
        scoreStatus.style.color = 'var(--success)';
      } else if (percent >= 75) {
        scoreStatus.textContent = '✨ Arquitectura Fuerte y Escalable';
        scoreStatus.style.color = 'var(--accent-secondary)';
      } else if (percent >= 45) {
        scoreStatus.textContent = '⚠️ Estructura Básica (Mejorable)';
        scoreStatus.style.color = 'var(--warning)';
      } else {
        scoreStatus.textContent = '🔴 Riesgo Alto de Alucinación de Contexto';
        scoreStatus.style.color = 'var(--danger)';
      }
    }

    if (notify && percent === 100) {
      this.showToast('¡Felicidades! Tu repositorio cumple con el 100% del estándar Vibe Coding.');
    }
  },

  /* ==================== Copia de Código / Boilerplates ==================== */
  initCopyButtons() {
    document.addEventListener('click', async (e) => {
      const copyBtn = e.target.closest('.btn-copy');
      if (!copyBtn) return;

      const targetId = copyBtn.getAttribute('data-copy-target');
      const targetEl = targetId
        ? document.getElementById(targetId)
        : copyBtn.closest('.code-block, .tree-viewer')?.querySelector('pre, .tree-body');

      if (!targetEl) return;

      // Texto limpio sin markup HTML
      const text = targetEl.textContent.trim();

      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Fallback para contextos sin permisos HTTPS
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }

      const originalHtml = copyBtn.innerHTML;
      copyBtn.innerHTML = '<span>✓ Copiado</span>';
      copyBtn.style.color = 'var(--success)';
      copyBtn.style.borderColor = 'var(--success)';
      this.showToast('Contenido copiado al portapapeles');
      setTimeout(() => {
        copyBtn.innerHTML = originalHtml;
        copyBtn.style.color = '';
        copyBtn.style.borderColor = '';
      }, 2000);
    });
  },

  /* ==================== Atajos de Teclado ==================== */
  initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement.tagName;
      const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable;

      // '/' → enfocar buscador
      if (e.key === '/' && !isEditable) {
        e.preventDefault();
        const si = document.getElementById('search-input');
        if (si) { si.focus(); si.select(); }
        return;
      }

      // 'Escape' → cerrar menús / buscador
      if (e.key === 'Escape') {
        this.closeSidebar();
        Search.close();
        document.getElementById('search-input')?.blur();
        return;
      }

      // 't' → alternar tema
      if (e.key === 't' && !isEditable) {
        document.getElementById('theme-toggle')?.click();
      }
    });
  },

  /* ==================== Toasts ==================== */
  showToast(message) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span aria-hidden="true">✦</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
