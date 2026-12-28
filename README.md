# Teleprompter

https://teleprompter.cps.cat · HTML, CSS i JavaScript, sense build ni dependències. Es publica amb GitHub Pages des de `main`.

- **Escriure:** tota la pantalla és el guió, amb les paraules i quant dura en veu alta.
- **Llegir:** compte enrere de 3 segons i el text puja a velocitat constant. La velocitat és l'alçada del text dividida pel temps que toca (paraules / paraules per minut), de manera que el guió acaba quan diu el rellotge.
- **Ajustos:** velocitat, lletra, marges, alineació, color, mirall i pantalla completa.
- El guió i els ajustos es desen a `localStorage` (`teleprompter.guio` i `teleprompter.ajustos`) i no surten del navegador.

## Tecles i comandaments

| Tecla | Què fa |
|---|---|
| Espai, Av Pàg, → | Atura i continua |
| Re Pàg, ← | Torna una frase enrere |
| ↑ ↓ | Més ràpid i més lent |
| + − | Mida de la lletra |
| R | Del principi |
| Esc | Torna al guió |

## En proves

`?veu=1` ensenya el mode «Segueix la meva veu» als Ajustos, si el navegador té reconeixement de veu. No surt per defecte fins que s'hagi provat amb telèfons de debò.

En canviar `styles.css` o `script.js`, puja el número de `?v=` a `index.html`.
