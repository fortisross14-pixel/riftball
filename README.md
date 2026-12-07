# RIFTBALL — la Crónica del Mundo

Un simulador de un mundo deportivo de fantasía que se escribe solo. Tú pasas las páginas, eliges qué partidos ver y lees lo que pasa. Hecho con Vite, React 19 y TypeScript. **Sin servidor ni claves de API**: todo funciona en el navegador, también sin conexión.

*A self-writing fantasy sports world, in Spanish. Vite + React 19 + TypeScript, no backend.*

## Cómo arrancarlo

Necesita Node.js 20.19+ o 22.12+.

```bash
npm install
npm run dev
```

Abre la dirección que muestra Vite (normalmente `http://localhost:5173`).

Para publicar:

```bash
npm test          # todas las pruebas (tarda varios minutos)
npm run build     # comprueba los tipos y genera dist/
npm run preview
```

`vite.config.ts` usa `base: './'`, así que `dist/` funciona en GitHub Pages y en subcarpetas. Al hacer push a `main`, el flujo de GitHub Actions ejecuta `npm test`, compila y publica.

## Pruebas: rápidas y completas

| Orden | Qué ejecuta | Tiempo aprox. |
|---|---|---|
| `npm run test:fast` | Motor, etapas y eventos, guardado/importación, arte. Sin simulaciones largas. | unos segundos |
| `npm test` | Todo lo anterior más las simulaciones largas: 10 y 30 temporadas, 5 semillas, igualdad de los partidos y variedad de la crónica. | varios minutos |

Durante el desarrollo usa `npm run test:fast`; ejecuta `npm test` antes de publicar.

## Los primeros cinco minutos

1. La primera vez, un recorrido de cuatro pasos te explica lo básico (se puede saltar).
2. En la **Crónica**, el recuadro «Qué pasa ahora» te dice en qué punto de la temporada estás y cuál es el próximo evento.
3. Pulsa el botón principal, **«Jugar jornada 1»**. Siempre dice exactamente qué va a pasar.
4. Pulsa **«Simular hasta el próximo evento»**: juega la liga y se detiene en la presentación de las **Finales Nacionales**, sin saltarse nada.
5. En el evento, elige un pronóstico (ganas *monedas de la Grieta* si aciertas), pulsa **«Ver partido»** para verlo en directo o **«Resultado rápido»**. El calendario no avanza hasta que se juegan todos los partidos.
6. Sigue por la **Copa del Mundo**, las **Semifinales**, **la Gran Final** y la **Gala de premios**, donde se revela cada premio uno a uno. Después llegan el mercado, la pretemporada y una temporada nueva.

## Cómo es una temporada

30 semanas: 22 jornadas de liga (ida y vuelta, 12 clubes por país), semifinales nacionales (semana 23), **Finales Nacionales** (24), **Copa del Mundo** en dos grupos (25), **Semifinales** (26), **la Gran Final** (27), **Gala de premios** (28), **mercado** (29) y **pretemporada** (30). Los eventos en negrita detienen el calendario hasta completarse.

**Formas de anotar:** ¡BRECHA! (5 puntos), ¡RÉPLICA! (1 punto extra tras una brecha) y ¡PORTAZO! (2 puntos, una patada entre los postes). Otras palabras del juego: ¡CHISPA! (habilidad de un solo uso), ¡KO! y ¡ROBO!. Pasa el cursor o toca las palabras subrayadas para ver el glosario.

## Lo que hay

