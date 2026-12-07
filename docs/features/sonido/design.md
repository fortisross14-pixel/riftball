# Sonido

**Status:** implemented · **Updated:** 2026-12-07 · [GDD](../../GDD.md)

El sonido da peso a los momentos del directo y solemnidad a los trofeos: silbatos, público que murmura y ruge, tambores en las BRECHAS, campana en los PORTAZOS, gong y acorde en las Definitivas, y fanfarrias en finales, trofeos y Gala. Todo se sintetiza en el navegador (decisión D-003 del GDD).

## Reglas
1. Cada tipo de momento del partido tiene un sonido. Hay además sonidos de inicio y final, de escaparate, de trofeo, de premio y de botón.
2. Cada sonido suena en uno de cuatro grupos: Jugadas, Público, Fanfarrias y Botones. Hay un volumen general encima de los cuatro. Los ajustes actúan sobre los grupos, nunca sobre sonidos sueltos.
3. Un deslizador de 0 a 1 se convierte en ganancia elevándolo al cuadrado; 0 es silencio total.
4. El público baja de volumen bajo los momentos más grandes (Definitiva, trofeo, escaparate) y vuelve después.
5. El audio arranca con el primer toque o tecla, como exigen los navegadores. En el directo hay un botón de silencio.
6. Los ajustes se guardan solo en este navegador. Si están dañados se usan los de por defecto.

## Números
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Volumen por defecto: general, jugadas, público, fanfarrias, botones | 0,9 / 0,9 / 0,85 / 0,8 / 0,5 | deslizador | que el público no tape las jugadas |
| Público bajo una Definitiva | 0,25 durante 1,6 | ganancia / s | que se note sin «bombear» |
| Público bajo un trofeo | 0,3 durante 2,2 | ganancia / s | — |
| Público bajo un escaparate | 0,4 durante 1,4 | ganancia / s | — |

## Casos límite
- Con el sonido apagado, o antes del primer toque, ningún sonido se reproduce.
- Si el navegador no tiene Web Audio, o un sonido falla, el juego sigue en silencio sin romper el partido.

## Historia
- 2026-12-07: documentado sobre el código de la v0.7.
