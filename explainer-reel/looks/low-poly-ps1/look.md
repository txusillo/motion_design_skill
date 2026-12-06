# Look: low-poly-ps1

Personajes y escenarios de pocos polígonos renderizados como una consola de los noventa:
270 x 480 internos escalados a 1080 x 1920 sin suavizado, dithering de Bayer, vértices
pegados a la grilla y sombreado plano. Usado en `kast/nazi-huye-a-chile`, que funcionó bien.

A diferencia de los otros looks, este **no usa HyperFrames**: es un único HTML con three.js
por importmap y todo pintado por código, sin imágenes externas. El "kit" es el motor.

## Paleta

No hay paleta fija: cada escena define la suya. Lo que sí es fijo es el tratamiento.

| Rol | Valor | Dónde |
|---|---|---|
| Resolución interna | 270 x 480 | Todo pasa por `shoot()` antes de escalar |
| Niveles de color | 23 por canal | Dithering de Bayer 4x4 en el pase final |
| Viñeta | 0,16 | Oscurece bordes, ayuda a centrar la mirada |
| Líneas de barrido | `rgba(10,4,24,.07)` cada 8 px | Dibujadas sobre el canvas 2D |

Para una escena nocturna, bajar `uSunC`, `uAmbT` y `uAmbB` **y además** el cielo. Si solo
bajas la luz y dejas el cielo del atardecer, el plano sigue leyendo como atardecer oscuro.

## Tipografía

- **Fuente de píxeles propia** (`GLY` + `txt()` en el motor): alfabeto de 3x5 dibujado dentro
  de las texturas. Para rótulos de mapas, fichas y letreros. A escala 1 son 3 px de alto, que
  sobre una textura de 96x128 en pantalla completa se leen perfecto.
- **Subtítulos:** Arial Rounded MT Bold 104 px, borde `#1a1320` de 26 px, relleno blanco.
  Una palabra a la vez, a 1430 px de alto. Amarillo `#ffd23f` para las dos o tres palabras
  que cargan el guion.
- **Paneles de fuente:** Trebuchet MS, barra `rgba(14,10,18,.74)` arriba a la izquierda con
  filo amarillo. Etiqueta de 22 px y fuente de 30 px.

## Materiales y geometría

- Presupuesto: unos 300 triángulos por personaje. Una forma simple por parte del cuerpo.
- Texturas de 16 a 128 px pintadas por código, `NearestFilter`, sin mipmaps.
- `affine: .6` da el bamboleo PS1 en superficies chicas vistas de frente.

**La cara va en un panel plano al frente de la cabeza.** El cráneo es una caja cónica
(`hexa`) y la cara es literalmente su faceta frontal, con UV rectas 0..1:

```js
const HS = (x, y, z) => [x * (y > 0 ? .126 : .104), y > 0 ? .44 : -.03, z * (y > 0 ? .132 : .116)];
add(head, new Geo().hexa(HS, { front: null }), mHead);                                   // cráneo
add(head, new Geo().hexa(HS, { back: null, left: null, right: null, top: null, bottom: null }), mFace);  // cara
```

## Movimiento

- Una pose nueva por frase, golpeando en la palabra acentuada.
- Respiración permanente: `sq: 1 + .010 * Math.sin(t * 2.1)` y deriva de cabeza con `hz`.
  Sin esto los personajes leen como imagen congelada.
- Zoom que entra a lo que nombra la voz y vuelve a vista completa.
- Marcha: piernas y brazos necesitan **grupos pivote** en cadera y hombro. Una caja centrada
  a media altura gira sobre su propio centro, no sobre la articulación.

## Trampas que ya costaron caro

**El FOV horizontal es de ~19,5°.** El cuadro es 1080x1920 con fov vertical 34, así que a
distancia `d` el semiancho visible es `d * 0.1719`. Todo lo cercano llena la pantalla. Calcula
antes de colocar: dos edificios a ±4,6 del eje tapan el cielo entero.

**No uses `map: 'face'` para la cara.** Es una proyección planar: `u` depende solo de `x`, así
que las facetas laterales, donde `x` es casi constante, muestrean una columna de téxeles y la
estiran. Se ve como chorreones. Por eso la cara es un panel plano.

**Apaga `affine` en suelos y mesas.** En superficies grandes y casi horizontales vistas en
ángulo rasante, la distorsión cambia con cada movimiento de cámara y la textura parece nadar.

**Cuidado con el teselado doble.** `uv.all` del `box` y `rep` del material se multiplican. Un
`{all:[0,0,8,10]}` con `rep:[8,10]` da 64x100 repeticiones, no 8x10. Si el detalle queda por
debajo de un píxel, con filtrado nearest y sin mipmaps centellea al mover la cámara.

**Separa en Y lo que se superpone.** Planos casi coplanares pelean en Z. El mapa sobre el
tapete de la mesa desaparecía hasta separarlos cuatro centímetros.

**La cámara va por escena, no por índice de plano.** Cada regrabación mueve todos los cortes;
si `camShot` depende del índice, los movimientos se aplican al plano equivocado.

## Voz, audio y render

- `scripts/tts.py` (ElevenLabs con tiempos por palabra). Expone `--stability`, `--similarity`,
  `--style`, `--speed`, `--seed`, `--model`, `--lang` y `--boost`.
  - `similarity_boost` alto es donde vive el acento en una voz clonada.
  - `style` sobre 0,4 deforma la pronunciación.
  - **Escribe el texto corrido en párrafos**, no una frase por línea: con una frase por línea
    el modelo le da a cada una la misma cadencia y suena a locutor.
  - **Extranjerismos en fonética española.** "Michael" junto a palabras alemanas hace que el
    modelo lea la J a la alemana y diga "yuventudes". Escribe "Maiquel" y mapea de vuelta a
    "Michael" en los subtítulos con una tabla de reemplazos.
- `scripts/audio.py`: efectos y música de ElevenLabs, con reintento ante 429.
- `scripts/mezclar.py`: **normaliza cada efecto con `loudnorm` antes de balancear.** Los
  archivos generados llegan entre -15 y -28 dB según el tipo de sonido, así que multiplicadores
  a ojo no significan nada: el mismo 0,30 deja los aviones audibles y la marcha enterrada.
  Ningún efecto debe quedar por encima de la voz (que mide ~-19,7 dB de media).
- `scripts/render.py`: frames en Chromium headless y unión con FFmpeg. Lleva `-af apad`, sin
  eso el video se corta en la duración de la voz y se come cualquier remate visual posterior.
- **No lances dos renders a la vez sobre el mismo `--name`:** se pisan y el MP4 sale con las
  unidades NAL rotas.

## Contrato de página

- `<canvas id="c" width="1080" height="1920">`
- `window.ready`, `window.drawFrame(t)`, `window.END`
- `drawFrame(t)` tiene que ser determinista: el renderer salta y repite frames.
- `window.SCENE` como override para sacar stills de una escena suelta sin línea de tiempo.

## Qué evitar

- Ruido de grano fino sobre caras: compite con los rasgos y los emborrona.
- Afirmar en la voz más de lo que la fuente sostiene; los paneles de fuente dejan la grieta a la vista.
- Montajes de guerra enumerando campañas: lee como hoja de servicios y glorifica.
