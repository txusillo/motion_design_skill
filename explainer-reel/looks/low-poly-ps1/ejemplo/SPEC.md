# SPEC — Animación del reel "El que llegó a Buin"

> **Para quien implemente:** no viste la conversación que produjo esto. Todo lo
> que necesitas decidir está acá. Lo que no está acá, decídelo tú con criterio y
> anótalo.

**Objetivo:** convertir las 8 escenas estáticas que ya existen en `index.html`
en un reel vertical animado de 69,1 s, sincronizado a la voz ya grabada, y
renderizarlo a MP4 con audio.

**Arquitectura:** `index.html` es un solo archivo autocontenido con el motor
PS1 (three.js), los personajes, la calle, la mesa de guerra, el mapa y la ficha.
Hoy expone `setScene(n)` que arma una escena fija. El trabajo es reemplazar ese
conmutador por una **línea de tiempo** dirigida por `drawFrame(t)`, que es el
contrato que el renderer ya espera.

**Stack:** three.js 0.170 por importmap, Playwright + FFmpeg para renderizar.

---

## Contrato de la página (NO romper)

El script de render depende de esto. Si se rompe, no renderiza nada:

- `<canvas id="c" width="1080" height="1920">` con el frame final
- `window.ready` — promesa que resuelve cuando todo está cargado
- `window.drawFrame(t)` — dibuja el frame en el segundo `t`, **solo a partir de `t`**
- `window.END` — duración en segundos

`drawFrame(t)` debe ser **determinista**: el mismo `t` da siempre el mismo frame.
Nada de `performance.now()`, `Math.random()` sin semilla, ni estado acumulado
entre llamadas. El renderer salta de frame en frame y a veces repite uno.

## Restricciones globales

- `window.END = 69.2`
- Resolución interna 270×480, escalada ×4 sin suavizado. **No tocar** `shoot()`
  ni los uniforms de `look` salvo donde este spec lo pide.
- Composición centrada en vertical, lejos de los bordes: la interfaz de
  Instagram come la franja inferior. Nada importante bajo y = 1680 px.
- Los banners y el brazalete llevan un **rombo**, no el símbolo histórico.
  No reintroducirlo bajo ninguna circunstancia.
- Los cortes salen de `assets/voz.words.json`. **Nunca estimar tiempos.**

## Insumos que ya existen

| Archivo | Qué es |
|---|---|
| `index.html` | motor, personajes y escenas, todo adentro |
| `assets/voz.mp3` | narración, toma única, 69,1 s |
| `assets/voz.words.json` | `[{word, start, end}]`, 178 palabras |
| `voz.txt` | el guion tal como se locutó |
| `storyboard/escena_01..08.png` | cómo se ve cada escena hoy |
| `scripts/render.py` | renderer headless |
| `GUION.md`, `STORYBOARD.md` | intención y tiempos por línea |

## Línea de tiempo

Tiempos reales de la voz. La columna "escena" es el número que hoy recibe
`setScene(n)`.

| # | desde | hasta | escena | contenido |
|---|---|---|---|---|
| 1 | 0,0 | 5,9 | 1 | las dos figuras, misma cara |
| 2 | 5,9 | 11,1 | 2 | la formación |
| 3 | 11,1 | 25,7 | 3 | la ficha (14,6 s, el plano más largo) |
| 4 | 25,7 | 28,3 | 4 | mapa: Francia |
| 5 | 28,3 | 30,8 | 7 | **combate** |
| 6 | 30,8 | 33,3 | 5 | mapa: frente del este |
| 7 | 33,3 | 36,7 | 8 | **combate con fogonazo** |
| 8 | 36,7 | 40,2 | 6 | mapa: Italia |
| 9 | 40,2 | 44,6 | 1* | la fuga (ver Tarea 6) |
| 10 | 44,6 | 51,7 | 3 | la ficha otra vez, con timbre |
| 11 | 51,7 | 55,9 | 3 | los papeles falsos |
| 12 | 55,9 | 60,2 | 6 | mapa: a Chile |
| 13 | 60,2 | 69,2 | 1* | el cierre |

---

## Tareas

Cada tarea termina con un render verificable. **Verificar = renderizar el still
y mirarlo**, no suponer. El comando es siempre:

```bash
uv run --with playwright python scripts/render.py index.html --out out --stills <t>
```

y produce `out/still-<t>.jpg`. Ábrelo y comprueba la condición. Commit al final
de cada tarea.

---

### Tarea 1 — Arreglar los dos planos que están mal

Son los únicos planos que el storyboard da por no resueltos. Arreglarlos antes
de animar, porque animar un plano malo multiplica el error.

