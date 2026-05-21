/**
 * <user-card> — Tarjeta de usuario con Shadow DOM
 * Dispara el evento personalizado "usercard:greet" al hacer clic en el botón.
 *
 * Atributos:
 *   name    — Nombre del usuario         (default: "Usuario")
 *   role    — Rol / cargo                (default: "Miembro")
 *   avatar  — Clave del avatar en manz.dev (default: valor de name)
 *
 * CSS Variables (personalizables desde fuera):
 *   --card-bg       Fondo de la tarjeta     (default: #16213e)
 *   --card-border   Color del borde/acento  (default: --primary-color)
 *   --card-radius   Radio del borde         (default: 1rem)
 *   --avatar-size   Tamaño del avatar       (default: 64px)
 *
 * CSS Parts:
 *   ::part(avatar)   La imagen del avatar
 *   ::part(name)     El nombre del usuario
 *   ::part(role)     El rol del usuario
 *   ::part(button)   El botón "Saludar"
 *
 * Slots:
 *   name="name"    Reemplaza el nombre renderizado
 *   name="role"    Reemplaza el rol renderizado
 *   name="extra"   Contenido adicional debajo del rol
 *
 * Evento disparado:
 *   "usercard:greet" — bubbles: true, composed: true
 *     detail: { name: string }
 */

class UserCard extends HTMLElement {

  /* ── Reactividad ──────────────────────────────────────── */
  static get observedAttributes() {
    return ["name", "role", "avatar"];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal !== newVal) this.render();
  }

  /* ── Ciclo de vida ────────────────────────────────────── */
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  /* ── Getters ──────────────────────────────────────────── */
  get userName()   { return this.getAttribute("name")   ?? "Usuario"; }
  get userRole()   { return this.getAttribute("role")   ?? "Miembro"; }
  get userAvatar() { return this.getAttribute("avatar") ?? this.userName; }

  /* ── Método privado: dispara el evento ────────────────── */
  #greet() {
    const event = new CustomEvent("usercard:greet", {
      bubbles:  true,    // sube por el DOM
      composed: true,    // atraviesa el Shadow DOM
      detail: { name: this.userName }
    });
    this.dispatchEvent(event);
  }

  /* ── Render ───────────────────────────────────────────── */
  render() {
    const avatarSrc     = `https://manz.dev/avatars/${this.userAvatar.toLowerCase()}.png`;
    const avatarFallback = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(this.userName)}`;

    this.shadowRoot.setHTMLUnsafe(/* html */`
      <style>
        :host {
          --_bg:     var(--card-bg,     #16213e);
          --_accent: var(--card-border, var(--primary-color, #6c63ff));
          --_radius: var(--card-radius, 1rem);
          --_size:   var(--avatar-size, 64px);

          display:         inline-flex;
          align-items:     center;
          gap:             1.2rem;
          padding:         1rem 1.5rem;
          background:      var(--_bg);
          border-radius:   var(--_radius);
          border:          1px solid color-mix(in srgb, var(--_accent), transparent 65%);
          box-shadow:      0 4px 24px color-mix(in srgb, var(--_accent), transparent 85%);
        }

        [part="avatar"] {
          width:         var(--_size);
          height:        var(--_size);
          border-radius: 50%;
          border:        2.5px solid var(--_accent);
          object-fit:    cover;
          flex-shrink:   0;
          transition:    box-shadow 0.3s ease;
        }

        [part="avatar"]:hover {
          box-shadow: 0 0 0 4px color-mix(in srgb, var(--_accent), transparent 70%);
        }

        .info {
          display:        flex;
          flex-direction: column;
          gap:            0.2rem;
        }

        [part="name"] {
          font-size:   1.05rem;
          font-weight: 700;
          color:       white;
          margin:      0;
          line-height: 1.2;
        }

        [part="role"] {
          font-size: 0.8rem;
          color:     color-mix(in srgb, white, transparent 45%);
          margin:    0;
        }

        [part="button"] {
          margin-top:    0.6rem;
          padding:       0.35rem 0.9rem;
          background:    var(--_accent);
          color:         white;
          border:        none;
          border-radius: 0.5rem;
          cursor:        pointer;
          font-size:     0.8rem;
          font-weight:   600;
          letter-spacing: 0.04em;
          transition:    opacity 0.2s, transform 0.1s;
        }

        [part="button"]:hover  { opacity: 0.85; }
        [part="button"]:active { transform: scale(0.96); }

        /* Estilo para elementos sloteados */
        ::slotted([slot="name"]) {
          font-weight: 700;
          color: white;
        }

        ::slotted([slot="role"]) {
          font-size: 0.8rem;
          color: color-mix(in srgb, white, transparent 40%);
        }

        ::slotted([slot="extra"]) {
          font-size:  0.75rem;
          color:      color-mix(in srgb, var(--_accent), transparent 20%);
          margin-top: 0.3rem;
        }
      </style>

      <img
        part="avatar"
        src="${avatarSrc}"
        alt="Avatar de ${this.userName}"
        onerror="this.onerror=null; this.src='${avatarFallback}'"
      >

      <div class="info">
        <h2 part="name">
          <slot name="name">${this.userName}</slot>
        </h2>
        <p part="role">
          <slot name="role">${this.userRole}</slot>
        </p>
        <slot name="extra"></slot>
        <button part="button" id="greet-btn">Saludar</button>
      </div>
    `);

    /* Listeners — van al shadow DOM, se limpian con cada re-render */
    this.shadowRoot
      .getElementById("greet-btn")
      .addEventListener("click", () => this.#greet());
  }
}

customElements.define("user-card", UserCard);
