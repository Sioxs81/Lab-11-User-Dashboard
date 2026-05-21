/**
 * <warning-badge> — Componente de advertencia con soporte pulsing reactivo
 *
 * Atributos:
 *   pulsing  — (booleano) activa la animación de destello
 *
 * CSS Variables (personalizables desde fuera):
 *   --badge-color     Color principal del badge  (default: #FFE000)
 *   --badge-bg        Color de fondo             (default: #111)
 *   --badge-stripe    Tamaño de las rayas        (default: 22px)
 *
 * CSS Parts:
 *   ::part(icon)      El ícono de advertencia
 *   ::part(text)      El texto del slot
 *   ::part(container) El contenedor principal
 *
 * Slots:
 *   (default)         Contenido del mensaje de advertencia
 */

class WarningBadge extends HTMLElement {

  /* ── Reactividad ──────────────────────────────────────── */
  static get observedAttributes() {
    return ["pulsing"];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === "pulsing" && oldVal !== newVal) {
      this.render();
    }
  }

  /* ── Ciclo de vida ────────────────────────────────────── */
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  /* ── Getter de estado ─────────────────────────────────── */
  get isPulsing() {
    return this.hasAttribute("pulsing");
  }

  /* ── Render ───────────────────────────────────────────── */
  render() {
    this.shadowRoot.setHTMLUnsafe(/* html */`
      <style>
        :host {
          /* Variables con fallback a defaults */
          --_color:  var(--badge-color,  #FFE000);
          --_bg:     var(--badge-bg,     #111111);
          --_stripe: var(--badge-stripe, 22px);
          --_glow:   color-mix(in srgb, var(--_color), transparent 65%);

          display:        inline-flex;
          align-items:    center;
          font-family:    'Orbitron', 'Segoe UI', monospace;
          font-weight:    900;
          color:          var(--_color);
          position:       relative;
          padding:        0.6rem 1.4rem;
          border:         2px solid var(--_color);
          border-radius:  4px;
          background:
            repeating-linear-gradient(
              -45deg,
              transparent,
              transparent calc(var(--_stripe) - 2px),
              color-mix(in srgb, var(--_color), transparent 82%) calc(var(--_stripe) - 2px),
              color-mix(in srgb, var(--_color), transparent 82%) var(--_stripe)
            ),
            var(--_bg);
        }

        /* Estado pulsing reactivo */
        :host([pulsing]) {
          animation: pulse-glow 1.4s ease-in-out infinite;
        }

        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 6px  var(--_glow),
                        0 0 12px var(--_glow);
          }
          50% {
            box-shadow: 0 0 18px var(--_glow),
                        0 0 36px var(--_glow),
                        inset 0 0 8px var(--_glow);
          }
        }

        [part="container"] {
          display:     flex;
          align-items: center;
          gap:         0.5rem;
          position:    relative;
          z-index:     1;
        }

        [part="icon"] {
          font-size:   1.2em;
          line-height: 1;
        }

        [part="text"] {
          font-size:      0.85rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        /* Estilo al contenido del slot (nivel 1) */
        ::slotted(span) {
          font-weight: bold;
          text-decoration: underline dotted;
        }
      </style>

      <div part="container">
        <span part="icon">⚠️</span>
        <span part="text">
          <slot>Advertencia</slot>
        </span>
      </div>
    `);
  }
}

customElements.define("warning-badge", WarningBadge);