**Archivos:** `index.html`, rama `n === 7 || n === 8` de `setScene` y
`makeWarRoom()`.

- [ ] **1.1** Los planos de combate (7 y 8): el fusil lee como tablón cruzado y
  la cámara mira suelo vacío sin edificios detrás. Reencuadrar para que entren
  las fachadas de la calle al fondo, y ajustar la pose para que las dos manos
  queden sobre el arma. El fusil está anclado a `bod` con rotación fija
  (`gun.position/rotation` en `makeOfficial`); ajústalo ahí, **no** lo vuelvas a
  parentar a la mano — ya se probó y rota con el brazo apuntando al cielo.
- [ ] **1.2** En la escena 8 el fogonazo (`official.flash`) no se ve. Que se vea
  en la punta del cañón.
- [ ] **1.3** El fondo de los planos de mapa (4, 5, 6) apila pared, cuadro, mesa
  y mapa sin jerarquía. Simplificar: el mapa manda, el resto se lee como entorno.
- [ ] **Verificar:** `--stills 29,34,31` → en 29 y 34 se ve un fusil sostenido
  con dos manos y edificios al fondo; en 34 hay fogonazo; en 31 el mapa domina
  el cuadro y el fondo no compite.
- [ ] **Commit**

---

### Tarea 2 — La línea de tiempo

**Archivos:** `index.html`, bloque final.

**Produce:** `SHOTS` y `shotAt(t)`, que las tareas siguientes consumen.

- [ ] **2.1** Declarar `const SHOTS = [{t0, t1, scene}, ...]` con las 13 filas de
  la tabla de arriba, valores exactos.
- [ ] **2.2** Escribir `shotAt(t)` → `{shot, u}` donde `u` es el progreso
  0→1 dentro del plano. Es la base de todo movimiento.
- [ ] **2.3** Reescribir `drawFrame(t)` para que llame `setScene(shotAt(t).shot.scene)`
  en vez de `window.SCENE`. Dejar `window.SCENE` como override opcional para
  seguir sacando stills del storyboard.
- [ ] **2.4** `window.END = 69.2`.
- [ ] **Verificar:** `--stills 0,6,12,26,29,45,61` → cada uno muestra la escena
  que la tabla indica para ese segundo.
- [ ] **Commit**

---

### Tarea 3 — Movimiento de cámara

**Consume:** `shotAt(t)` de la Tarea 2.

Hoy cada escena fija la cámara con `cam.position.set(...)`. Hay que interpolar
sobre `u`.

- [ ] **3.1** Añadir `const ease = (x) => x * x * (3 - 2 * x)` y
  `camMove(from, to, u)` que interpola posición y punto de mira.
- [ ] **3.2** Dar a cada plano un par inicio/fin. Reglas de la skill: **el zoom
  entra a la parte que nombra la voz y vuelve a la vista completa.** En concreto:
  - plano 1: retroceso lento, abre en el oficial y termina con los dos en cuadro
  - plano 3 (la ficha, 14,6 s): vista completa → **zoom al número en 17,2**, que
    es cuando la voz lo dice → vuelve a vista completa
  - plano 10: vista completa → zoom al timbre cuando cae "se lo negaron" en 48,6
  - planos de mapa: deriva lenta, sin zoom brusco
- [ ] **3.3** Los movimientos nunca deben dejar el sujeto bajo y = 1680 px.
- [ ] **Verificar:** `--stills 11.5,17.4,25,48.8` → en 17,4 el número llena el
  cuadro; en 25 volvió a verse la ficha completa; en 48,8 el timbre es el sujeto.
- [ ] **Commit**

---

### Tarea 4 — Poses y vida en los personajes

Un cuerpo totalmente quieto lee como imagen congelada, no como animación.

- [ ] **4.1** Respiración: en todos los planos con personaje, sumar a la pose
  `sq: 1 + .010 * Math.sin(t * 2.1)` y una deriva mínima de cabeza con `hz`.
- [ ] **4.2** Plano 1: el presidente entra. Que no esté en cuadro en t=0 y
  aparezca cuando la voz dice "su hijo" (4,1 s). Entrada con sobretiro corto,
  no desvanecido.
- [ ] **4.3** Planos de combate: retroceso del arma en el fogonazo — un golpe
  corto hacia atrás y recuperación, no más de 0,15 s.
- [ ] **4.4** Plano 13 (cierre): vuelve el encuadre del plano 1, mismo eje. Es
  la rima visual del reel: cierra donde abrió.
