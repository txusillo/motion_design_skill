# Storyboard — "El que llegó a Buin"

**Tiempos reales de la voz** (Ignacio, ElevenLabs, toma única: `assets/voz.mp3`, 69,1 s).
Los cortes van sobre `assets/voz.words.json`, nunca estimados.

| t | línea | dur |
|---|---|---|
| 0,0 | Este hombre huyó de Europa… | 4,0 |
| 4,1 | Su hijo gobierna Chile hoy | 1,8 |
| 5,9 | A los catorce… Juventudes Hitlerianas | 5,1 |
| 11,1 | A los dieciocho llenó un formulario… | 6,0 |
| 17,2 | Ficha 9.271.831 | 4,3 |
| 21,6 | Nadie llena un formulario por obligación | 4,0 |
| 25,7 | Francia… el frente del este | 5,1 |
| 30,8 | Italia, la Línea Gótica | 2,4 |
| 33,3 | Oberleutnant, teniente primero | 3,3 |
| 36,7 | Cayó preso en Trento | 3,5 |
| 40,2 | Se fugó… cruzó a Baviera a pie | 4,4 |
| 44,6 | Pidió su certificado de desnazificación | 3,7 |
| 48,6 | Se lo negaron… por antecedentes de nazi | 2,9 |
| 51,7 | Según Javier Rebolledo… papeles falsos | 4,0 |
| 55,9 | Argentina. Y en 1950, Chile | 4,2 |
| 60,2 | Terminó haciendo longanizas en Buin | 2,3 |
| 62,6 | Murió en 2014 | 1,5 |
| 64,4 | …su hijo recibió la banda presidencial | 4,8 |

La toma salió en 69 s, no en 45. Entra en Reels y deja aire para los planos de
combate; el reparto de abajo hay que re-escalarlo a estos tiempos.

Un plano por frase, como pide la skill.
`EXISTE` = se puede renderizar hoy. `NUEVO` = hay que construir el asset.

| # | t | Voz | Qué se ve | Cámara | Assets |
|---|---|---|---|---|---|
| 1 | 0–4 | "Este hombre huyó de Europa en 1945. / Su hijo gobierna Chile hoy." | **Dos figuras, la misma cara.** A la izquierda el oficial, uniforme feldgrau y gorra. A la derecha, traje azul y banda presidencial chilena. Calle bombardeada detrás, banners rojos. | Abre en el oficial, retrocede y entra el segundo | `EXISTE` + `NUEVO` presidente |
| 2 | 4–8 | "A los catorce entró a las Juventudes Hitlerianas. Eso era obligatorio por ley." | Formación de figuras chicas, todas iguales, una más baja al frente. | Plano fijo, picado leve | `NUEVO` formación |
| 3 | 8–13 | "A los dieciocho llenó un formulario… Ficha 9.271.831. / Eso no era obligatorio." | La ficha de afiliación. **Se abre por la mitad** y el número queda flotando. | Cenital cerrado | `NUEVO` documento |
| 4 | 13–17 | "Francia, 42." | Mapa. El recorrido avanza. | Cenital | `NUEVO` mapa |
| 5 | 17–21 | "El frente del este, 43: Korsun-Cherkasy." | Nieve, siluetas, el mapa avanza. | — | `NUEVO` |
| 6 | 21–24 | "Italia, 44: la Línea Gótica." | Montaña, el mapa avanza. | — | `NUEVO` |
| 7 | 24–26 | "Terminó la guerra como Oberleutnant. / Cayó preso en Trento." | Insignia de rango en el cuello, luego manos arriba. | Cerrado al cuello, abre | `NUEVO` insignia |
| 8 | 26–30 | "En abril del 45 se fugó en un cambio de guardia y cruzó a Baviera a pie." | Noche. Silueta que se aleja entre dos postes de guardia. | Lateral, él sale de cuadro | `EXISTE` (calle de noche) |
| 9 | 30–34 | "En el 47 pidió su certificado de desnazificación. / Se lo negaron… por antecedentes de nazi." | El formulario otra vez. Timbre de **RECHAZADO**. La pausa cae acá. | Cenital, mismo que #3 | `NUEVO` (reusa #3) |
| 10 | 34–36 | "Según el periodista Javier Rebolledo, después aparecieron papeles falsos." | Papeles nuevos encima del rechazado. Crédito en pantalla. | Cenital | reusa #3 |
| 11 | 36–40 | "Argentina. Y en diciembre de 1950, Chile." | El mapa cruza el Atlántico y baja. Cordillera. | Cenital que se endereza | reusa #4 |
| 12 | 40–45 | "Terminó haciendo longanizas en Buin. / Murió en 2014. / En marzo de 2026 su hijo recibió la banda presidencial." | El mismo personaje con delantal, sin gorra. Corte a la banda presidencial. | Frontal, igual que #1 | `NUEVO` delantal + banda |

## La decisión de costo

Los planos 4, 5 y 6 son tres ambientes nuevos (nieve, montaña, además del mapa)
para once segundos de reel. Es la parte más cara del storyboard y la que menos
rinde: son tres postales que pasan rápido.

**Recomendación: que el mapa cargue toda la guerra.** Un solo asset —el mapa
cenital con la ruta que avanza— reemplaza Francia, el frente del este, Italia,
Trento, Baviera, Argentina y Chile. Siete momentos con una sola cosa construida,
y además le da continuidad a la sección: la línea que crece es el hilo del reel.

Los ambientes se guardan para donde sí rinden: el plano 1 (la calle, que ya
existe) y el 12 (el cierre).

## Rimas visuales

- **#1 y #12** son el mismo encuadre y el mismo eje. El reel cierra donde abrió.
- **La misma cara en dos cuerpos** es el argumento entero del reel en una imagen:
  el plano 1 lo plantea y el 12 lo cobra. No se dice en la voz; se ve.
- **#3, #9 y #10** son el mismo plano cenital del documento. La ficha vuelve tres
  veces: se afilia, se la rechazan, aparecen papeles falsos.
