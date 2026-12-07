# Guardado

**Status:** implemented · **Updated:** 2026-12-07 · [GDD](../../GDD.md)

El mundo se guarda solo después de cada cambio y además se puede copiar a tres ranuras con nombre. Un cierre a mitad no puede romper la partida, y las partidas de versiones anteriores siguen cargando. Sirve al pilar «Todo deja memoria»: una crónica de veinte temporadas no se puede perder.

## Reglas
1. Hay un autoguardado (`main`) y tres ranuras manuales. Cada una muestra su nombre, temporada, semana, campeón del mundo vigente y fecha.
2. Cada guardado escribe primero una copia temporal (`.tmp`). Después, en una sola transacción, la copia pasa a ser la principal, la principal anterior pasa a ser el respaldo (`.bak`) y se borra la temporal (decisión D-004 del GDD).
3. Al cargar, si la principal está dañada, se usa el respaldo y se avisa al jugador.
4. Cada guardado lleva un número de revisión. Si otra pestaña ha guardado después, el guardado se rechaza en vez de pisarla.
5. Cada mundo lleva una versión entera. Al cargar:
   - una versión más nueva que la del juego se rechaza entera;
   - una versión anterior se migra paso a paso;
   - los mundos de 80 clubes o con nombres en inglés muestran la pantalla de versión antigua, con Exportar y Empezar de nuevo.
6. La migración de la v6 a la v7 añade los duelos y las Estrellas y planifica la jornada maldita de la temporada en curso.
7. Cargar una ranura sustituye la partida en curso, previa confirmación, y pasa a ser el autoguardado.
8. Desde Ajustes se puede exportar e importar el mundo como archivo JSON, y elegir el tamaño de texto (100–150 %).

## Números
| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Ranuras manuales | 3 | ranuras | — |
| Versión del mundo | 7 | versión | — |
| Versión más antigua que se puede cargar | 5 | versión | — |
| Tamaños de texto | 100, 110, 120, 130, 140, 150 | % | que nada desborde a 150 % en móvil |

## Casos límite
- Si el juego se cierra antes de confirmar el guardado, se carga la principal anterior y la copia temporal se ignora.
- El almacenamiento del navegador lo puede borrar el usuario; por eso Ajustes recomienda exportar una copia.

## Historia
- 2026-12-07: documentado sobre el código de la v0.7.
