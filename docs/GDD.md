# Riftball — Documento de diseño

**Version:** 0.7 · **Updated:** 2026-12-07 · [Funcionalidades](#funcionalidades) · [Decisiones](#decisiones) · [Cambios](#cambios)

## Resumen
Riftball es una crónica de un mundo de fantasía donde se juega un deporte brutal parecido al fútbol americano. El jugador no entrena a ningún club: es el espectador y cronista. Avanza las semanas, ve los partidos grandes en directo, apuesta pronósticos y lee cómo el mundo recuerda a sus atletas temporada tras temporada. No hay final: el mundo sigue mientras haya historias.

| | |
|---|---|
| Género y cámara | simulador deportivo de espectador; páginas de un códice ilustrado, campo visto desde arriba en el directo |
| Público | adultos que disfrutan de mundos persistentes y gestores deportivos sin microgestión |
| Plataformas y control | navegador (escritorio y móvil vertical), ratón, toque y teclado |
| Sesión | una temporada son 30 semanas; de 10 a 30 minutos según cuántos partidos se vean |
| Motor | Vite + React 19 + TypeScript, sin servidor; la simulación corre en un Web Worker |
| Alcance | proyecto personal en versiones (esta es la v0.7); todo en español |
| Referencias | la crónica de un mundo de Dwarf Fortress; la temporada y los premios de los gestores deportivos; Blood Bowl por el tono |

## Pilares
1. **El mundo es el protagonista.** Ninguna funcionalidad pide controlar un club; si algo solo tiene sentido para un mánager, no entra (por eso «Mi club» está fuera de la v0.7).
2. **Todo deja memoria.** Un hecho importante sale en la Crónica, queda en la Vida de su atleta o en la historia de su club, y vuelve años después. Un sistema que no genera historias es candidato a recorte.
3. **Determinista.** La misma semilla y las mismas decisiones dan el mismo mundo. Las decisiones narrativas nuevas usan hashes de la semilla, nunca los dados de la simulación.
4. **Lo grande se nota, lo pequeño no molesta.** Cada momento tiene un nivel de feedback; solo los grandes paran la pantalla, y todo respeta reducir movimiento y destellos.

## Bucle principal
```
avanzar semana → resultados y noticias → evento (directo, Estrellas, final, Gala) → el mundo cambia (fichajes, retiradas, leyendas) → siguiente semana
```
- **Segundos:** jugadas del [directo](features/simulacion/design.md) con su [feedback](features/feedback/design.md), su [sonido](features/sonido/design.md) y las [Definitivas](features/habilidades/design.md).
- **Minutos:** una jornada, un [evento](features/eventos/design.md) que detiene la simulación, las noticias de la [Crónica](features/cronica/design.md).
- **Entre sesiones:** temporadas que se encadenan, [estrellas](features/estrellas/design.md) que nacen y se retiran, y la partida [guardada](features/guardado/design.md) en el navegador.

## Funcionalidades

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Simulación | implemented | v0.1 | 48 clubes en 4 países, liga a doble vuelta, finales nacionales, Copa del Mundo y mercado; partido jugada a jugada | [design](features/simulacion/design.md) |
| Estrellas | implemented | v0.6 | seis rarezas; Legendarios y Generacionales tocan más balón, pesan más en el equipo y crecen más | [design](features/estrellas/design.md) |
| Habilidades | implemented | v0.6 | Básicas, Avanzadas (cargas de Chispa) y siete Definitivas solo para estrellas, en momentos clave | [design](features/habilidades/design.md) |
| Eventos | implemented | v0.7 | Jornada de Estrellas, cierre de mercado, jornada maldita, finales, Gala y el Más Allá | [design](features/eventos/design.md) |
| Crónica | implemented | v0.7 | noticias, Vida de…, linajes, enemigos íntimos, aniversarios y Salón de la Fama | [design](features/cronica/design.md) |
| Sonido | implemented | v0.7 | todo sintetizado con Web Audio, cuatro grupos con volumen y público que se aparta | [design](features/sonido/design.md) |
| Feedback | implemented | v0.7 | cuatro niveles por momento, con temblor, pausa y destello medidos | [design](features/feedback/design.md) |
| Guardado | implemented | v0.7 | autoguardado y tres ranuras, escritura atómica con respaldo, migración versionada | [design](features/guardado/design.md) |
| Mi club | idea | más adelante | seguir a un club concreto con su propia portada | — |

## Hitos
1. **v0.7, «todo excepto mi club»:** las ocho funcionalidades de arriba, implementadas · hecho cuando `npm test` pasa y el plan `docs/prompts/v0.7.md` está completo.
2. **v0.8, Mi club** [ASSUMPTION]: diseño pendiente.

## Decisiones

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-11 | Las historias nuevas eligen con `hashOf` de la semilla y los ids, no con `random(w)` | usar el generador del mundo | añadir una historia no debe cambiar ningún resultado de partidos ya simulados | [Crónica](features/cronica/design.md), [Eventos](features/eventos/design.md) |
| D-002 | 2026-11 | Los eventos a mitad de liga ocupan semanas que ya existían (11, 15, 17–20) | alargar la temporada | la temporada sigue en 30 semanas y las partidas viejas siguen cuadrando | [Eventos](features/eventos/design.md) |
| D-003 | 2026-11 | Todo el sonido se sintetiza en el navegador | archivos de audio | sin peso de descarga ni licencias; cada sonido es código que se puede probar | [Sonido](features/sonido/design.md) |
| D-004 | 2026-12 | El guardado atómico se hace dentro de una sola transacción de IndexedDB, con copia `.tmp` y respaldo `.bak` | escribir en el sitio | un cierre a mitad no puede dejar la partida a medias | [Guardado](features/guardado/design.md) |
| D-005 | 2026-12 | La exhibición de la Jornada de Estrellas no cuenta en estadísticas ni lesiona | partido normal | un amistoso no debe cambiar récords ni carreras | [Eventos](features/eventos/design.md) |

## Preguntas abiertas
- **Supuestos por confirmar:** el contenido de la v0.8 (Mi club).
- **Riesgos:** la Crónica puede saturar con demasiadas historias por semana; se mide con el número de historias nuevas por temporada en el informe de cada versión.

## Cambios
**0.7 (2026-12-07):** primer GDD, escrito sobre el código de la v0.7; D-001 a D-005 registradas.
