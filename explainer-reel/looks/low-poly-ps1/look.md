# Look: low-poly-ps1

Personajes y escenarios de pocos polígonos con estética de consola de los noventa.
Para historias y biografías, no para cifras. Usado en `kast/nazi-huye-a-chile`.

**Este look se construye con la skill `low-poly-explainer`**, que aporta el motor, el
contrato de página, la voz, el audio y el render. Acá está solo el lenguaje visual:
el personaje, el tratamiento PS1, el diseño y las texturas.

## El tratamiento PS1

Cinco cosas, y las cinco importan:

1. **Render interno a 270 x 480**, escalado a 1080 x 1920 sin suavizado.
2. **Dithering de Bayer 4x4** reduciendo a 23 niveles por canal, más viñeta de 0,16.
3. **Vértices pegados a la grilla** de un píxel de baja resolución, en el vertex shader.
4. **Sombreado plano** desde las normales de cara. Nada de suavizado.
5. **Líneas de barrido** `rgba(10,4,24,.07)` cada 8 px sobre el canvas 2D.

Más mapeado afín `.6` en superficies chicas vistas de frente, que da el bamboleo de textura
característico. **En suelos y mesas va en 0** (ver trampas).

## El personaje

Unos 300 triángulos. Una forma simple por parte del cuerpo, articulaciones como piezas
rígidas separadas. `kit/personaje.js` trae el oficial completo con sus variantes.

**La cara es un panel plano al frente de la cabeza.** El cráneo es una caja cónica y la cara
es literalmente su faceta frontal, con UV rectas 0..1:

```js
const HS = (x, y, z) => [x * (y > 0 ? .126 : .104), y > 0 ? .44 : -.03, z * (y > 0 ? .132 : .116)];
add(head, new Geo().hexa(HS, { front: null }), mHead);   // cráneo: todo menos el frente
add(head, new Geo().hexa(HS, { back: null, left: null, right: null, top: null, bottom: null }), mFace);
```

Esto no es una preferencia estética: es la única forma que funciona. Ver trampas.

**Un atuendo es un juego de texturas, no un modelo nuevo.** `makeOfficial(side, civil)`
cambia uniforme, traje o delantal intercambiando materiales sobre la misma geometría, y
suma o quita piezas (gorra, banda, brazalete) según el caso.

**Brazos y piernas necesitan grupos pivote** en hombro y cadera. Una caja centrada a media
altura gira sobre su propio centro y no sobre la articulación: parece un muñeco roto.

## Las texturas

Todo pintado por código, nada de imágenes externas. De 16 a 128 px, `NearestFilter`,
sin mipmaps.

| Qué | Tamaño | Cómo |
|---|---|---|
| Cara | 64 x 64 | A sangre, sobre el panel frontal. Rasgos en capas de valor. |
| Torso, mangas | 128 x 64 / 32 x 32 | Base, grano, y detalles como polígonos planos |
| Objetos de utilería | 16 a 96 px | Fichas, banderas, letreros, con la tipografía de píxeles |

**El rostro se pinta por estructura de valor, no por detalle.** Ceja, cuenca, pómulo y
mandíbula como manchas de distinto valor. Los ojos necesitan esclerótica clara con margen
visible alrededor del iris, o a tamaño de reel se leen como un borrón.

**`kit/tipografia.js`** trae un alfabeto de 3x5 píxeles para rotular dentro de las texturas.
A escala 1 son 3 px de alto, que sobre una textura de 96x128 a pantalla completa se leen
perfecto.

## Paleta

No hay paleta fija: cada escena define la suya. Lo fijo es el tratamiento.

Para una escena nocturna hay que bajar la luz **y además el cielo**. Si solo bajas
`uSunC`, `uAmbT` y `uAmbB` y dejas el cielo del atardecer, el plano sigue leyendo como
atardecer oscuro. Costó tres intentos descubrirlo.

## Movimiento

- Una pose nueva por frase, golpeando en la palabra acentuada.
- **Respiración permanente:** `sq: 1 + .010 * Math.sin(t * 2.1)` y deriva de cabeza con `hz`.
  Sin esto los personajes leen como imagen congelada, no como animación.
- Zoom que entra a lo que nombra la voz y vuelve a vista completa.
- Gestos con sobretiro corto: golpe rápido, pequeño rebote, sostener.

## Trampas del formato

**El FOV horizontal es de ~19,5°.** Con 1080x1920 y fov vertical 34, a distancia `d` el
semiancho visible es `d * 0.1719`. Todo lo cercano llena la pantalla. Calcula antes de
colocar: dos edificios a ±4,6 del eje tapan el cielo entero.

**No uses `map: 'face'` para la cara.** Es una proyección planar: `u` depende solo de `x`,
así que las facetas laterales, donde `x` es casi constante, muestrean una sola columna de
téxeles y la estiran a lo largo. Se ve como chorreones. Por eso la cara va en panel plano.

**Apaga `affine` en suelos y mesas.** En superficies grandes y casi horizontales vistas en
ángulo rasante, la distorsión cambia con cada movimiento de cámara y la textura parece nadar
bajo los pies.

**Cuidado con el teselado doble.** El `uv.all` del `box` y el `rep` del material se
multiplican: `{all:[0,0,8,10]}` con `rep:[8,10]` da 64x100 repeticiones, no 8x10. Si el
detalle queda bajo un píxel, con nearest y sin mipmaps centellea al mover la cámara.

**Separa en Y lo que se superpone.** Planos casi coplanares pelean en Z. Un mapa sobre el
tapete de una mesa desaparecía hasta separarlos cuatro centímetros.

## Qué evitar

- Grano fino sobre las caras: compite con los rasgos al mismo tamaño y los emborrona.
- Texturas con detalle de alta frecuencia en el fondo lejano: centellean sin remedio.
- Dar por bueno un cambio sin renderizar el still y mirarlo. Cada vez que en este look se
  tocó geometría, cámara o luz a ciegas, salió mal.
