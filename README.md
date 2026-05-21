# Lab 11 — User Dashboard · Web Components

> **Curso:** Diseño Web / Multimedia  
> **Tecnologías:** HTML · CSS · JavaScript · Web Components · Shadow DOM

## 🌐 Demo en vivo

[Ver en GitHub Pages](https://Sioxs81.github.io/lab11-user-dashboard/)

---

## 📁 Estructura del proyecto

```
lab11-user-dashboard/
├── index.html                    ← Página principal
├── main.js                       ← Importa todos los componentes
├── components/
│   ├── WarningBadge.js           ← <warning-badge>
│   ├── WeatherTime.js            ← <weather-time>
│   ├── UserCard.js               ← <user-card>
│   └── UserDashboard.js          ← <user-dashboard>
├── .github/
│   └── workflows/
│       └── deploy.yml            ← GitHub Actions (Pages)
└── README.md
```

---

## ⚙️ Conceptos aplicados

| Característica        | Implementada en                         |
|-----------------------|-----------------------------------------|
| Shadow DOM            | Todos los componentes                   |
| CSS Variables         | Todos los componentes                   |
| Slots nombrados       | `user-card`, `weather-time`, `user-dashboard` |
| Slot por defecto      | `warning-badge`                         |
| `::slotted()`         | Todos los componentes                   |
| CSS Parts (`::part`)  | Todos los componentes                   |
| Atributos reactivos   | `warning-badge[pulsing]`, `weather-time[city]`, `user-card[name/role]` |
| Eventos personalizados| `user-card` → `user-dashboard`          |

---

## 🧩 Componentes y cómo personalizarlos

---

### `<warning-badge>`

Muestra un mensaje de advertencia con estilo de "peligro". El atributo `pulsing` es **reactivo** y lo activa el `<user-dashboard>` cuando recibe el evento del botón.

#### Uso básico
```html
<warning-badge>Sesión por expirar</warning-badge>
<warning-badge pulsing>¡Atención!</warning-badge>
```

#### Atributos
| Atributo  | Tipo      | Descripción                         |
|-----------|-----------|-------------------------------------|
| `pulsing` | booleano  | Activa animación de destello/glow   |

#### Variables CSS
```css
warning-badge {
  --badge-color:  #FFE000;  /* Color principal del badge         */
  --badge-bg:     #111111;  /* Color de fondo                    */
  --badge-stripe: 22px;     /* Tamaño de las rayas diagonales    */
}
```

#### CSS Parts
```css
warning-badge::part(container) { /* Contenedor principal */ }
warning-badge::part(icon)      { font-size: 2rem; }
warning-badge::part(text)      { font-family: 'Orbitron', monospace; }
```

#### Slot por defecto
```html
<warning-badge>
  <span>Mensaje personalizado con un <strong>span</strong></span>
</warning-badge>
```

---

### `<weather-time>`

Obtiene el clima de Liberia, Guanacaste desde la API `goweather.xyz`.

#### Uso básico
```html
<weather-time city="Liberia"></weather-time>
```

#### Atributos
| Atributo | Tipo   | Default     | Descripción           |
|----------|--------|-------------|------------------------|
| `city`   | string | `"Liberia"` | Ciudad a mostrar       |

#### Variables CSS
```css
weather-time {
  --weather-bg:     #16213e;  /* Fondo del componente     */
  --weather-accent: #6c63ff;  /* Color de temperatura     */
  --weather-radius: 0.75rem;  /* Radio del borde          */
}
```

#### CSS Parts
```css
weather-time::part(wrapper)     { /* Contenedor principal */ }
weather-time::part(city)        { font-weight: 900; }
weather-time::part(temp)        { font-family: 'Orbitron', monospace; }
weather-time::part(description) { font-style: italic; }
```

#### Slots nombrados
```html
<weather-time city="San José">
  <span slot="icon">⛅</span>         <!-- Reemplaza el ícono -->
  <strong slot="city">SJO</strong>    <!-- Reemplaza el nombre de ciudad -->
</weather-time>
```

---

### `<user-card>`

Tarjeta de usuario con avatar, nombre, rol y botón de saludo.  
Al hacer clic en **Saludar** dispara el evento `usercard:greet` con `bubbles: true, composed: true`.

#### Uso básico
```html
<user-card name="Alonso" role="Profesor" avatar="Alons"></user-card>
```

#### Atributos
| Atributo | Tipo   | Default       | Descripción                             |
|----------|--------|---------------|-----------------------------------------|
| `name`   | string | `"Usuario"`   | Nombre del usuario                      |
| `role`   | string | `"Miembro"`   | Rol o cargo                             |
| `avatar` | string | valor de name | Clave en `manz.dev/avatars/<avatar>.png`|

#### Variables CSS
```css
user-card {
  --card-bg:     #16213e;  /* Fondo de la tarjeta          */
  --card-border: #6c63ff;  /* Color del borde y acento     */
  --card-radius: 1rem;     /* Radio del borde              */
  --avatar-size: 64px;     /* Tamaño del avatar            */
}
```

#### CSS Parts
```css
user-card::part(avatar) { border: 4px solid hotpink; }
user-card::part(name)   { font-family: 'Orbitron', monospace; }
user-card::part(role)   { color: gold; }
user-card::part(button) { background: linear-gradient(135deg, #6c63ff, #ff6584); }
```

#### Slots nombrados
```html
<user-card name="Ana" role="Estudiante">
  <span slot="name">✨ Ana López</span>     <!-- Sobreescribe el nombre -->
  <em   slot="role">Estudiante Avanzada</em> <!-- Sobreescribe el rol   -->
  <small slot="extra">TEC · 2025</small>     <!-- Contenido adicional   -->
</user-card>
```

#### Evento emitido
```js
// Escuchar el evento desde JS
document.addEventListener("usercard:greet", (e) => {
  console.log("¡Saludó!", e.detail.name);
});
```

---

### `<user-dashboard>`

Contenedor que organiza los tres componentes. Escucha el evento `usercard:greet` de `<user-card>` y activa/desactiva el atributo `pulsing` en el `<warning-badge>`.

#### Uso básico
```html
<user-dashboard title="Mi panel">
  <user-card    slot="user-card" name="Alonso" role="Profesor"></user-card>
  <weather-time slot="weather"   city="Liberia"></weather-time>
  <warning-badge slot="badge">Sesión por expirar</warning-badge>
</user-dashboard>
```

#### Atributos
| Atributo | Tipo   | Default              | Descripción          |
|----------|--------|----------------------|----------------------|
| `title`  | string | `"Panel de usuario"` | Título del panel     |

#### Variables CSS
```css
user-dashboard {
  --dashboard-bg:      #0d0d1a;  /* Color de fondo          */
  --dashboard-gap:     1.5rem;   /* Separación entre slots  */
  --dashboard-padding: 2rem;     /* Relleno interno         */
  --dashboard-radius:  1.5rem;   /* Radio del panel         */
}
```

#### CSS Parts
```css
user-dashboard::part(header)  { color: gold; letter-spacing: 0.3em; }
user-dashboard::part(wrapper) { gap: 2rem; }
```

#### Slots nombrados
| Slot            | Componente esperado   |
|-----------------|-----------------------|
| `slot="user-card"` | `<user-card>`      |
| `slot="weather"`   | `<weather-time>`   |
| `slot="badge"`     | `<warning-badge>`  |

---

## 🔗 Flujo de comunicación entre componentes

```
[Clic en Saludar]
      │
      ▼
  <user-card>
  dispatchEvent("usercard:greet", { bubbles:true, composed:true })
      │
      │  (burbujea por el DOM)
      ▼
  <user-dashboard>
  addEventListener("usercard:greet")
      │
      │  this.querySelector("warning-badge")
      ▼
  <warning-badge>
  setAttribute("pulsing", "")  ← atributo reactivo
      │
      ▼
  attributeChangedCallback → render() → animación pulsing
```

---

## 🚀 Cómo subir a GitHub y publicar en GitHub Pages

### 1. Crear repo local e inicializarlo

```bash
cd lab11-user-dashboard
git init
git add .
git commit -m "feat: Lab 11 - User Dashboard Web Components"
```

### 2. Conectar con el repo remoto

```bash
# Crear el repo en GitHub primero (sin README, sin .gitignore)
git remote add origin https://github.com/Sioxs81/lab11-user-dashboard.git
git branch -M main
git push -u origin main
```

### 3. Activar GitHub Pages con GitHub Actions

1. Ve a tu repo en GitHub
2. `Settings` → `Pages` (menú izquierdo)
3. En **Source**, selecciona **GitHub Actions**
4. Listo — el workflow `.github/workflows/deploy.yml` ya está incluido

Cada `push` a `main` desplegará automáticamente la app.

### 4. Ver tu sitio

```
https://Sioxs81.github.io/lab11-user-dashboard/
```

---

## 🧪 Prueba rápida en local

Necesitás un servidor HTTP (los módulos ES no funcionan con `file://`):

```bash
# Con Node.js
npx serve .

# Con Python
python3 -m http.server 3000

# Con VS Code → extensión Live Server
```

Luego abre `http://localhost:3000`

---

## 📚 Referencias

- [Slides del curso](https://multimediossg.github.io/slides/webcomponents)
- [MDN Web Components](https://developer.mozilla.org/es/docs/Web/API/Web_components)
- [CSS Parts - MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/::part)
- [Shadow DOM - MDN](https://developer.mozilla.org/es/docs/Web/API/ShadowRoot)
- [Avatars - manz.dev](https://manz.dev/avatars/)
- [goweather API](https://goweather.xyz/)