- **48 clubes en cuatro países elementales** (Pedravelo, Piraforte, Altonido y Talasa), **720 atletas de nueve pueblos**, con apodos que se ganan con grandes temporadas.
- **Partido en directo a pantalla completa**: marcador, reloj, posesión, inercia, el campo, las últimas cinco jugadas, dos comentaristas y llamadas con el retrato del protagonista en cada gran jugada. Velocidad 1×/2×/4×, «Ir al final» y marcador oculto hasta el saque inicial. Al terminar: probabilidad de victoria, jugada del partido, declaraciones, estadísticas, jugadores y jugadas.
- **Partidos igualados**: los equipos que pierden por mucho arriesgan y los que ganan por mucho protegen la ventaja. Alrededor de un tercio de los partidos se decide por 6 puntos o menos, y uno de cada diez por 20 o más.
- **Una crónica viva**: más de 70 plantillas de noticias con datos reales, personajes recurrentes (El Comisionado, el Viejo Grimbaldo, la Dra. Plumilla y las mascotas), derbis, rachas, récords, dinastías, sequías y eventos raros (tormentas de la Grieta, dragones, huelgas de árbitros goblins) con efectos reales.
- **Atletas, Clubes, Estadísticas e Historia** con trayectorias, palmarés, cara a cara con el rival, récords y el Salón de las Leyendas.
- **Guardado automático** en IndexedDB, exportación e importación en JSON, y protección si otra pestaña escribe a la vez.

## Novedades de la v0.7

- **Sonido**, todo sintetizado con Web Audio, sin archivos de audio: silbatos, público que murmura y ruge, tambores en las BRECHAS, campana en los PORTAZOS, gong y acorde en las Definitivas, y fanfarrias en las Finales, los trofeos y la Gala. El público baja bajo los momentos grandes.
- Botón de silencio en el partido en directo, y en **Ajustes → Sonido** un volumen por grupo (General, Jugadas, Público, Fanfarrias, Botones), con botón de prueba. Se guarda solo en este navegador.
- El audio arranca con el primer toque o tecla, como exigen los navegadores.
- **Feedback por niveles** en el partido: las jugadas pequeñas solo van a la crónica, las medianas salen en una tarjeta lateral, las BRECHAS y los tantos decisivos del final en la tarjeta grande con destello, y la Definitiva ocupa la pantalla con una pausa breve y temblor. En móvil ningún aviso tapa el campo: van debajo.
- Anillo de rareza en el campo para Legendarios (dorado) y Generacionales (carmesí, discontinuo).
- Los comentaristas no repiten frases dentro de un partido y tienen más repertorio.
- **Ajustes → Pantalla**: reducir movimiento (sin temblores ni pausas) y reducir destellos (tinte suave). Por defecto siguen la preferencia del sistema.
- **Celebraciones**: confeti de los colores del club y un foco de luz sobre cada campeón en las Finales Nacionales y la Gran Final; confeti en cada premio de la Gala. El marcador final y las cifras de los premios cuentan hacia arriba. Un récord batido lleva el sello «¡RÉCORD!» en la noticia y en la ficha del atleta. Con «reducir movimiento» no hay confeti ni animaciones.
- **Historias con memoria**: la ficha del atleta tiene una **Vida de…** temporada a temporada (debut, fichajes, títulos, premios, récords, lesiones graves, apodo, Definitivas decisivas, linaje, enemistades, retirada y Salón de la Fama). El club tiene un gráfico de su posición por temporada con los títulos marcados. Hay **linajes** (algunos novatos son hijos o nietos de leyendas retiradas de su raza y llevan su apellido; si triunfan, la saga tiene historia propia), **enemigos íntimos** (dos atletas que se derriban o se roban el balón una y otra vez), **aniversarios** («Hace diez años…») y un **Salón de la Fama** con votación: hace falta un 75 % y los electores dejan citas. Todo se decide con la semilla del mundo, sin tocar los dados de la simulación.
- **Navegación limpia**: una sola barra arriba con la temporada, lo próximo, Ajustes y los botones. El calendario y la tira de fases están ahora en Torneos. En las pantallas de evento el botón principal se queda a la vista, sin pliegue central. En móvil la Crónica abre con las noticias, las cintas del menú son más bajas y ningún texto con información baja de 16 px. El cambio de página dura 240 ms.
- **El Más Allá**: muy rara vez (de media, algo más de uno cada dos temporadas; nunca más de dos) una lesión grave resulta ser una marcha: el atleta «abandona este plano de existencia» en pleno partido, con su momento grande en el directo y su noticia en la Crónica (que recuerda a su enemigo íntimo y a sus herederos). Algunos vuelven entre dos y cinco temporadas después como **«el Retornado»**: mismo nombre e historia, menos cuerpo, más arcano y una habilidad nueva; su club de origen tiene prioridad. La pretemporada y la Vida de… lo cuentan, temporadas en el Más Allá incluidas.
- **Eventos a mitad de liga**, sin alargar la temporada: la **Jornada de Estrellas** (semana 11: la afición vota a las 12 estrellas de cada país, dos partidos de exhibición entre selecciones que se juegan como las finales y un Concurso de Portazos; la exhibición no toca las estadísticas ni lesiona a nadie), el **cierre de mercado** (semana 15: de 2 a 4 fichajes de los aspirantes al título, con noticia y reacción de la afición que vende) y una **jornada maldita** (entre la 17 y la 20: Luna de Sangre con más lesiones, huelga general de árbitros con muchas más faltas o Marea de la Grieta con una Chispa más por equipo). Salen en la barra de fases y «Simular hasta el próximo evento» se detiene en ellos.
- **Partidas guardadas**: en Ajustes, además del autoguardado, hay **tres ranuras** con nombre que muestran temporada, semana, campeón del mundo y fecha; se guardan, sobrescriben, cargan y borran desde ahí. Cada guardado se escribe primero en una copia temporal y solo sustituye a la anterior cuando ha terminado; la anterior queda como respaldo y se carga sola (con aviso) si la principal está dañada. Las partidas de la v0.6 se migran al cargarlas (se les planifica la jornada maldita de la temporada en curso) y una partida de una versión más nueva se rechaza en vez de cargarse a medias.
- **Tamaño de texto** de 100 % a 150 % en **Ajustes → Pantalla**, junto a reducir movimiento y reducir destellos.
- **Documento de diseño**: `docs/GDD.md` resume el juego en una página (pilares, bucle, índice de funcionalidades y decisiones), y `docs/features/<funcionalidad>/design.md` recoge las reglas y los números de simulación, estrellas, habilidades, eventos, crónica, sonido, feedback y guardado. Se comprueban con `python3 .claude/skills/game-docs/scripts/check_docs.py docs`.
- El plan completo de la v0.7 está en `docs/prompts/v0.7.md`, y los skills de desarrollo de juegos en `.claude/skills/`.

