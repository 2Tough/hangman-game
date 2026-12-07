## Parte 2: Overhaul de `hangman-game` → `galgje-nl` (Dutch Vocabulary Trainer)

### Qué se corrigió y mejoró respecto a tu versión original
* **Bugs corregidos:** Se eliminó el `window.location.reload()` al reiniciar, las variables globales sin declarar (`usedLetters`, `mistakes`), la referencia rota a `words.js`, el filtro que descartaba palabras de 5, 7 y 8 letras, y el enlace HTTP de la fuente (`[http://fonts.cdnfonts.com](http://fonts.cdnfonts.com)`) que bloqueaba los estilos en GitHub Pages[cite: 31, 33].
* **Estética Pixel-Art mejorada:** Conserva el muñeco dibujado en `<canvas>` y la paleta morado/terracota original, pero usando Google Fonts por HTTPS (`Press Start 2P` + `Inter` para lectura cómoda) y un teclado interactivo en pantalla + soporte de teclado físico[cite: 31, 33, 34].
* **Mecánicas reales para aprender neerlandés:**
  1. **Niveles MCER (`A1`, `A2`, `B1`)** y categorías cotidianas cargadas desde `data/words.json`.
  2. **Ronda bonus de artículo (*de* vs. *het*):** Al adivinar un sustantivo, aparece un reto rápido para acertar su artículo y sumar puntos extra.
  3. **Pronunciación nativa (`nl-NL`):** Botón de audio (y reproducción automática opcional) usando la `Web Speech API` nativa del navegador, sin API keys.
  4. **Sistema de pistas y progreso:** Botón de pista (muestra traducción y categoría a cambio de 1 intento) + estadísticas de racha y palabras dominadas guardadas en `localStorage`.

### Estructura de carpetas
Renombra tu repositorio en GitHub a **`galgje-nl`** y organiza los archivos así:

```text
galgje-nl/
├── index.html
├── style.css
├── app.js
├── README.md
└── data/
    └── words.json
