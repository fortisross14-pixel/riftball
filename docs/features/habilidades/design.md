# Habilidades

**Status:** implemented · **Updated:** 2026-12-07 · [GDD](../../GDD.md)

Cada atleta tiene una habilidad según su rareza. Las Básicas y Avanzadas dan pequeños giros en el partido; las Definitivas son los momentos que paran la pantalla y deciden partidos igualados. Sirve al pilar «Lo grande se nota».

## Reglas
1. Hay tres niveles ligados a la rareza: Básicas para Común y Profesional (4 habilidades), Avanzadas para Élite y Épico (6) y Definitivas para Legendario y Generacional (7).
2. Básicas y Avanzadas gastan Chispas. Cada equipo tiene 2 Chispas por partido (3 durante la Marea de la Grieta, ver [Eventos](../eventos/design.md)).
3. Cada Definitiva tiene su propia carga: una por atleta y partido, aparte de las Chispas.
4. Una Definitiva solo salta en un momento clave: partido igualado al final, o una eliminatoria a partir de la segunda parte.
5. Las siete Definitivas son: Último Aliento, Carrera Infinita, Lanza del Cielo, Mano del Destino, Muro Eterno, Rugido de la Grieta y Furia Ancestral. Por ejemplo, el Rugido deja al rival sin Chispas y la Furia mejora a todo el equipo el resto del partido.
6. En pantalla, una Definitiva tiene nivel de feedback «definitiva» (ver [Feedback](../feedback/design.md)).

## Números
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Chispas por equipo y partido | 2 | cargas | — |
| Cargas de Definitiva por atleta y partido | 1 | carga | — |
| Mejora de la Furia Ancestral | 0,08 | multiplicador | — |
| Partidos igualados decididos por una Definitiva | ~12 | % | que no pase del 15 %; se mide con `scripts/ultimates.ts` |

## Casos límite
- Un atleta lesionado no puede lanzar su Definitiva.

## Historia
- 2026-12-07: documentado sobre el código de la v0.7 (diseño de la v0.6).
