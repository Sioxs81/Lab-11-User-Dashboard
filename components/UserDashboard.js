/**
 * <user-dashboard> — Panel contenedor con Shadow DOM
 * Captura el evento "usercard:greet" del <user-card> hijo
 * y activa/desactiva el atributo `pulsing` en el <warning-badge>.
 *
 * Atributos:
 *   title   — Título del panel  (default: "Panel de usuario")
 *
 * CSS Variables (personalizables desde fuera):
 *   --dashboard-bg      Fondo del panel        (default: #0f0f1a)
 *   --dashboard-gap     Separación interna      (default: 1.5rem)
 *   --dashboard-padding Relleno interno         (default: 2rem)
 *   --dashboard-radius  Radio del panel         (default: 1.5rem)
 *
 * CSS Parts:
 *   ::part(header)   El encabezado del panel
 *   ::part(wrapper)  El contenedor de slots
 *
 * Slots:
 *   name="user-card"  Slot para el <user-card>
 *   name="weather"    Slot para el <weather-time>
 *   name="badge"      Slot para el <warning-badge>
 *
 * Comunicación:
 *   Escucha "usercard:greet" → llama badge.setAttribute("pulsing","")
 *   Segundo clic             → llama badge.removeAttribute("pulsing")
 */

class UserDashboard extends HTMLElement {

  /* ── Estado ───────────────────────────────────────────── */
  #pulsing = false;

  /* ── Reactividad ──────────────────────────────────────── */
  static get observedAttributes() {
    return ["title"];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === "title" && oldVal !== newVal) this.render();
  }

  /* ── Ciclo de vida ────────────────────────────────────── */
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();

    /**
     * Escucha el evento que burbujea desde <user-card>
     * `this` es el <user-dashboard> → accede a sus hijos Light DOM
     */
    this.addEventListener("usercard:greet", (e) => {
      const badge = this.querySelector("warning-badge");
      if (!badge) return;

      this.#pulsing = !this.#pulsing;

      if (this.#pulsing) {
        badge.setAttribute("pulsing", "");
      } else {
        badge.removeAttribute("pulsing");
      }

      /* Feedback visual en el panel */
      this.#showNotification(e.detail?.name ?? "Usuario");
    });
  }

  disconnectedCallback() {
    /* El listener en `this` se limpia automáticamente al remover del DOM */
  }

  /* ── Getters ──────────────────────────────────────────── */
  get panelTitle() {
    return this.getAttribute("title") ?? "Panel de usuario";
  }

  /* ── Notificación temporal ────────────────────────────── */
  #showNotification(name) {
    const toast = this.shadowRoot.getElementById("toast");
    if (!toast) return;
    toast.textContent = `¡${name} saludó! Sesión marcada.`;
    toast.classList.add("visible");
    setTimeout(() => toast.classList.remove("visible"), 2800);
  }

  /* ── Render ───────────────────────────────────────────── */
  render() {
    this.shadowRoot.setHTMLUnsafe(/* html */`
      <style>
        :host {
          --_bg:      var(--dashboard-bg,      #0f0f1a);
          --_gap:     var(--dashboard-gap,     1.5rem);
          --_pad:     var(--dashboard-padding, 2rem);
          --_radius:  var(--dashboard-radius,  1.5rem);
          --_accent:  var(--primary-color,     #6c63ff);

          display:        flex;
          flex-direction: column;
          align-items:    center;
          gap:            var(--_gap);
          padding:        var(--_pad);
          background:     var(--_bg);
          border-radius:  var(--_radius);
          border:         1px solid color-mix(in srgb, var(--_accent), transparent 80%);
          min-width:      300px;
          position:       relative;
        }

        [part="header"] {
          font-size:      0.7rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color:          color-mix(in srgb, white, transparent 55%);
          border-bottom:  1px solid color-mix(in srgb, var(--_accent), transparent 80%);
          width:          100%;
          text-align:     center;
          padding-bottom: 0.5rem;
        }

        [part="wrapper"] {
          display:        flex;
          flex-direction: column;
          align-items:    center;
          gap:            var(--_gap);
          width:          100%;
        }

        /* Estilo a los slotted de nivel 1 */
        ::slotted(user-card),
        ::slotted(weather-time),
        ::slotted(warning-badge) {
          width: 100%;
        }

        /* Toast de notificación */
        #toast {
          position:       absolute;
          bottom:         -3rem;
          left:           50%;
          translate:      -50% 0;
          background:     var(--_accent);
          color:          white;
          padding:        0.4rem 1rem;
          border-radius:  2rem;
          font-size:      0.8rem;
          white-space:    nowrap;
          opacity:        0;
          transition:     opacity 0.3s ease;
          pointer-events: none;
        }

        #toast.visible {
          opacity: 1;
        }
      </style>

      <p part="header">${this.panelTitle}</p>

      <div part="wrapper">
        <slot name="user-card"></slot>
        <slot name="weather"></slot>
        <slot name="badge"></slot>
      </div>

      <div id="toast"></div>
    `);
  }
}

customElements.define("user-dashboard", UserDashboard);