## Novedades de la v0.6

- **Las estrellas deciden**: los Legendarios y Generacionales tocan más balón, el mejor titular cuenta doble en la fuerza del equipo, dan un aura de temple en los momentos clave y crecen más rápido. Los clubes con una estrella titular llegan a la final nacional unas 2,5–3 veces más que el resto, pero los favoritos siguen perdiendo casi un tercio de las eliminatorias. Contra las dinastías, tras ganar el título nacional, un club rico del país ficha a la figura del campeón.
- **Habilidades por rareza**: Básicas (Común y Profesional), Avanzadas (Élite y Épico) y siete **Definitivas** nuevas, solo para Legendarios y Generacionales: Último Aliento, Carrera Infinita, Lanza del Cielo, Mano del Destino, Muro Eterno, Rugido de la Grieta y Furia Ancestral. Tienen carga propia, solo saltan en momentos clave, paran la repetición con un callout casi a pantalla completa y deciden alrededor de un 12 % de los partidos igualados.
- **El fondo del retrato muestra la rareza**: pergamino, verde, azul, morado (Épico), dorado con rayos y carmesí con borde iridiscente, en todas partes.
- **Partido en móvil vertical**: una columna con scroll, el marcador fijo arriba y los controles al alcance del pulgar. El menú se desliza en pantallas estrechas.
- **Nombres**: todos los retratos pintados son masculinos, así que por ahora solo hay nombres masculinos (149 en total). Las partidas antiguas cambian los nombres retirados al cargarlas.
- **Clubes con personalidad**: estadio con apodo, mascota con carácter, cántico, año de fundación, leyenda fundacional y un **rasgo con efecto real** (Fortaleza, Cantera, Malditos en finales, Afición ruidosa, Sangre fría). Sus colores aparecen en el escudo, la clasificación, el marcador y las celebraciones. La ficha del club tiene estantería de trofeos, leyendas del club y una línea de temporadas.
- Herramientas de medida: `npx tsx scripts/stars.ts`, `scripts/ultimates.ts` y `scripts/margins.ts`.

## Guardado y partidas antiguas

