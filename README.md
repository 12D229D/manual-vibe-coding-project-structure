# Manual: Project Structure en Vibe Coding

Manual interactivo de referencia sobre cómo organizar, estructurar y aislar proyectos en el paradigma de **Vibe Coding** (desarrollo asistido por IA y agentes interactivos).

## 🚀 Características del Proyecto
- **SPA Moderna en Vanilla Web**: Creado con HTML5 semántico, Vanilla CSS con variables HSL, diseño Glassmorphism, temas claro/oscuro persistentes y JavaScript ES Modules sin build step.
- **Archivos de Gobernanza & Contexto**: Guía detallada de `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `.windsurfrules`, `.clinerules` y copilot instructions.
- **Árboles de Directorio Interactivos**: Estructuras optimizadas para Single Page Applications, Next.js Fullstack, Microservicios API (Fastify/Node), Servidores Python FastMCP y Monorrepos.
- **Checklist Interactiva de Arquitectura**: Diagnóstico de preparación de repositorio con cálculo de porcentaje en vivo y guardado en `localStorage`.
- **Plantillas y Boilerplates Copiables**: Snippets con botón de copiado en 1 clic para acelerar la inicialización de nuevos proyectos.
- **Buscador en Vivo y Atajos de Teclado**: Búsqueda instantánea con debouncing y atajo `/`, cambio de tema con tecla `T`.

## 📂 Estructura de Archivos
```text
manual-vibe-coding-project-structure/
├── index.html          # SPA interactiva principal con semántica y único H1
├── css/
│   ├── style.css       # Sistema de diseño HSL, temas dark/light, glassmorphism
│   └── print.css       # Estilos para impresión y exportación a PDF
├── js/
│   ├── app.js          # Orquestador SPA, routing hash, tema, checklist y toasts
│   ├── search.js       # Motor de búsqueda client-side en tiempo real
│   └── toc.js          # Generador de tabla de contenidos y anclas dinámicas
├── assets/             # Recursos estáticos adicionales
├── README.md           # Este archivo de documentación
└── plan.md             # Bitácora, arquitectura y paradigma de programación
```

## 💻 Cómo Usarlo
1. Abre `index.html` en tu navegador preferido o sírvelo con cualquier servidor estático (ej. `npx serve`, Live Server o GitHub Pages).
2. Navega por los módulos usando la barra lateral o mediante el buscador presionando `/`.
3. Utiliza la **Checklist Interactiva** para auditar tus propios proyectos de software y verificar su compatibilidad con agentes de IA.

---
*Desarrollado como parte del repositorio Codex · 2026*
