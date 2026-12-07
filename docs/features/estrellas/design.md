# Estrellas

**Status:** implemented · **Updated:** 2026-12-07 · [GDD](../../GDD.md)

Las estrellas son el motivo para mirar: un Legendario o un Generacional cambia lo que pasa en el campo y lo que cuenta la Crónica. Sirve al pilar «Todo deja memoria», porque las estrellas son las que acaban en el Salón de la Fama.

## Reglas
1. Cada atleta nace con una de seis rarezas: Común, Profesional, Élite, Épico, Legendario o Generacional. La rareza suma a sus atributos.
2. Legendarios y Generacionales son estrellas. Tocan más balón (peso ×1,8 y ×2,2 en el reparto) y cuentan en la fuerza del equipo (ver [Simulación](../simulacion/design.md)).
3. En un momento clave, un equipo con una estrella en el campo recibe un aura de +1,5 en ataque y en defensa.
4. Tras ganar el título nacional, un club rico del país ficha a la figura del campeón, para frenar las dinastías.
5. Las 36 mejores valoraciones del mundo inicial nacen con apodo; el resto tiene que ganárselo.
6. El fondo del retrato muestra la rareza en toda la interfaz.

## Números
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Probabilidad Generacional | 0,3 | % de atletas | que haya uno o dos en activo |
| Probabilidad Legendario | 1,7 | % de atletas | — |
| Probabilidad Épico | 7 | % de atletas | — |
| Probabilidad Élite | 18 | % de atletas | — |
| Probabilidad Profesional | 30 | % de atletas | — |
| Probabilidad Común | 43 | % de atletas | — |
| Bonificación de atributos (Común → Generacional) | −5, 0, 5, 9, 13, 17 | puntos | — |
| Aura en momento clave | 1,5 | puntos | que los favoritos sigan perdiendo cerca de un tercio de las eliminatorias |

## Casos límite
- Un club con dos estrellas titulares no suma más de 2 × 0,9 de bonificación.

## Historia
- 2026-12-07: documentado sobre el código de la v0.7 (diseño de la v0.6).