El mundo se guarda en el navegador después de cada cambio. Si borras los datos del navegador o usas una ventana privada, puedes perderlo: **exporta una copia** desde Ajustes de vez en cuando.

Las partidas de versiones anteriores (el mundo de 80 clubes, o los mundos de 48 clubes con nombres en inglés) no se pueden cargar sin romperse. El juego lo detecta y muestra la pantalla «Esta crónica es de una versión antigua», con **Exportar** y **Empezar un mundo nuevo**.

Cada mundo es determinista: la misma semilla y las mismas decisiones dan siempre los mismos resultados.

## Rendimiento

La simulación y el guardado se ejecutan en un Web Worker, así que la página no se congela al jugar. El arte se sirve en WebP con miniaturas para listas, las texturas son imágenes pequeñas ya horneadas y la animación de pasar página es corta, opcional (Ajustes) y nunca se usa en pantallas táctiles ni con movimiento reducido.

## Archivos clave

- `src/engine.ts`: generador del mundo, motor de partidos, calendario, etapas que detienen el calendario, pronósticos y eventos del mundo.
- `src/chronicle.ts`: historias, récords, derbis, dinastías, sequías y apodos.
- `src/i18n/es.ts`: todo el texto de la interfaz. `src/i18n/es-mundo.ts`: nombres, clubes y frases del partido. `src/i18n/es-cronica.ts`: plantillas de noticias y personajes.
- `src/game/`: estado del mundo (`useWorld.ts`), el worker de simulación (`sim.worker.ts`, `simCore.ts`, `simClient.ts`), el siguiente paso (`nextStep.ts`), datos del partido (`matchday.ts`) y rutas.
- `src/screens/`: Crónica, Torneos, Partidos, Atletas, Clubes, Estadísticas, Historia, Ajustes, el evento (`Stage.tsx`) y el partido (`ContestFolio.tsx`).
- `src/audio/`: el sonido. `mix.ts` decide qué suena en cada momento, los grupos y los ajustes (lógica pura, con tests); `synth.ts` es el motor de Web Audio con una receta por sonido; `index.ts` es lo que usa la interfaz.
- `src/game/feedback.ts`: el nivel de cada momento del partido (pequeño, medio, grande, Definitiva) y qué feedback le toca, con las preferencias de accesibilidad aplicadas (lógica pura, con tests). `src/styles/feedback.css` lo pinta.
- `src/game/celebrate.ts`: la curva de los contadores y el confeti (lógica pura, con tests). `src/ui/Celebrate.tsx` y `src/styles/celebrate.css` lo pintan.
- `src/legacy.ts`: linajes, enemigos íntimos, aniversarios y la votación del Salón de la Fama, con los momentos que guarda cada atleta (`life`). `src/game/life.ts` construye la Vida de… y la línea del club (con tests). Textos en `src/i18n/es-legado.ts`.
- `src/midseason.ts`: la Jornada de Estrellas (selecciones con copias de los atletas, para que la exhibición no toque sus números), el cierre de mercado y la jornada maldita. Textos en `src/i18n/es-midseason.ts`.
- `src/beyond.ts`: las marchas al Más Allá (decididas con un hash, siempre a partir de una lesión de cinco semanas) y el regreso de los Retornados, con tests rápidos y uno completo de frecuencia.
- `src/styles/nav.css`: la barra única, las páginas de evento anchas y el suelo de 16 px en móvil. `src/ui/SeasonCalendar.tsx`: el calendario, ahora en Torneos.
- `src/art/registry.ts` y `src/art/raster/`: escudos y retratos. Las fuentes PNG están en `raster/crests` y `raster/portraits`; `node scripts/bake-art.cjs` genera las versiones WebP en `raster/web` y las texturas en `src/styles/tex` (necesita Chrome y `playwright-core`).
- `scripts/margins.ts` y `scripts/stories.ts`: informes de igualdad de los partidos y de variedad de la crónica.
- Pruebas: `src/engine.test.ts`, `src/stage.test.ts`, `src/storage.test.ts`, `src/art.test.ts`, `src/audio.test.ts` (rápidas) y `src/engine.slow.test.ts` (largas).