- [ ] **Verificar:** `--stills 0,4.0,4.6,34,66` → en 0 solo el oficial; en 4,6 ya
  entró el presidente; en 66 el encuadre repite el del plano 1.
- [ ] **Commit**

---

### Tarea 5 — Subtítulos palabra por palabra

**Archivos:** `index.html`; lee `assets/voz.words.json`.

- [ ] **5.1** Cargar el JSON en `window.ready` (fetch relativo). No hardcodear
  los tiempos.
- [ ] **5.2** Dibujar **una palabra a la vez** sobre el canvas 2D, después de
  `shoot()`. Centrada, en y ≈ 1430. Borde oscuro grueso (`lineWidth` 26) y
  relleno blanco, como en el ejemplo de la skill.
- [ ] **5.3** La palabra aparece con un empuje corto hacia arriba y se mantiene
  hasta 0,3 s después de su `end`.
- [ ] **5.4** Tres palabras van en amarillo `#ffd23f` porque cargan el guion:
  `OBLIGACIÓN` (21,6–25,7), `NAZI` (48,6–51,7) y `longanizas` (60,2–62,6).
- [ ] **Verificar:** `--stills 2,18,23,50,61` → en cada uno hay exactamente una
  palabra y coincide con lo que la voz dice en ese segundo. En 23 y 50 es amarilla.
- [ ] **Commit**

---

### Tarea 6 — Los dos planos que faltan

La tabla marca 1* en los planos 9 y 13: hoy no existen como escena propia.

- [ ] **6.1** Plano 9 (40,2–44,6, la fuga): el oficial de espaldas alejándose por
  la calle, de noche. Reusar la calle con la paleta oscura que ya usan los planos
  de combate (`uSunC/uAmbT/uAmbB` en la rama 7/8). Sale de cuadro al final.
- [ ] **6.2** Plano 13 (60,2–69,2, el cierre): mismo eje del plano 1. El oficial
  **sin gorra ni guerrera** —delantal claro, es el de las cecinas— y el
  presidente con la banda. Sobre "banda presidencial" (64,4) el encuadre se cierra
  sobre la banda.
- [ ] **6.3** Registrar ambos como escenas 9 y 10 en `setScene` y apuntar la
  tabla de `SHOTS` a ellas.
- [ ] **Verificar:** `--stills 42,61,67` → en 42 se aleja de espaldas; en 61 está
  el delantal; en 67 la banda es el sujeto.
- [ ] **Commit**

---

### Tarea 7 — Render final

- [ ] **7.1** Render completo con audio:

```bash
uv run --with playwright python scripts/render.py index.html \
  --out out --name kast --fps 30 --audio voz=assets/voz.mp3
```

- [ ] **7.2** Si el MP4 no abre en QuickTime, recodificar:
  `ffmpeg -i out/kast-voz.mp4 -c:v libx264 -profile:v high -movflags +faststart out/kast_final.mp4`
- [ ] **7.3** **Revisar frames sacados del MP4**, no del HTML, en 0 / 4,6 / 12 /
  17,4 / 29 / 34 / 42 / 48,8 / 61 / 67. Comparar contra `storyboard/`.
- [ ] **Commit**

---

## Criterios de aceptación

Revisar en estos segundos exactos, sobre el MP4 final:

| t | qué tiene que pasar |
|---|---|
| 0,0 | solo el oficial; el presidente no está en cuadro |
| 4,6 | el presidente ya entró, misma cara, banda del hombro derecho a la cadera izquierda |
| 6,5 | formación: caras distintas entre sí, brazalete rojo visible |
| 17,4 | el número 9.271.831 llena el cuadro |
| 23,0 | subtítulo **OBLIGACIÓN** en amarillo |
| 29,0 | fusil sostenido con dos manos, edificios al fondo |
| 34,0 | fogonazo visible en la punta del cañón |
| 42,0 | se aleja de espaldas, paleta nocturna |
| 48,8 | el timbre de rechazo es el sujeto del plano |
| 50,5 | subtítulo **NAZI** en amarillo |
| 61,0 | delantal, sin gorra |
| 67,0 | la banda presidencial llena el cuadro |
| 69,2 | el video termina; el audio no queda cortado |

**Y en todo el video:** ningún subtítulo bajo y = 1680 px; nunca dos palabras a
la vez; ningún frame con el símbolo histórico en lugar del rombo.

## Qué queda a tu criterio

Las curvas de easing exactas, los valores intermedios de cámara, cuánta
respiración, y cómo resolver visualmente el delantal del plano 13. Si algo de
este spec choca con lo que ves en el render, gana el render: anótalo y sigue.
