# Eventos

**Status:** implemented · **Updated:** 2026-12-07 · [GDD](../../GDD.md)

Los eventos rompen el ritmo de la liga con semanas que se viven de otra forma: se paran, tienen su propia página y dejan historia. Sirve a los pilares «El mundo es el protagonista» y «Lo grande se nota».

## Reglas
1. **Escaparates** (bloquean hasta que se juegan o se resuelven): la Jornada de Estrellas (semana 11), semifinales y finales nacionales (23 y 24), el Mundial (25–27) y la Gala (28).
2. **Jornada de Estrellas:** la afición vota a 2 atletas por rol y país (12 por país). Se juegan 2 partidos de exhibición entre selecciones y un Concurso de Portazos. La exhibición no lesiona, no suma estadísticas ni experiencia, y no cuenta para récords (decisión D-005 del GDD).
3. **Cierre de mercado** (semana 15): de 2 a 4 traspasos. El comprador es uno de los 3 primeros de su país; el vendedor está del 7.º para abajo; ambos atletas tienen el mismo rol. Cada uno tiene su noticia y la reacción de la afición que vende. Se para la simulación, pero no bloquea.
4. **Jornada maldita:** una semana al azar entre la 17 y la 20, decidida al empezar la temporada. Puede ser una Luna de Sangre (más lesiones), una huelga de árbitros (muchísimas más faltas) o una Marea de la Grieta (una Chispa más por equipo). Para la simulación, pero no bloquea.
5. **El Más Allá:** a partir de la semana 5, una lesión grave puede ser una marcha. El atleta deja el mundo en pleno partido, con un momento grande en el directo y su noticia. Algunos vuelven 2–5 temporadas después como «el Retornado»: mismo nombre, menos físico, más arcano y una habilidad nueva. Su club de origen tiene prioridad para recuperarlo.
6. Todos los eventos salen en la barra de fases de Torneos. Ninguno alarga la temporada (decisión D-002 del GDD).

## Números
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Semana de Estrellas | 11 | semana | — |
| Semana de cierre de mercado | 15 | semana | — |
| Semanas posibles de la jornada maldita | 17–20 | semanas | — |
| Traspasos en el cierre | 2–4 | traspasos | — |
| Riesgo de lesión en la Luna de Sangre | ×1,6 | multiplicador | lesiones de la semana (medidas: ×1,55) |
| Chispas en la Marea de la Grieta | 3 | cargas | — |
| Probabilidad de marcha por lesión grave | 18 | ‰ | de media, unas 0,6 marchas por temporada |
| Marchas por temporada, como máximo | 2 | atletas | — |
| Probabilidad de volver | 40 | % | — |
| Temporadas en el Más Allá | 2–5 | temporadas | — |

## Casos límite
- Una partida de la v0.6 cargada a mitad de temporada recibe su jornada maldita al migrar; si esa semana ya pasó, esa temporada no tiene jornada maldita (ver [Guardado](../guardado/design.md)).
- Como mucho vuelve un Retornado por pretemporada.

## Historia
- 2026-12-07: documentado sobre el código de la v0.7.
