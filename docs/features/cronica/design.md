# Crónica

**Status:** implemented · **Updated:** 2026-12-07 · [GDD](../../GDD.md)

La Crónica convierte resultados en historias: titulares, la Vida de cada atleta, la historia de cada club y lo que el mundo recuerda años después. Es el pilar «Todo deja memoria» hecho funcionalidad.

## Reglas
1. Cada semana se escribe un titular y las noticias de los partidos que lo merecen. Las líneas argumentales (rivalidades, rachas, maldiciones…) guardan memoria y se citan en noticias posteriores.
2. **Vida de…:** cada atleta guarda sus momentos: debut, traspasos, títulos, premios, récords, lesiones graves, apodo, Definitivas decisivas, linaje, enemistades, marcha al Más Allá, retirada y Salón de la Fama.
3. **Linajes:** algunos novatos son hijos o nietos de una leyenda retirada de su raza y llevan su apellido. Si triunfan (Gran Final, premio o valoración 86), la saga tiene su propia historia.
4. **Enemigos íntimos:** al quinto derribo o robo entre los mismos dos atletas nace la enemistad. Vuelve a ser noticia al duodécimo.
5. **Aniversarios:** «Hace N años…» recuerda finales, leyendas y récords a los 5, 10, 15, 20 y 25 años.
6. **Salón de la Fama:** al retirarse, un atleta con fama, títulos, premios o buena producción va a votación. Entra con el 75 % y los electores dejan citas. Quedarse cerca también es noticia.
7. Todas las elecciones narrativas usan `hashOf` de la semilla y los ids, nunca los dados de la simulación (decisión D-001 del GDD).

## Números
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Voto para entrar en el Salón | 75 | % | uno o dos ingresos por década |
| Encuentros para ser enemigos íntimos | 5 | derribos o robos | — |
| Novatos que son de un linaje | 9 | % | — |
| Aniversarios | 5, 10, 15, 20, 25 | años | — |
| Momentos guardados por atleta | 40 | momentos | — |
| Líneas argumentales guardadas | 600 | líneas | memoria de la partida |

## Casos límite
- Dos compañeros de equipo no pueden ser enemigos íntimos.
- La exhibición de Estrellas no escribe noticias de partido ni cuenta en las enemistades.

## Historia
- 2026-12-07: documentado sobre el código de la v0.7.
