/**
 * <weather-time> — Componente del clima con Shadow DOM
 *
 * Atributos:
 *   city   — Ciudad a mostrar (default: "Liberia")
 *
 * CSS Variables (personalizables desde fuera):
 *   --weather-bg        Fondo del componente   (default: #16213e)
 *   --weather-accent    Color de acento        (default: --primary-color o #6c63ff)
 *   --weather-radius    Radio del borde        (default: 0.75rem)
 *
 * CSS Parts:
 *   ::part(wrapper)      Contenedor principal
 *   ::part(city)         Nombre de la ciudad
 *   ::part(temp)         Temperatura
 *   ::part(description)  Descripción del clima
 *
 * Slots:
 *   name="icon"          Ícono personalizado del clima
 *   name="city"          Reemplaza el nombre de la ciudad
 */

const WEATHER_URL = "https://goweather.xyz/v2/weather/liberia+guanacaste";

// Datos de respaldo si el API falla
const FALLBACK = {
  temperature: "+31 °C",
  description: "Sunny",
  wind: "8 km/h"
};

class WeatherTime extends HTMLElement {

  /* ── Estado privado ───────────────────────────────────── */
  #data    = null;
  #loading = true;

  /* ── Reactividad ──────────────────────────────────────── */
  static get observedAttributes() {
    return ["city"];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === "city" && oldVal !== newVal && !this.#loading) {
      this.render();
    }
  }

  /* ── Ciclo de vida ────────────────────────────────────── */
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  async connectedCallback() {
    this.render();            // skeleton de carga
    await this.#fetchWeather();
    this.render();            // datos reales
  }

  /* ── Métodos privados ─────────────────────────────────── */
  async #fetchWeather() {
    try {
      const res = await fetch(WEATHER_URL);
      if (!res.ok) throw new Error("API no disponible");
      this.#data = await res.json();
    } catch (_err) {
      this.#data = FALLBACK;
    } finally {
      this.#loading = false;
    }
  }

  /* ── Getters ──────────────────────────────────────────── */
  get temperature()  { return this.#data?.temperature  ?? ""; }
  get description()  { return this.#data?.description  ?? ""; }
  get wind()         { return this.#data?.wind         ?? ""; }
  get cityName()     { return this.getAttribute("city") ?? "Liberia"; }

  /* ── Render ───────────────────────────────────────────── */
  render() {
    if (this.#loading) {
      this.#renderLoading();
    } else {
      this.#renderData();
    }
  }

  #renderLoading() {
    this.shadowRoot.setHTMLUnsafe(/* html */`
      <style>
        :host { display: flex; gap: 0.5rem; align-items: center; padding: 1rem; }
        .dot {
          --size: 10px;
          width: var(--size);
          height: var(--size);
          background: var(--primary-color, #6c63ff);
          border-radius: 50%;
          animation: bounce 0.7s infinite alternate ease-in-out;
        }
        .dot:nth-child(2) { animation-delay: 0.2s; }
        .dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes bounce {
          from { translate: 0 -8px; }
          to   { translate: 0 0; }
        }
      </style>
      <div class="dot"></div>
      <div class="dot"></div>
      <div class="dot"></div>
    `);
  }

  #renderData() {
    this.shadowRoot.setHTMLUnsafe(/* html */`
      <style>
        :host {
          --_bg:     var(--weather-bg,     #16213e);
          --_accent: var(--weather-accent, var(--primary-color, #6c63ff));
          --_radius: var(--weather-radius, 0.75rem);

          display:         flex;
          align-items:     center;
          gap:             1rem;
          padding:         0.75rem 1.5rem;
          background:      var(--_bg);
          border-radius:   var(--_radius);
          border:          1px solid color-mix(in srgb, var(--_accent), transparent 60%);
        }

        [part="wrapper"] {
          display:     flex;
          align-items: center;
          gap:         1rem;
          width:       100%;
        }

        .icon-slot {
          font-size: 1.6rem;
          line-height: 1;
        }

        [part="city"] {
          font-weight: 700;
          color: white;
          font-size:   1rem;
        }

        .divider {
          width:      1px;
          height:     2rem;
          background: color-mix(in srgb, white, transparent 75%);
          flex-shrink: 0;
        }

        .climate {
          display:        flex;
          flex-direction: column;
          gap:            0.1rem;
        }

        [part="temp"] {
          font-size:   1.4rem;
          font-weight: 900;
          color:       var(--_accent);
          line-height: 1;
        }

        [part="description"] {
          font-size: 0.78rem;
          color:     color-mix(in srgb, white, transparent 40%);
        }

        ::slotted([slot="icon"]) {
          font-size: 1.6rem;
        }

        ::slotted([slot="city"]) {
          font-weight: 700;
          color: white;
        }
      </style>

      <div part="wrapper">
        <span class="icon-slot">
          <slot name="icon">🌤️</slot>
        </span>

        <span part="city">
          <slot name="city">${this.cityName}</slot>
        </span>

        <div class="divider"></div>

        <div class="climate">
          <span part="temp">${this.temperature}</span>
          <span part="description">${this.description}</span>
        </div>
      </div>
    `);
  }
}

customElements.define("weather-time", WeatherTime);
