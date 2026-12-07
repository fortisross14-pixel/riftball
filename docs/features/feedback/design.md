# Feedback

**Status:** implemented · **Updated:** 2026-12-07 · [GDD](../../GDD.md)

Cada momento del partido tiene un nivel, y el nivel decide cuánto ocupa en pantalla. Así lo rutinario no molesta y lo grande se nota. Es el pilar «Lo grande se nota, lo pequeño no molesta».

## Reglas
1. Hay cuatro niveles: pequeño, mediano, grande y definitiva.
2. Nivel de base de cada tipo de momento:
   - pequeño: réplica, falta, fallo, silbato y lesión;
   - mediano: intercepción, derribo, portazo, Chispa, jugada larga y balón suelto;
   - grande: BRECHA;
   - definitiva: Definitiva.
3. Un tanto en el último cuarto que empata o da la vuelta al marcador sube a grande.
4. Una marcha al Más Allá es siempre grande.
5. Dónde se ve cada nivel:
   - pequeño: solo en la crónica del partido;
   - mediano: tarjeta lateral;
   - grande: tarjeta grande con destello y temblor ligero;
   - definitiva: ocupa la pantalla, con pausa breve, temblor fuerte y destello.
6. Con «reducir movimiento» no hay temblor, ni pausa, ni confeti. Con «reducir destellos», el destello pasa a ser un tinte suave. Por defecto ambos siguen la preferencia del sistema.
7. En móvil ningún aviso tapa el campo: van debajo.
8. Las celebraciones de trofeos y premios llevan confeti con los colores del club, con un límite de partículas.

## Números
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Pausa de una Definitiva | 150 | ms | que no parezca un fallo |
| Tiempo en pantalla: definitiva / grande / mediano | 3200 / 1500 / 1000 | ms a velocidad 1× | — |
| Último cuarto | 75 | % del partido | — |
| Partículas de confeti, como máximo | 90 | partículas | fluidez en móvil |

## Casos límite
- Los momentos grandes y las Definitivas se muestran de uno en uno: el siguiente espera a que termine el anterior (al menos 1,5 s), así que nunca hay más de un destello por segundo.
- La pausa forma parte de la animación del temblor, así que sin temblor (reducir movimiento) tampoco hay pausa.

## Historia
- 2026-12-07: documentado sobre el código de la v0.7.
