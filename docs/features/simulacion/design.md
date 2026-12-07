# Simulación

**Status:** implemented · **Updated:** 2026-12-07 · [GDD](../../GDD.md)

El motor que hace girar el mundo: crea los clubes y atletas, juega cada partido jugada a jugada y encadena las temporadas. El jugador nunca lo toca directamente; solo ve sus consecuencias. Sirve al pilar «Determinista»: todo sale de un generador con semilla guardado en el mundo.

## Reglas
1. El mundo tiene 48 clubes, 12 por país (Stoneveil, Pyrehold, Aerie Dominion y Thalassa), con 15 atletas cada uno. Juegan 8 titulares: 2 Bastiones, 2 Rompedores, Corredor, Lanzador, Asaltante y Embaucador.
2. La temporada dura 30 semanas: liga a doble vuelta en las semanas 1–22; semifinales nacionales (1.º contra 4.º y 2.º contra 3.º) en la 23; finales nacionales en la 24; fase de grupos del Mundial en la 25; semifinales en la 26; Gran Final en la 27; Gala de premios en la 28; mercado en la 29; nueva temporada en la 30.
3. Al Mundial van los 4 campeones nacionales y el mejor clasificado de cada país que no lo es: 2 grupos de 4, todos contra todos, y pasan 2 por grupo.
4. Un partido es una serie de posesiones. La filosofía del club (6 perfiles) fija el porcentaje de pases, la agresividad, la tendencia a chutar a puerta, el ritmo y la defensa. Quién toca el balón se elige por rol, rareza y valoración.
5. La fuerza de un equipo es la media de sus titulares contando doble al mejor, más 0,9 por estrella titular (hasta 2), más su poder de club.
6. Toda tirada usa `random(w)`, un generador congruencial lineal guardado en el mundo. Nada de la simulación usa `Math.random`.
7. «Simular hasta el próximo evento» avanza semanas hasta la siguiente que no es de liga y se para ahí.

## Números
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Clubes | 48 | clubes | — |
| Plantilla | 15 | atletas | lesiones que dejan a un club sin titulares |
| Titulares | 8 | atletas | — |
| Semanas por temporada | 30 | semanas | que ninguna fase quede vacía |
| Semanas avanzadas de una vez, como máximo | 40 | semanas | la espera al simular sin parar |

## Casos límite
- Si un club tiene menos de 8 sanos, juegan los lesionados menos graves.
- Una partida guardada en cualquier semana, incluida la pretemporada, se reanuda en el mismo punto.

## Historia
- 2026-12-07: documentado sobre el código de la v0.7.
