// Every piece of interface text lives here. Spanish is the game's language.
// Jokes are written natively in Spanish, not translated.
import type { ShowcaseId } from '../types';

/** A deterministic pick, so the same event always shows the same line. */
export function line<T>(options: readonly T[], seed: number | string): T {
  const s = String(seed);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return options[h % options.length];
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export * from './es-mundo';
import { PAISES, ROL_ES, awardEs } from './es-mundo';
export const countryName = (region: number) => PAISES[region] ?? '?';
/** Short aliases used by the event screens. */
export const ROLE_ES = ROL_ES;
export const awardName = awardEs;

export const SHOWCASE_TITLE: Record<ShowcaseId, string> = {
  'national-finals': '¡FINALES NACIONALES!',
  'world-groups': '¡COPA DEL MUNDO!',
  'world-semis': '¡SEMIFINALES!',
  'grand-final': '¡LA GRAN FINAL!',
  'all-stars': '¡JORNADA DE ESTRELLAS!',
};

export const SHOWCASE_STAKE: Record<ShowcaseId, string> = {
  'national-finals': 'Cuatro países, cuatro coronas. Quien gane, se va a la Copa del Mundo.',
  'world-groups': 'Ocho clubes, dos grupos. Solo los dos primeros de cada grupo pasan a semifinales.',
  'world-semis': 'Cuatro supervivientes. Dos billetes para la Gran Final.',
  'grand-final': 'Un partido. Un trofeo. Una ciudad que no va a dormir esta noche.',
  'all-stars': 'La afición elige a los mejores de cada país. Dos partidos de exhibición, un concurso de portazos y ningún punto en juego. Bueno, el orgullo.',
};

const HYPE: Record<ShowcaseId, readonly string[]> = {
  'all-stars': [
    'Exhibición, dicen. Que se lo expliquen a los que llevan tres semanas sin dormir pensando en el portazo.',
    'Las estrellas juegan sin miedo a lesionarse: el seguro del Comisionado lo cubre todo menos la vergüenza.',
    'Rivales de toda la temporada en el mismo vestuario. Los utilleros han escondido los cuchillos de mantequilla.',
  ],
  'national-finals': [
    'Los médicos ya han pedido refuerzos. Y tiritas. Muchas tiritas.',
    'Se espera un lleno absoluto y, como mínimo, un graderío en llamas. El figurado, esperamos.',
    'Las apuestas están tan igualadas que hasta el árbitro ha apostado por los dos.',
  ],
  'world-groups': [
    'El mundo entero mira. Bueno, los que no están haciendo cola para el baño.',
    'Ocho escudos, dos grupos y una sola regla: no morder al árbitro antes del descanso.',
    'Los cuatro elementos, frente a frente. El Comisionado ya ha encargado extintores.',
  ],
  'world-semis': [
    'A partir de aquí, cada error se paga caro. Y en efectivo.',
    'Quedan cuatro. Mañana quedarán dos. Las cuentas son fáciles; los placajes, no.',
    'Los entrenadores juran tener un plan. Nadie les cree, pero queda bonito.',
  ],
  'grand-final': [
    'Esto no es un partido: es el partido. Que tiemble la Grieta.',
    'Dos ciudades contienen la respiración. Una de ellas va a necesitar pañuelos.',
    'El trofeo ha llegado escoltado por doce guardias y un dragón con cara de pocos amigos.',
  ],
};
export const hypeLine = (id: ShowcaseId, seed: number | string) => line(HYPE[id], seed);

const CHAMPION_JOKES = [
  'El capitán levanta el trofeo. El trofeo, por primera vez en su vida, se siente pequeño.',
  'La ciudad decreta tres días de fiesta y uno más para encontrar al alcalde.',
  'El vestuario huele a gloria, a sudor y, misteriosamente, a sopa de ajo.',
  'Alguien ha intentado beber del trofeo. Era la copa equivocada. Era el casco del árbitro.',
  'Los aficionados han prometido no romper nada. Han roto la promesa primero.',
];
export const championJoke = (seed: number | string) => line(CHAMPION_JOKES, seed);

/** Acceptance speeches, one voice per trait. */
const ACCEPTANCE: Record<string, readonly string[]> = {
  'Relentless': ['«¿Ya se ha acabado la temporada? Yo podría seguir otra.»', '«Descansaré cuando me jubile. O quizá tampoco.»'],
  'Showboat': ['«Quiero darme las gracias a mí mismo, por ser tan increíble.»', '«Este premio llega tarde, pero me queda precioso.»'],
  'Ice-Cold': ['«Gracias.» (Y se fue. Eso fue todo.)', '«Era lo esperado. Siguiente pregunta.»'],
  'Undisciplined': ['«Perdón por llegar tarde. Y por la multa. Y por lo otro.»', '«¿Esto cuenta como falta? Porque ya lo he cogido.»'],
  'Fan Favorite': ['«¡Este premio es vuestro! Bueno, me lo quedo yo, pero es vuestro.»', '«A mi abuela, que lleva toda la temporada gritando desde la grada.»'],
  'Tactician': ['«Lo tenía todo previsto. Excepto este discurso.»', '«Ganamos en la pizarra mucho antes que en el campo.»'],
  'Hard-Nosed': ['«Me rompí la nariz tres veces. Mereció la pena dos.»', '«Aquí no se viene a hacer amigos. Pero gracias, amigos.»'],
  'Iron Will': ['«La Dra. Plumilla dijo que no podría jugar. La Dra. Plumilla se equivocó.»', '«El dolor es solo una opinión. Y no la comparto.»'],
  'Hot-Headed': ['«¡Este premio debería ser el doble de grande! ¿Quién lo ha medido?»', '«Lo acepto, pero que conste que el árbitro sigue sin caerme bien.»'],
  'Clutch Performer': ['«Me gusta cuando aprieta. Hoy, por ejemplo, me aprieta el traje.»', '«Los últimos minutos son mis favoritos. Los discursos, no tanto.»'],
  'Born Leader': ['«Esto es de todo el equipo. Sobre todo de los que me hicieron caso.»', '«Un líder no gana solo. Pero ayuda mucho que sea yo.»'],
  'Reckless': ['«No recuerdo la mitad de la temporada, pero me dicen que fue buenísima.»', '«¿Puedo subir al escenario de un salto? ¿No? Demasiado tarde.»'],
};
export const acceptanceQuote = (trait: string, seed: number | string) => line(ACCEPTANCE[trait] ?? ['«Gracias a todos. Y a nadie en particular.»'], seed);

const FAREWELLS = [
  'Se despide entre lágrimas, aplausos y un goblin con trompeta.',
  'Cuelga las botas. Las botas, agradecidas, piden jubilarse también.',
  'Promete visitar el estadio. Los porteros prometen reconocerle.',
  'Se retira a una granja. Las gallinas ya han pedido protección.',
  'Deja el campo con la cabeza alta y las rodillas, bastante más bajas.',
  'Su taquilla se subastará. La puja inicial: un calcetín y dos dientes.',
  'Dice que se va a dedicar a la poesía. Los críticos ya tiemblan.',
  'El club retira su dorsal. Y su silla. Y, por si acaso, su taza.',
  'Se despide con un discurso de cuarenta minutos. Los primeros treinta, sobre sí.',
  'Abrirá una taberna junto al estadio. La primera ronda la pagan los rivales.',
];
/** Farewell lines go in order, so a list of retirements never repeats one until all are used. */
export const farewellLine = (index: number) => FAREWELLS[((index % FAREWELLS.length) + FAREWELLS.length) % FAREWELLS.length];

export const ES = {
  appName: 'Riftball',
  appSub: 'la Crónica del Mundo',
  slots: {
    title: 'Partidas guardadas',
    intro: 'El autoguardado sigue tu partida en cada cambio. Además tienes tres ranuras para guardar copias con nombre y volver a ellas cuando quieras.',
    auto: 'Autoguardado',
    autoNote: 'la partida que estás jugando',
    empty: 'Vacía',
    defaultName: (key: string) => `Partida ${key.slice(-1)}`,
    meta: (season: number, week: number, champion: string) => `Temporada ${season} · semana ${week} · campeón del mundo: ${champion}`,
    savedAt: (when: string) => `guardada el ${when}`,
    nameLabel: (n: number) => `Nombre para la ranura ${n}`,
    save: 'Guardar aquí',
    overwrite: 'Sobrescribir',
    load: 'Cargar',
    remove: 'Borrar',
    atomic: 'Cada guardado se escribe primero en una copia temporal y solo sustituye a la anterior cuando ha terminado; si algo falla a medias, se conserva la anterior.',
  },
  notice: {
    stageBlocked: 'Primero hay que terminar el evento en curso.',
    failed: (msg: string) => `El escriba ha tropezado con la pluma${msg ? `: ${msg}` : '.'}`,
    refreshed: 'Se ha cargado la copia más reciente de la crónica.',
    archiveClosed: 'El archivo no se abre. Inténtalo de nuevo en un momento.',
    newWorld: 'Se ha fundado un mundo nuevo. Los árbitros ya están nerviosos.',
    clearFailed: 'No se pudo borrar el almacenamiento del navegador; la crónica anterior sigue ahí.',
    imported: 'La crónica importada ya forma parte del libro.',
    importUnreadable: 'Ese archivo no parece una crónica de Riftball.',
    recovered: 'La última copia guardada estaba dañada: se ha cargado la anterior, que sí estaba entera.',
    slotSaved: (name: string) => `Guardada en la ranura «${name}».`,
    slotLoaded: 'Partida cargada. A partir de ahora se autoguarda como la actual.',
    slotFailed: 'No se pudo escribir en el archivo del navegador. La partida sigue intacta.',
    slotUnreadable: 'Esa ranura está vacía o no se puede leer.',
  },
  confirm: {
    newWorld: '¿Quemar esta crónica y fundar un mundo completamente nuevo? La partida guardada en este navegador se borrará. Expórtala antes si quieres conservarla.',
    importReplace: '¿Sustituir el mundo actual por la crónica importada?',
    slotLoad: '¿Cargar esta partida? Sustituirá a la que estás jugando (guárdala antes en otra ranura si quieres conservarla).',
    slotDelete: '¿Borrar esta ranura? No se puede deshacer.',
    legacyFresh: '¿Empezar un mundo nuevo? La crónica antigua se borrará de este navegador. Si quieres conservarla, expórtala primero.',
  },
  legacy: {
    title: 'Esta crónica es de una versión antigua',
    body: 'Tu partida guardada pertenece a una versión anterior de Riftball, con otros nombres, otros clubes o las dos cosas. No se puede cargar sin romperse, así que no vamos a intentarlo a medias.',
    hint: 'Puedes exportarla para guardarla como recuerdo y empezar un mundo nuevo.',
    export: 'Exportar',
    fresh: 'Empezar un mundo nuevo',
    importRejected: 'Esta crónica es de una versión antigua y no se puede importar. Empieza un mundo nuevo.',
  },
  bar: {
    label: 'Controles de la temporada',
    playWeek: (week: number) => `Jugar jornada ${week}`,
    playWeekSub: (n: number) => plural(n, 'partido', 'partidos'),
    toNationalFinals: 'Ir a las Finales Nacionales',
    toNationalFinalsSub: 'se juegan las semifinales nacionales',
    pending: (n: number) => `Quedan ${plural(n, 'partido', 'partidos')}`,
    pendingSub: 'juégalos para continuar',
    awardsPending: (n: number) => `Quedan ${plural(n, 'premio', 'premios')}`,
    awardsPendingSub: 'revélalos en la Gala',
    toWorldCup: 'Ir a la Copa del Mundo',
    toSemis: 'Ir a las Semifinales',
    toFinal: 'Ir a la Gran Final',
    toGala: 'Ver la Gala',
    toMarket: 'Ir al mercado',
    openMarket: 'Abrir el mercado',
    openMarketSub: 'jubilaciones, fichajes y novatos',
    startSeason: (season: number) => `Empezar temporada ${season}`,
    continueSub: 'continuar',
    toEvent: 'Ir al evento',
    simulate: 'Simular hasta el próximo evento',
    simulateSub: (event: string) => `se detiene en: ${event}`,
    busyTitle: 'Los escribas están escribiendo',
    busyBody: 'Triunfos, tragedias y faltas de dudosísima legalidad pasan a tinta.',
    busyCount: (current: number, total: number) => `Semana ${current} de ${total}`,
  },
  allstars: {
    selection: (n: number) => `Selección · ${n} estrellas votadas por la afición`,
    mostVoted: (votes: number) => `El más votado · ${votes.toLocaleString('es-ES')} votos`,
    votesTitle: 'Votación de la afición',
    votesTotal: (n: number) => `${n.toLocaleString('es-ES')} votos repartidos entre cuarenta y ocho estrellas`,
    contestTitle: 'Concurso de Portazos',
    points: (n: number) => `${n.toLocaleString('es-ES', { maximumFractionDigits: 1 })} puntos`,
    mvp: (name: string) => `Mejor de la tarde: ${name}`,
    continueHint: 'La exhibición no suma puntos ni números. Con el botón de arriba se juega la jornada de liga y sigue la temporada.',
  },
  deadline: {
    title: 'Cierre de mercado',
    sub: (n: number) => `${n === 1 ? 'Un fichaje' : `${n} fichajes`} de última hora entre los que pelean por el título y los que venden.`,
    back: (name: string) => `A cambio: ${name}`,
    whatNow: 'Y ahora',
    note: 'Los fichados juegan con su nuevo club desde esta misma jornada. Al final de la temporada, su línea cuenta para el club donde la acaben.',
    continueHint: (week: number) => `Con el botón de arriba se juega la jornada ${week}.`,
  },
  midseason: {
    stars: 'Jornada de Estrellas',
    deadline: 'Cierre de mercado',
    cursed: 'Jornada maldita',
  },
  progress: ['Liga', 'Finales Nacionales', 'Copa del Mundo', 'Semifinales', 'Gran Final', 'Gala', 'Mercado', 'Pretemporada'] as const,
  stage: {
    navName: 'Evento',
    weekLabel: (season: number, week: number) => `Temporada ${season} · semana ${week}`,
    introGo: '¡Que empiece el espectáculo!',
    vs: 'contra',
    keyPlayer: 'Jugador clave',
    form: 'Racha',
    noForm: 'sin partidos',
    matchesTitle: 'Partidos',
    remaining: (n: number) => (n ? `Quedan ${plural(n, 'partido', 'partidos')} por jugar.` : 'Todos los partidos están jugados.'),
    watch: 'Ver partido',
    quick: 'Resultado rápido',
    quickAll: (n: number) => `Resultado rápido para ${n === 1 ? 'el que queda' : `los ${n} restantes`}`,
    replay: 'Ver repetición',
    group: (g: number) => `Grupo ${g === 0 ? 'A' : 'B'}`,
    resultsTitle: 'Resultados',
    advance: 'se clasifica',
    qualified: (names: string) => `Se clasifican: ${names}.`,
    toFinal: (names: string) => `A la Gran Final: ${names}.`,
    championOf: (country: string) => `Campeón de ${country}`,
    worldChampion: '¡CAMPEONES DEL MUNDO!',
    captain: 'Capitán',
    continue: 'Continuar',
    continueHint: 'Ya puedes continuar con el botón principal.',
  },
  gala: {
    title: 'Gala de premios',
    sub: (season: number) => `Temporada ${season}. Smoking obligatorio; armadura, opcional.`,
    reveal: (k: number, n: number) => `Revelar siguiente premio (${k} de ${n})`,
    allRevealed: 'Todos los premios han sido entregados. ¡Que pase el siguiente!',
    record: 'Récord batido',
    recordLine: (stat: string, value: number, scope: 'season' | 'career') => `${value} ${stat} ${scope === 'season' ? 'en una temporada' : 'en su carrera'}`,
    nothing: 'Esta temporada no hubo premios que entregar.',
    games: (n: number) => plural(n, 'partido', 'partidos'),
    stat: {
      breaches: 'brechas', tackles: 'placajes', interceptions: 'robos', knockouts: 'KO', passingYards: 'm de pase', rushingYards: 'm de carrera', blocks: 'bloqueos', assists: 'asistencias',
    } as Record<string, string>,
  },
  market: {
    title: 'El mercado',
    body: 'La temporada ha terminado. Las jubilaciones, los fichajes y los novatos están a punto de llegar.',
  },
  preseason: {
    title: 'Pretemporada',
    sub: (season: number) => `Así queda el mundo antes de la temporada ${season}.`,
    retired: 'Se retiran',
    transfers: 'Fichajes',
    rookies: 'Novatos a seguir',
    noneRetired: 'Nadie se retira este año. Las mecedoras esperarán.',
    moved: (from: string, to: string) => `de ${from} a ${to}`,
    career: (seasons: number, breaches: number) => `${plural(seasons, 'temporada', 'temporadas')}, ${plural(breaches, 'brecha', 'brechas')}`,
    potential: (n: number) => `potencial ${n}`,
    beyond: 'Al Más Allá',
    beyondNote: 'abandonó este plano de existencia en pleno partido',
    revenants: 'Vuelven del Más Allá',
    revenantNote: (seasons: number) => `«el Retornado», tras ${plural(seasons, 'temporada', 'temporadas')} al otro lado`,
  },
  newSeason: {
    title: '¡Nueva temporada!',
    body: (season: number) => `Arranca la temporada ${season}. Cuarenta y ocho clubes, cuatro países y una sola Copa del Mundo.`,
    go: '¡A jugar!',
  },

  /* ---------------------------------------------------------------- shell */
  common: {
    skip: 'Saltar al contenido',
    back: 'Volver',
    tornPage: 'Página arrancada',
    vs: 'vs.',
    season: (n: number) => `Temporada ${n}`,
    seasonWeek: (season: number, week: number) => `Temporada ${season}, semana ${week}`,
    week: (n: number) => `semana ${n}`,
    pts: 'pts',
    retired: 'retirado',
    injuredWeeks: (n: number) => `lesionado ${n} sem.`,
    fit: 'en forma',
    lostClub: 'un club desaparecido',
    lostAthlete: 'un atleta perdido en la historia',
    noForm: 'sin partidos aún',
    formLabel: (letters: string) => `Racha reciente: ${letters}`,
    more: (n: number) => `Mostrar ${n} más`,
    allCountries: 'Todos los países',
    allRoles: 'Todas las posiciones',
    all: 'Todos',
    country: 'País',
    position: 'Posición',
    noticeLabel: 'Aviso',
    close: 'Cerrar',
    closeNotice: 'Cerrar aviso',
  },
  nav: {
    label: 'Secciones',
    chronicle: 'Crónica',
    tourneys: 'Torneos',
    athletes: 'Atletas',
    clubs: 'Clubes',
    stats: 'Estadísticas',
    history: 'Historia',
    settings: 'Ajustes',
  },
  save: {
    loading: 'Abriendo el archivo', saving: 'Guardando…', saved: 'Guardado', new: 'Crónica nueva',
    unavailable: 'No se puede guardar', conflict: 'Bloqueado por otra pestaña',
  } as Record<string, string>,
  conflict: {
    body: 'Otra pestaña ha escrito en esta crónica.',
    detail: 'Hemos parado aquí para no sobrescribir nada.',
    refresh: 'Cargar la copia más reciente',
  },
  headband: {
    title: 'Calendario de la temporada',
    when: (season: number, stage: string) => `Temporada ${season} · ${stage}`,
    round: (week: number) => `Jornada ${week}`,
    calendar: (week: number, stage: string) => `Semana ${week} de 30, ${stage}`,
    weekTitle: (week: number) => `Semana ${week}`,
    keyLeague: 'Ligas nacionales',
    keyFinals: 'Finales y Copa del Mundo',
    keyMidseason: 'Eventos de mitad de liga',
    keyWinter: 'Gala, mercado y pretemporada',
  },
  loading: 'Abriendo la crónica…',
  phase: {
    league: 'Liga',
    'regional-semi': 'Semifinal nacional',
    'regional-final': 'Final nacional',
    'world-group': 'Copa del Mundo · grupos',
    'world-semi': 'Semifinal de la Copa del Mundo',
    'grand-final': 'La Gran Final',
    allstar: 'Jornada de Estrellas',
  } as Record<string, string>,
  stageName: (week: number) => week === 11 ? 'Liga nacional · Jornada de Estrellas' : week === 15 ? 'Liga nacional · cierre de mercado' : week <= 22 ? 'Liga nacional' : week === 23 ? 'Semifinales nacionales' : week === 24 ? 'Finales nacionales' : week === 25 ? 'Copa del Mundo · grupos' : week === 26 ? 'Semifinales mundiales' : week === 27 ? 'La Gran Final' : week === 28 ? 'Gala de premios' : week === 29 ? 'Mercado' : 'Pretemporada',

  /* ---------------------------------------------------------------- the words of a match (glossary) */
  term: {
    breach: '¡BRECHA!', gate: '¡PORTAZO!', aftershock: '¡RÉPLICA!', spark: '¡CHISPA!', knockout: '¡KO!', interception: '¡ROBO!',
    fumble: '¡BALÓN SUELTO!', bigplay: '¡JUGADÓN!', injury: 'Lesión', whistle: 'Pitido', penalty: '¡FALTA!', miss: 'Portazo fallado', ultimate: '¡DEFINITIVA!',
  } as Record<string, string>,
  /** Calm versions of the glossary words for lists and tables. */
  termPlain: {
    breach: 'Brecha', gate: 'Portazo', aftershock: 'Réplica', spark: 'Chispa', knockout: 'KO', interception: 'Robo',
    fumble: 'Balón suelto', bigplay: 'Jugadón', injury: 'Lesión', whistle: 'Pitido', penalty: 'Falta', miss: 'Portazo fallado', ultimate: 'Definitiva',
  } as Record<string, string>,

  /* ---------------------------------------------------------------- Crónica */
  chronicle: {
    title: 'La Crónica',
    sub: (season: number, stage: string) => `Temporada ${season}, ${stage.toLowerCase()}. Nacen héroes, caen imperios y a alguien le dan un empujón.`,
    dateline: (season: number, week: number) => `Escrito en la temporada ${season}, semana ${week}`,
    blank: 'La primera página está en blanco. Juega la primera jornada para empezar a escribirla.',
    lastWeek: 'La última jornada',
    lastWeekNote: (week: number) => `Los resultados más llamativos de la semana ${week}.`,
    noGames: 'Aún no se ha jugado ningún partido esta temporada.',
    news: 'Noticias del mundo',
    noNews: 'No hay más noticias. Los heraldos están descansando la voz.',
    kind: { result: 'resultado', milestone: 'hito', injury: 'lesión', championship: 'título', transfer: 'fichaje', prospect: 'promesa', scandal: 'escándalo', roundup: 'proclama' } as Record<string, string>,
    badge: { DROUGHT: 'sequía', DYNASTY: 'dinastía', RECORD: 'récord', RIVALRY: 'derbi', UPSET: 'sorpresa', PRODIGY: 'promesa', 'LAST DANCE': 'último baile', LINEAGE: 'linaje', NEMESIS: 'enemigos íntimos', ANNIVERSARY: 'aniversario', 'HALL OF FAME': 'Salón de la Fama', BEYOND: 'Más Allá', REVENANT: 'el Retornado' } as Record<string, string>,
    top: 'Los mejores clubes',
    topNote: 'Los seis mejores de los cuatro países.',
    stars: 'Atletas a seguir',
    starsScorers: 'Máximos anotadores de brechas esta temporada.',
    starsRated: 'Los atletas con mejor valoración.',
    breaches: 'brechas',
    rating: 'valoración',
    footer: (clubs: number, athletes: string, games: string, champions: number) => `Fin de la crónica de esta semana. En estas páginas: ${clubs} clubes, ${athletes} atletas en activo, ${games} partidos jugados y ${champions === 0 ? 'ningún campeón del mundo todavía' : `${champions} ${champions === 1 ? 'campeón' : 'campeones'} del mundo`}.`,
    openMatch: (h: string, a: string) => `Abrir el partido: ${h} contra ${a}`,
  },
  featured: {
    world: 'El partido que mira el mundo entero',
    week: 'El partido de la semana',
    next: 'El próximo gran partido',
    versus: 'contra',
    watch: 'Ver el partido',
    preview: 'Ver la previa',
  },

  /* ---------------------------------------------------------------- Torneos */
  tourneys: {
    title: 'Torneos',
    sub: 'Cuatro países elementales. Cuarenta y ocho clubes. Un único camino a la Copa del Mundo, pavimentado con los dientes de los que no lo consiguieron.',
    leagues: 'Ligas nacionales',
    countryTabs: 'País',
    leagueChoice: 'Liga nacional',
    twelveClubs: 'Doce clubes',
    leagueNote: (season: number) => `Temporada ${season} · veintidós jornadas, ida y vuelta`,
    th: { rank: '#', club: 'Club', p: 'PJ', w: 'G', d: 'E', l: 'P', pf: 'A favor', pa: 'En contra', diff: '±', pts: 'Pts', form: 'Racha' },
    keyPlayoff: 'Los cuatro primeros juegan las semifinales nacionales',
    weekGames: 'Partidos de la semana',
    weekGamesNote: (country: string, week: number) => `${country}, semana ${week}`,
    noLeagueGames: (country: string, late: boolean) => `Esta semana no hay partidos de liga en ${country}.${late ? ' Es el turno de las eliminatorias.' : ''}`,
    playoffs: 'Fase final nacional',
    playoffsNote: (country: string) => `Las semanas 23 y 24 deciden el campeón de ${country}.`,
    noPlayoffs: 'El cuadro se sortea cuando termina la jornada 22.',
    champions: (country: string) => `Campeones de ${country}`,
    noChampions: 'Este país aún no ha coronado a su primer campeón.',
    allMatches: 'Todos los partidos y el archivo',
    watch: 'Ver',
    quick: 'Resultado rápido',
    worldCup: 'La Copa del Mundo',
    worldCupNote: 'Cuatro campeones nacionales y cuatro invitados se miden entre las semanas 25 y 27. Uno se corona campeón del mundo; el resto, con bolsas de hielo.',
    projectedNote: 'Hasta que se decidan las ligas, los heraldos apuntan a lápiz el cuadro tal y como está hoy.',
    groupsRound: 'Copa del Mundo · grupos · semana 25',
    semiRound: 'Semifinal · semana 26',
    finalRound: 'Gran Final · semana 27',
    awaitingHeralds: 'Esperando a los heraldos',
    awaitingGroups: 'Esperando a la fase de grupos',
    awaitingSemis: 'Esperando a las semifinales',
    reigning: 'Vigentes campeones del mundo',
    crowned: (season: number) => `coronados en la temporada ${season}`,
    noReigning: 'Ningún club ha llevado todavía la corona de la Gran Grieta.',
    noClub: 'todavía ningún club',
    qualified: 'Campeón nacional, clasificado',
    leading: 'Líder de la liga, aún sin clasificar',
    groupStandings: 'Clasificación de los grupos',
    group: (g: number) => `Grupo ${g === 0 ? 'A' : 'B'}`,
    groupNote: 'Los dos primeros de cada grupo pasan a semifinales.',
    projected: 'previsión · puntos actuales',
    projectedLabel: (a: string, b: string) => `Previsión: ${a} contra ${b}`,
  },

  /* ---------------------------------------------------------------- Partidos (the match list) */
  matches: {
    title: 'Partidos',
    sub: 'Aquí se juega, se sella y se repite cada partido. Los golpes son reales; los árbitros, asegurados.',
    thisWeek: (week: number) => `Partidos de la semana ${week}`,
    thisWeekNote: (season: number) => `Temporada ${season}. Se juegan con el botón principal.`,
    count: (n: number) => plural(n, 'partido', 'partidos'),
    moreLeague: (n: number) => `…y ${n} partidos de liga más en los cuatro países.`,
    none: 'Esta semana no hay partidos. Los atletas se recuperan, o lo fingen.',
    play: 'Jugar los partidos de esta semana',
    archive: 'El archivo de partidos',
    years: 'Temporadas',
    thisYear: 'Esta temporada',
    allYears: 'Todas las guardadas',
    competition: 'Competición',
    allCompetitions: 'Todas las competiciones',
    recorded: (n: number) => `${plural(n, 'partido registrado', 'partidos registrados')}`,
    noneFound: 'Ningún partido coincide. Las temporadas antiguas solo guardan completas sus finales.',
  },

  /* ---------------------------------------------------------------- Atletas */
  athletes: {
    title: 'Atletas',
    sub: (n: string) => `${n} atletas en activo de nueve pueblos. Toda leyenda empezó como el fichaje dudoso de alguna cantera.`,
    peoples: 'Pueblo',
    allPeoples: 'Todos los pueblos',
    count: (n: string) => `${n} atletas`,
    lore: {
      Human: 'versátiles, ambiciosos, a menudo con conmoción',
      Orc: 'fuertes, temibles, malos con los pases cortos',
      Elf: 'veloces y elegantes, insoportablemente',
      Dwarf: 'murallas resistentes con barba',
      Goblin: 'ágiles, astutos, a la altura de la rodilla',
      Troll: 'enormes, lentos, regeneran rencores',
      Lizardkin: 'rápidos y robustos, de sangre fría',
      Revenant: 'incansables, técnicamente fallecidos',
      Giantkin: 'corpulentos, de fuerza atronadora',
    } as Record<string, string>,
    search: 'Buscar por nombre, apodo, pueblo o club',
    searchHint: 'p. ej. Gorak, goblin, Puertocoral…',
    order: 'Ordenar por',
    sort: { rating: 'Valoración', potential: 'Potencial', level: 'Nivel', age: 'Juventud' },
    found: (n: number, s: string) => n === 0 ? 'Ningún atleta encaja con esa descripción.' : `${s} ${n === 1 ? 'atleta responde' : 'atletas responden'} a la llamada.`,
    ratingLabel: (n: number) => `Valoración ${n}`,
    line: (role: string, race: string, age: number) => `${role} ${race} · ${age} años`,
    more: (n: number) => `Mostrar ${n} atletas más`,
    tryAgain: 'Prueba con otro pueblo, posición o nombre.',
  },

  /* ---------------------------------------------------------------- Clubes */
  clubs: {
    title: 'Clubes',
    sub: 'Cuarenta y ocho escudos en cuatro países, unidos por un mismo talento: los destrozos.',
    tabs: 'País',
    ranked: (country: string) => `Ordenados por los puntos de esta temporada en ${country}.`,
    worldCrowns: (n: number) => `${n} ${n === 1 ? 'corona mundial' : 'coronas mundiales'}`,
  },

  /* ---------------------------------------------------------------- Estadísticas */
  stats: {
    title: 'Estadísticas',
    sub: 'Cada número de esta página se ganó en el campo. A diferencia de los árbitros, los números nunca mienten.',
    scope: 'Periodo',
    thisSeason: 'Esta temporada',
    careers: 'Carreras completas',
    metric: 'Estadística',
    withRetired: 'Incluir a los retirados',
    athletesBy: (label: string) => `Atletas por ${label.toLowerCase()}`,
    th: { rank: '#', athlete: 'Atleta', club: 'Club', gp: 'PJ', perGame: 'Por partido', wdl: 'G–E–P', pf: 'A favor', pa: 'En contra', diff: '±', crowns: 'Coronas' },
    none: 'Ningún atleta encaja con estos filtros.',
    clubsRanked: 'Clasificación de clubes',
    rankBy: 'Ordenar por',
    teamSort: { diff: 'Diferencia', pf: 'Ataque', pa: 'Defensa', win: '% victorias', titles: 'Coronas' },
    awards: 'Premios',
    awardsAll: 'Todos los premios de la historia.',
    awardsRecent: 'Premios de esta temporada y la anterior.',
    awardsWhen: 'Se entregan en la Gala, semana 28.',
    noAwards: 'Aún no hay premios. La Gala se celebra en la semana 28.',
    eras: 'Archivo de temporadas',
    erasNote: 'Se guardan hasta cuarenta temporadas terminadas: sus mejores anotadores y sus clubes.',
    year: 'Temporada',
    chooseYear: 'Elige una temporada terminada',
    noYears: 'Aún no hay temporadas terminadas',
    yearOption: (n: number) => `Temporada ${n}`,
    scorers: 'Anotadores de brechas',
    topClubs: 'Clubes',
    chooseHint: 'Elige una temporada terminada para comparar sus mejores atletas y clubes.',
    footnote: 'Los pases cuentan los completados; los metros, las carreras con éxito; los premios al mejor del partido se cuentan por partido.',
  },
  metric: {
    games: ['Partidos jugados', 'PJ'], breaches: ['Brechas', 'BR'], assists: ['Asistencias de brecha', 'AST'], distance: ['Metros recorridos', 'MET'],
    passes: ['Pases completados', 'PAS'], gates: ['Portazos', 'PTZ'], tackles: ['Placajes', 'PLA'], blocks: ['Bloqueos', 'BLQ'],
    interceptions: ['Robos', 'ROB'], knockouts: ['KO', 'KO'], injuries: ['Lesiones sufridas', 'LES'], mvp: ['Mejor del partido', 'MVP'],
    rushingYards: ['Metros de carrera', 'MC'], passingYards: ['Metros de pase', 'MP'],
    ultimates: ['Definitivas activadas', 'DEF'], decisive: ['Partidos decididos por su Definitiva', 'DEC'],
  } as Record<string, [string, string]>,

  /* ---------------------------------------------------------------- Historia */
  history: {
    title: 'Historia',
    sub: 'Pasarán los siglos; los récords seguirán ahí. Y, por desgracia, también el olor del vestuario.',
    champions: 'Campeones del mundo',
    championLine: 'se llevó la corona de la Gran Grieta',
    beating: 'tras ganar en la final a',
    noChampions: 'La primera página de la historia está en blanco. La Gran Final se juega en la semana 27.',
    records: 'El libro de récords',
    th: { record: 'Récord', holder: 'Plusmarquista', figure: 'Cifra' },
    careerGroup: 'En toda una carrera',
    seasonGroup: 'En una sola temporada',
    noRecords: 'Todavía no hay récords. Juega una temporada y el libro empieza a llenarse.',
    legends: 'Salón de las Leyendas',
    legendsNote: 'La leyenda no es lo mismo que el talento: coronas, grandes actuaciones, premios y récords dejan su huella.',
    allTime: 'Líderes históricos',
    seasonRecords: 'Récords de esta temporada',
    legacy: 'leyenda',
    boardsLabel: 'Clasificaciones del Salón de las Leyendas',
    retiredClub: 'Retirado',
    sagas: 'Historias que siguen abiertas',
    sagaKind: { drought: 'Una larga sequía', dynasty: 'Una dinastía', record: 'Un récord a la vista', rivalry: 'Un derbi', 'last-dance': 'Un último baile', prodigy: 'Una promesa', upset: 'Una gran sorpresa', heartbreak: 'Una decepción', lineage: 'Un linaje', nemesis: 'Unos enemigos íntimos' } as Record<string, string>,
    hall: 'Salón de la Fama',
    hallNote: (bar: number) => `Al retirarse, los grandes pasan por la votación de los electores. Hace falta un ${bar} % de los votos; los electores no tienen que explicar nada, pero lo explican.`,
    hallClass: (season: number) => `promoción de la temporada ${season}`,
    hallVotes: 'de los votos',
    hallEmpty: 'Nadie ha entrado todavía. Los electores afilan los lápices.',
    hallNearly: 'A las puertas',
    sagaUnnamed: 'los cronistas aún no saben cómo llamarla',
    since: (n: number) => `desde la temporada ${n}`,
    noSagas: 'Aún no hay historias abiertas. Los derbis, sequías y dinastías necesitan una o dos temporadas para fermentar.',
    boards: { breaches: 'Brechas', gates: 'Portazos', passingYards: 'Metros de pase', rushingYards: 'Metros de carrera', assists: 'Asistencias', blocks: 'Bloqueos', tackles: 'Placajes', interceptions: 'Robos', knockouts: 'KO', mvp: 'Mejor del partido' } as Record<string, string>,
  },

  /* ---------------------------------------------------------------- Ajustes */
  settings: {
    title: 'Ajustes',
    sub: 'Cómo se hace y se guarda este libro. Un mundo, cuarenta y ocho clubes y una cantidad alarmante de papeleo.',
    seed: 'Semilla del mundo',
    season: 'Temporada actual',
    week: 'Semana',
    weekOf: (n: number) => `${n} de 30`,
    games: 'Partidos jugados',
    active: 'Atletas en activo',
    retired: 'Atletas retirados',
    note: 'Esta crónica se guarda en el almacenamiento de tu navegador (IndexedDB) después de cada cambio. Si borras los datos del navegador, usas una ventana privada o cambias de dirección, puedes perderla: exporta una copia de vez en cuando. Cada mundo es determinista: la misma semilla y la misma historia dan siempre los mismos resultados.',
    keeping: 'Guardar el libro',
    exportTitle: 'Copiar la crónica a un archivo',
    exportBody: 'Descarga el mundo completo, con su historia y todos sus récords, en un archivo JSON.',
    exportButton: 'Exportar el mundo',
    importTitle: 'Cargar otra crónica',
    importBody: 'Sustituye este mundo por un archivo exportado de Riftball (versión 5 o posterior). Te pediremos confirmación.',
    importButton: 'Importar un mundo',
    burnTitle: 'Quemarlo todo y empezar de nuevo',
    burnBody: 'Borra la partida guardada y funda un mundo nuevo con otra semilla. Exporta antes si quieres conservar este.',
    burnButton: 'Fundar un mundo nuevo',
    open: 'Abrir los ajustes',
    display: 'Pantalla',
    pageTurn: 'Animación de pasar página',
    pageTurnNote: 'Más bonita, un poco más lenta. Desactívala si el equipo va justo.',
    pageTurnOff: 'Desactivada: tu dispositivo es táctil o pide movimiento reducido.',
    reduceMotion: 'Reducir movimiento (sin temblores ni pausas dramáticas)',
    reduceFlash: 'Reducir destellos (un tinte suave en vez de un fogonazo)',
    motionNote: 'Afecta a los grandes momentos del partido. Por defecto siguen la preferencia de tu sistema.',
    sound: 'Sonido',
    soundOn: 'Sonido activado',
    soundNote: 'Todo el sonido se genera en el momento: silbatos, público, tambores y fanfarrias. Se guarda solo en este navegador.',
    soundTest: 'Probar',
    textSize: 'Tamaño del texto',
    textSizeNote: 'Entre el 100 % y el 150 %. Se guarda en este navegador.',
    volumes: { master: 'General', sfx: 'Jugadas', crowd: 'Público', music: 'Fanfarrias', ui: 'Botones' } as Record<'master' | 'sfx' | 'crowd' | 'music' | 'ui', string>,
  },

  /* ---------------------------------------------------------------- an athlete's page */
  athlete: {
    missing: 'No hay ningún atleta con esa marca en la crónica.',
    toList: 'Volver a Atletas',
    portrait: (name: string) => `Retrato de ${name}`,
    rating: 'valoración',
    roleRaceAge: (role: string, race: string, age: number) => `${role} ${race}, ${age} años`,
    nowRetired: ', ya retirado',
    nowBeyond: ', ahora en el Más Allá',
    plays: 'Juega en ',
    played: 'Su último club: ',
    injured: (n: number) => `Lesionado: ${plural(n, 'semana', 'semanas')} más de baja.`,
    level: (n: number) => `Nivel ${n}`,
    xp: (xp: number, goal: number, next: number) => `${xp} de ${goal} de experiencia para el nivel ${next}`,
    trait: 'Rasgo.',
    tier: (tier: string) => `Habilidad ${tier.toLowerCase()}.`,
    ultimateStats: (uses: number, decided: number) => `Activada ${uses} ${uses === 1 ? 'vez' : 'veces'} en su carrera · ${decided} ${decided === 1 ? 'partido decidido' : 'partidos decididos'}.`,
    unknownEffect: 'Su efecto aún no está documentado.',
    facts: { seasons: 'Temporadas', crowns: 'Coronas mundiales', titles: 'Otros títulos', potential: 'Potencial' },
    honours: 'Palmarés',
    record: 'Récord',
    recordScope: (scope: 'season' | 'career', season: number) => scope === 'career' ? 'Carrera' : `Temporada ${season}`,
    mentions: 'En la Crónica',
    noMentions: (first: string) => `Los cronistas aún no han escrito sobre ${first}. Dale tiempo, o una falta espectacular.`,
    virtues: 'Atributos',
    groups: { body: 'Físico', craft: 'Técnica', mind: 'Cabeza' },
    ledger: 'Estadísticas',
    th: { stat: 'Estadística', season: 'Esta temporada', career: 'Carrera' },
  },

  /* ---------------------------------------------------------------- a club's page */
  club: {
    missing: 'No hay ningún club con esa marca en la crónica.',
    of: (country: string) => `de ${country}, en la liga nacional`,
    motto: 'Lema:',
    style: 'Juega al estilo',
    bars: { pass: 'Pase', aggression: 'Agresividad', tempo: 'Ritmo', gate: 'Portazos' },
    virtues: [['Poderío', 'fuerza del club en el campo'], ['Afición', 'tamaño de la hinchada'], ['Cantera', 'calidad de los jóvenes'], ['Arcas', 'oro para fichajes']] as const,
    honours: 'Palmarés',
    honourLine: (world: number, national: number) => `${world} ${world === 1 ? 'corona mundial' : 'coronas mundiales'} · ${national} ${national === 1 ? 'título nacional' : 'títulos nacionales'}`,
    worldChamps: 'Campeones del mundo',
    nationalChamps: (country: string) => `Campeones de ${country}`,
    emptyCabinet: 'La vitrina resuena. Tiene una acústica excelente.',
    feud: 'El gran rival',
    feudLine: (nick: string, heat: number, w: number, d: number, l: number) => `Temperatura del derbi: ${heat}. En sus duelos, ${nick} han ganado ${w}, empatado ${d} y perdido ${l}.`,
    sworn: 'Rival histórico de ',
    next: 'Próximo partido',
    recent: 'Últimos partidos',
    noGames: 'Aún no ha jugado ningún partido.',
    eight: 'Los ocho titulares',
    eightNote: (season: number) => `Elegidos por forma física y posición para la temporada ${season}.`,
    thisSeason: 'Esta temporada',
    figures: { record: 'Balance', pts: 'Puntos', pf: 'A favor', pa: 'En contra', won: 'Victorias', form: 'Racha' },
    roster: 'La plantilla completa',
    th: { athlete: 'Atleta', people: 'Pueblo', role: 'Posición', age: 'Edad', rating: 'Val.', state: 'Estado' },
    rosterNote: (country: string, n: number) => `${country} · ${plural(n, 'atleta', 'atletas')} en plantilla`,
    achievement: (name: string, motto: string) => `Escudo de ${name}. Lema: ${motto}`,
    arms: (name: string) => `Escudo de ${name}`,
  },

  /* ---------------------------------------------------------------- a match */
  contest: {
    missing: 'Este partido no está registrado. Las temporadas antiguas solo guardan completas sus finales.',
    missingClub: 'Uno de estos clubes ha desaparecido de la crónica.',
    controls: 'Controles de la repetición',
    fromStart: 'Desde el principio',
    back: 'Atrás',
    prev: 'Momento anterior',
    next: 'Siguiente',
    nextLabel: 'Momento siguiente',
    pause: 'Pausa',
    again: 'Ver otra vez',
    begin: 'Empezar el partido',
    playOn: 'Seguir',
    pace: 'Velocidad',
    balance: 'Dominio del partido',
    keys: 'Espacio: reproducir o pausar. Flechas: avanzar o retroceder momento a momento.',
    views: 'Vistas del partido',
    tabs: { contest: 'El partido', ledger: 'Estadísticas', drives: 'Jugadas' },
    logTitle: 'Crónica del partido',
    logEmpty: 'Todavía no hay nada escrito. Empieza el partido y el escriba anotará cada momento.',
    logCount: (n: number, total: number, following?: string) => `${n} de ${total} momentos escritos${following ? `, siguiendo a ${following}` : ''}.`,
    oneAthlete: 'un atleta',
    endWin: (name: string) => `Fin del partido. Gana ${name}.`,
    endDraw: 'Fin del partido. Reparto de puntos.',
    eights: 'Los ocho titulares',
    eightsNote: 'Elige a un atleta para seguir su hilo durante el partido; el resto se difumina.',
    home: 'local',
    away: 'visitante',
    sealed: 'El resultado está bajo sello',
    versus: 'contra',
    winner: (nick: string) => `Victoria de ${nick}`,
    draw: 'Empate',
    minute: (n: number) => `Minuto ${n}`,
    spoilerSafe: 'Repetición sin spoilers',
    notYet: 'Aún no se ha jugado',
    arenaBefore: 'El estadio antes del saque inicial',
    arenaAt: (kind: string, minute: number, text: string) => `${kind} en el minuto ${minute}: ${text}`,
    fullTime: 'Final',
    arenaNote: 'El campo muestra dónde ocurrió cada momento registrado; los atletas se colocan en formación alrededor del balón.',
    scrub: 'Recorrer el partido',
    beforeKickoff: 'antes del saque inicial',
    momentOf: (i: number, n: number) => `momento ${i} de ${n}`,
    spotlight: 'El foco',
    spotlightIdle: 'Cuando un atleta haga algo digno de un verso, aparecerá aquí.',
    spotlightWho: (kind: string, minute: number) => `${kind}, minuto ${minute}.`,
    spotlightOf: (role: string, race: string, club: string) => ` ${role} ${race} de ${club}`,
    sealedBody: 'Las estadísticas y las jugadas siguen selladas hasta que veas el partido entero o rompas el sello. La liga insiste en que es una norma antispoilers y no una excusa para vender más lacre.',
    breakSeal: 'Romper el sello',
    oldLedger: 'Estadísticas antiguas',
    oldLedgerNote: 'Este partido es anterior a las estadísticas completas. Solo se anotaron sus momentos destacados, y no nos inventamos los números que faltan.',
    officialLedger: 'Estadísticas oficiales',
    officialNote: 'Contadas a partir de cada acción del partido, no de los resúmenes.',
    rows: {
      points: 'Puntos', possessions: 'Posesiones', plays: 'Jugadas de ataque', firstDowns: 'Primeros intentos', yards: 'Metros totales', runs: 'Carreras', rushYards: 'Metros de carrera',
      passesCompleted: 'Pases completados', passAttempts: 'Pases intentados', passYards: 'Metros de pase', breaches: 'Brechas', gates: 'Portazos (anotados/intentados)', aftershocks: 'Réplicas',
      turnovers: 'Pérdidas', interceptions: 'Robos', fumbles: 'Balones perdidos', tackles: 'Placajes', blocks: 'Bloqueos', knockouts: 'KO', penalties: 'Faltas', sparks: 'Chispas usadas', subs: 'Cambios',
    },
    shone: 'Los que brillaron',
    roleOf: (role: string, club: string) => `${role} de ${club}`,
    impact: 'impacto',
    perfLine: (br: number, m: number, tkl: number, int: number) => `${br} br · ${m} m · ${tkl} pla · ${int} rob`,
    drivebook: 'Las jugadas',
    noDrives: 'Este partido antiguo es anterior al registro de posesiones. Sus momentos destacados siguen en la vista del partido.',
    drivesNote: (n: number, home: string, away: string) => `${n} posesiones. ${home} atacan hacia la derecha; ${away}, hacia la izquierda.`,
    driveFigs: (plays: number, yards: number, downs: number) => `${plays} jugadas · ${yards} m · ${downs} primeros intentos`,
    drive: { breach: 'Brecha', gate: 'Portazo', miss: 'Portazo fallado', interception: 'Robo', fumble: 'Balón perdido', downs: 'Frenados', end: 'Se acabó el tiempo', overtime: 'Prórroga' } as Record<string, string>,
    choose: 'Elige cómo entra este partido en la crónica. Los dos caminos usan el mismo motor y guardan las mismas estadísticas oficiales.',
    watch: 'Ver partido',
    quick: 'Resultado rápido',
    setFor: (week: number) => `Este partido se juega en la semana ${week}.`,
    figures: { strength: 'Fuerza', record: 'Balance', crowns: 'Coronas' },
    live: {
      label: 'Partido en directo',
      exit: 'Salir',
      exitLabel: 'Salir del partido',
      soundOn: 'Silenciar el sonido',
      soundOff: 'Activar el sonido',
      toEnd: 'Ir al final',
      hidden: '–',
      kickoff: 'Antes del saque',
      possession: (nick: string) => `Balón: ${nick}`,
      momentum: 'Inercia del partido',
      ticker: 'Últimas jugadas',
      tickerEmpty: 'Pulsa ▶ para empezar. El marcador está oculto hasta entonces.',
      speed: 'Velocidad',
      play: 'Reproducir',
      pause: 'Pausa',
    },
    post: {
      tabs: { summary: 'Resumen', stats: 'Estadísticas', players: 'Jugadores', plays: 'Jugadas' },
      again: 'Ver otra vez',
      allMoments: 'Todos los momentos',
    },
  },
  callout: {
    label: 'Gran jugada',
    ultimateLabel: 'Habilidad Definitiva',
    ultimateKicker: (rarity: string) => `¡DEFINITIVA! · ${rarity}`,
    score: (h: number, a: number) => `${h} – ${a}`,
  },

  /* ---------------------------------------------------------------- matchday: before, during, after */
  prematch: {
    title: 'Lo que hay en juego',
    table: (nick: string, pos: number, pts: number) => `${nick}: ${pos}.º con ${pts} puntos`,
    knockout: 'Eliminatoria: quien pierda, se va a casa.',
    exhibition: 'Exhibición: no hay puntos en juego, solo el orgullo de un país entero.',
    final: 'Final: el trofeo espera en el palco.',
    rivalry: (heat: number) => `Derbi de máxima rivalidad · temperatura ${heat}`,
    streak: (nick: string, n: number, kind: 'W' | 'L' | 'D') => kind === 'W' ? `${nick} llevan ${n} victorias seguidas` : kind === 'L' ? `${nick} encadenan ${n} derrotas` : `${nick} llevan ${n} empates seguidos`,
    duel: 'El duelo clave',
    duelVs: 'contra',
    prediction: 'Pronóstico',
    favourite: (nick: string, pct: number) => `${nick} parten como favoritos (${pct} %)`,
    tossUp: (pct: number) => `Moneda al aire: ${pct} % – ${100 - pct} %`,
  },
  predict: {
    title: 'Tu pronóstico',
    hint: 'Elige al ganador antes del partido y gana monedas de la Grieta. Apostar por el débil paga más.',
    pick: (nick: string) => `Gana ${nick}`,
    picked: (nick: string) => `Has apostado por ${nick}`,
    reward: (n: number) => `paga ${n} monedas`,
    won: (n: number) => `¡Acertaste! +${n} monedas`,
    lost: 'Fallaste. La Grieta se queda tus monedas imaginarias.',
    tally: (n: number) => `Monedas de la Grieta esta temporada: ${n}`,
    coins: (n: number) => `${n} monedas de la Grieta`,
  },
  post: {
    winProb: 'Probabilidad de victoria',
    winProbNote: (home: string) => `Línea arriba: ${home} gana. Línea abajo: gana el rival.`,
    playOfMatch: 'Jugada del partido',
    mvp: 'Mejor del partido',
    loserCoach: (nick: string) => `Entrenador de ${nick}`,
    decided: (name: string, ability: string) => `Partido decidido por la Definitiva de ${name}: ${ability}.`,
  },
  commentators: {
    grimbaldo: 'El Viejo Grimbaldo',
    ebano: 'La Profesora Ébano',
  },
  celebrate: {
    recordSeal: '¡RÉCORD!',
  },
  now: {
    label: 'Qué pasa ahora',
    now: 'Ahora',
    next: 'Próximo evento',
    week: (stage: string, week: number) => `${stage} · semana ${week}`,
    nextAt: (event: string, week: number) => `${event} (semana ${week})`,
    nextNow: (event: string) => `${event}: ¡ya está aquí!`,
    pending: 'Hay un evento esperándote.',
    nextShort: 'Próximo',
  },
  glossary: {
    label: 'Glosario',
    breach: '¡BRECHA! Llevar el balón a la zona de anotación rival. Vale 5 puntos.',
    aftershock: '¡RÉPLICA! Punto extra que se intenta justo después de una brecha. Vale 1.',
    gate: '¡PORTAZO! Patada entre los postes de hierro en el último intento. Vale 2. Cuanto más lejos, más falla.',
    spark: '¡CHISPA! Una habilidad especial de un solo uso. Cada equipo tiene dos cargas por partido.',
    knockout: '¡KO! Un placaje tan fuerte que el rival se queda mirando las estrellas. A veces acaba en lesión.',
    interception: '¡ROBO! La defensa se queda con un pase o arranca el balón. Cambio de posesión.',
    fumble: 'Balón suelto: el portador pierde el balón y lo recupera la defensa.',
    bigplay: 'Jugadón: una carrera o un pase de 25 metros o más.',
    penalty: 'Falta: salida en falso (5 metros atrás) o falta personal (10 metros para el rival).',
    miss: 'Portazo fallado: la patada no entra y el balón pasa al rival.',
    injury: 'Lesión: el atleta se pierde una o varias semanas.',
    rating: 'Valoración: lo bueno que es un atleta en su posición ahora mismo, de 1 a 99.',
    potential: 'Potencial: la valoración que puede alcanzar en su mejor momento.',
    rarity: 'Rareza: de Común a Generacional. Cuanto más rara, más techo y más leyenda.',
    level: 'Nivel: sube con la experiencia de los partidos y mejora un atributo.',
    legacy: 'Leyenda: títulos, premios, récords y grandes actuaciones a lo largo de una carrera.',
    momentum: 'Inercia: quién está dominando las últimas jugadas.',
    coins: 'Monedas de la Grieta: se ganan acertando pronósticos en los grandes eventos.',
  } as Record<string, string>,
  tour: {
    label: 'Primeros pasos',
    step: (i: number, n: number) => `Paso ${i} de ${n}`,
    next: 'Siguiente',
    done: '¡A jugar!',
    skip: 'Saltar',
    steps: [
      ['Bienvenida a Riftball', 'Un mundo de cuarenta y ocho clubes que se escribe solo. Tú pasas las páginas, eliges qué partidos ver y lees lo que pasa en la Crónica.'],
      ['El botón principal', 'Arriba tienes un único botón que dice exactamente qué pasará: «Jugar jornada 1», «Ir a las Finales Nacionales»… Al lado, «Simular hasta el próximo evento» adelanta la liga sin saltarse nada importante.'],
      ['Los grandes eventos', 'Las finales, la Copa del Mundo y la Gala de premios detienen el calendario hasta que juegas cada partido y ves cada premio. Puedes verlos en directo, pedir el resultado rápido y apostar monedas de la Grieta.'],
      ['Explora el mundo', 'Torneos, Atletas, Clubes, Estadísticas e Historia guardan cada dato. Pasa el cursor (o toca) las palabras subrayadas para ver qué significan. Ajustes está en el engranaje.'],
    ] as const,
  },
  beyond: {
    shout: '¡AL MÁS ALLÁ!',
  },
  life: {
    title: (name: string) => `Vida de ${name}`,
    debut: (club: string) => `Debuta con ${club}`,
    transfer: (club: string) => `Ficha por ${club}`,
    national: (country: string) => `Campeón de ${country}`,
    world: 'Campeón del mundo',
    record: (stat: string, n: number, career: boolean) => `Récord ${career ? 'histórico' : 'de una temporada'}: ${n} ${stat}`,
    injury: (weeks: number) => `Lesión grave: ${weeks} semanas fuera`,
    nickname: (nick: string) => `La grada le apoda «${nick}»`,
    decisive: (rival: string, knockout: boolean) => `Su Definitiva decide un partido${knockout ? ' de eliminatoria' : ''} contra ${rival}`,
    decisiveMany: (n: number, knockouts: number) => `Su Definitiva decide ${n} partidos${knockouts ? `, ${knockouts === n ? 'todos' : knockouts} de eliminatoria` : ''}`,
    lineage: (grand: boolean, ancestor: string) => `${grand ? 'Nieto' : 'Hijo'} de la leyenda ${ancestor}`,
    nemesis: (rival: string) => `Nace su enemistad con ${rival}`,
    retire: (seasons: number) => `Se retira tras ${seasons} temporadas`,
    beyond: (rival: string) => `Abandona este plano de existencia en pleno partido contra ${rival}`,
    beyondRest: 'Descansa en el Más Allá. Dicen que entrena.',
    beyondPlace: 'Más Allá',
    revenant: (club: string) => `Vuelve del Más Allá como «el Retornado» y firma por ${club}`,
    hall: (pct: number) => pct >= 75 ? `Entra en el Salón de la Fama (${pct} %)` : `Se queda a las puertas del Salón de la Fama (${pct} %)`,
    family: 'Familia',
    enemies: 'Enemigos íntimos',
    heirs: 'Herederos',
    quiet: 'Una temporada tranquila.',
  },
  timeline: {
    title: 'Trayectoria',
    current: 'esta temporada',
    line: (games: number, breaches: number, tackles: number, ints: number) => `${games} PJ · ${breaches} br · ${tackles} pla · ${ints} rob`,
    empty: 'Su primera temporada todavía se está escribiendo.',
    rating: (n: number) => `val. ${n}`,
  },
  h2h: {
    title: 'Cara a cara',
    none: 'Todavía no se han enfrentado en las temporadas guardadas.',
    mascot: 'La mascota opina',
  },
  clubPage: {
    stadium: 'Estadio',
    mascot: 'Mascota',
    mascotLine: (name: string, species: string, mood: string) => `${name}, ${species}. Carácter: ${mood}.`,
    founded: (year: number) => `Fundado en el año ${year} de la Grieta`,
    chant: 'Cántico',
    trait: 'Rasgo del club',
    style: 'Estilo de juego',
    trophies: 'Vitrina de trofeos',
    worldCup: 'Copa del Mundo',
    nationalCup: (country: string) => `Liga de ${country}`,
    legends: 'Leyendas del club',
    legendsNote: 'Los nombres más grandes que han vestido esta camiseta.',
    noLegends: 'La historia del club todavía se está escribiendo.',
    seasons: 'Temporada a temporada',
    seasonsNote: 'Posición en la liga nacional al final de cada temporada.',
    chartLabel: (n: number, best: number, titles: number) => `Posición en la liga en las últimas ${n} temporadas: mejor puesto ${best}.º, ${titles} ${titles === 1 ? 'título' : 'títulos'}.`,
    chartPoint: (season: number, pos: number, national: boolean, world: boolean) => `Temporada ${season}: ${pos}.º${world ? ' · campeón del mundo' : national ? ' · campeón nacional' : ''}`,
    chartKey: '★ campeón nacional · ♛ campeón del mundo. Arriba, mejor puesto.',
    noSeasons: 'Aún no ha terminado ninguna temporada.',
    position: (n: number) => `${n}.º`,
    legacy: (n: number) => `${n} de leyenda`,
    finalsLost: (n: number) => `${n} ${n === 1 ? 'final perdida' : 'finales perdidas'}`,
  },
  crowd: 'La grada canta',
  shelf: {
    title: 'Vitrina de premios individuales',
    none: 'Ningún atleta del club ha ganado un premio individual todavía.',
  },
} as const;

/* ------------------------------------------------------------ voices: MVPs, coaches, commentators */

/** After the match, the MVP speaks in the voice of their trait. */
const MVP_QUOTES: Record<string, readonly string[]> = {
  'Hot-Headed': ['«El árbitro estaba ciego. Ganamos a pesar de él, que conste.»', '«¿Mejor del partido? Habría sido el doble sin ese árbitro.»'],
  'Showboat': ['«Hoy la gente ha venido a verme a mí. Y lo entiendo.»', '«Yo, yo y, cuando hizo falta, yo.»'],
  'Ice-Cold': ['«Partido correcto.»', '«Hicimos lo que había que hacer. Nada más.»'],
  'Relentless': ['«Podría jugar otro ahora mismo. ¿Alguien se apunta?»', '«Cansado no; con ganas de más.»'],
  'Undisciplined': ['«Lo de la falta no fue para tanto. Lo de las otras tres, puede.»', '«Sí, me adelanté. Pero luego llegué antes que nadie.»'],
  'Fan Favorite': ['«¡Esto es para la grada! ¡Os quiero! ¡Os quiero a todos!»', '«Sin vuestros gritos no habría podido. Bueno, sí, pero peor.»'],
  'Tactician': ['«El plan funcionó en un 87 %. El 13 % restante lo estudiaremos.»', '«Leímos sus jugadas como un libro. Un libro aburrido.»'],
  'Hard-Nosed': ['«Me han dado por todas partes. Perfecto, así me gusta.»', '«Si duele, es que funciona.»'],
  'Iron Will': ['«La Dra. Plumilla me dijo que parara. No la escuché. Otra vez.»', '«Un golpe más, un paso más.»'],
  'Clutch Performer': ['«Los últimos minutos son míos. Siempre lo han sido.»', '«Cuando aprieta, yo aprieto más.»'],
  'Born Leader': ['«El mérito es del equipo. Del equipo que yo dirijo, eso sí.»', '«Hoy todos han jugado como yo les pedí.»'],
  'Reckless': ['«No recuerdo el segundo tiempo, pero me cuentan que estuve enorme.»', '«¿Que si me dolió? Pregúntale al otro.»'],
};
export const mvpQuote = (trait: string, seed: number | string) => line(MVP_QUOTES[trait] ?? ['«Hemos ganado y ya está.»'], seed);

/** The losing coach, by how badly it went. */
const COACH_QUOTES = {
  close: ['«Un detalle. Nos ha faltado un detalle. Y un portazo.»', '«Hemos merecido más. Lo dice el marcador, si lo miras de lado.»', '«Duele, pero la grada se va orgullosa. Y afónica.»'],
  clear: ['«Hoy no era nuestro día. Mañana tampoco pinta bien.»', '«Vamos a revisar el vídeo. Si lo aguantamos.»', '«Hemos aprendido mucho. Sobre todo a perder.»'],
  rout: ['«No quiero hablar del partido. Ni de nada. Gracias.»', '«Mis jugadores necesitan descanso. Y un abrazo. Y otro deporte.»', '«El Comisionado ha anunciado una revisión de seguridad. Por mí, que revise todo.»'],
};
export const coachQuote = (margin: number, seed: number | string) => line(margin <= 6 ? COACH_QUOTES.close : margin >= 20 ? COACH_QUOTES.rout : COACH_QUOTES.clear, seed);

/** Two voices in the booth: Grimbaldo loves his homeland, Ébano loves numbers. */
export const GRIMBALDO_HOME = 0;
const GRIMBALDO = {
  happy: ['¡ESO ES PEDRAVELO, SEÑORES! ¡ROCA Y CORAZÓN!', '¡Lo sabía! ¡Lo dije en mil novecientos…! Bueno, lo dije.', '¡Que alguien me traiga un pañuelo, que lloro de orgullo!', '¡Mi abuelo se levantaría de la tumba para aplaudir eso!', '¡Así se juega en la tierra buena! ¡Toma nota, Ébano!', '¡Lo he gritado tan fuerte que me ha oído mi pueblo entero!'],
  sour: ['Bah. Suerte. Pura suerte de forastero.', 'En mis tiempos eso era falta. Y en los de mi abuelo, cárcel.', 'Muy bonito, muy bonito… para quien le guste lo bonito.', 'Eso lo hace mi sobrina con los ojos cerrados. Y mi sobrina es una cabra.', 'Que lo revise el árbitro. Y luego otro árbitro.', 'No pienso aplaudir. Bueno, un poquito. No.'],
  neutral: ['¡Qué jugada! Aunque en Pedravelo la habríamos hecho mejor.', 'Interesante. Muy interesante. ¿Ha terminado ya?', '¡Esto sí es Riftball! Casi tanto como el de antes.', 'Correcto. Ni frío ni caliente. Como la sopa de la cabina.', 'Bien, bien. Despiértenme cuando juegue alguien de Pedravelo.', 'He visto mejores. También peores. Sobre todo peores.'],
};
const EBANO: Record<string, readonly string[]> = {
  breach: ['Brecha número {n} del partido. Marcador: {s}.', 'Cinco puntos en el minuto {m}. Estadísticamente, previsible.', 'La defensa ha cedido. Lo dejo por escrito.', 'Brecha. El público hace ruido; yo hago números.'],
  gate: ['Portazo: dos puntos. El porcentaje de acierto sube.', 'Minuto {m}, dos puntos. Eficaz, no bonito.', 'Portazo. Puntos pequeños, deudas grandes.', 'Dos más al casillero. Marcador: {s}.'],
  aftershock: ['Réplica convertida. El punto extra cuenta igual que los demás.', 'Uno más. Los pequeños números ganan partidos.', 'Réplica. Nadie la celebra; todos la necesitan.', 'Un punto en el minuto {m}. Contabilizado.'],
  spark: ['Chispa gastada. Les queda una, como mucho.', 'Uso de habilidad en el minuto {m}. Correcto.', 'Chispa número {n}. El reglamento lo permite, por desgracia.', 'Habilidad activada. Ajusto mis previsiones.'],
  knockout: ['KO número {n}. La Dra. Plumilla ya va de camino.', 'Placaje de alto impacto. Lo anoto.', 'Alguien no se levanta. Anoto el minuto: {m}.', 'Choque registrado. El seguro médico, preocupado.'],
  interception: ['Robo. Cambio de posesión en el minuto {m}.', 'Pase interceptado. Ese riesgo no compensaba.', 'Robo número {n}. La posesión es un concepto frágil.', 'Lectura defensiva perfecta. Raro, pero perfecto.'],
  bigplay: ['Carrera larga. Muy por encima de la media.', 'Ganancia notable. La defensa, notablemente ausente.', 'Metros y metros. Mi cinta métrica no da para tanto.', 'Carrera larga en el minuto {m}. La anoto en rojo.'],
  fatal: ['Abandono de este plano de existencia en el minuto {m}. No sé en qué columna anotarlo.', 'Baja definitiva. Bueno, «definitiva»: en esta liga ya veremos.', 'Consulto el reglamento: no hay sanción por irse al Más Allá. Lo compruebo dos veces.', 'Un jugador menos en este plano. El marcador sigue {s}, por respeto.'],
  ultimate: ['Definitiva activada. Probabilidad previa de este momento: ínfima. La anoto igualmente.', 'Una Definitiva en el minuto {m}. Mis modelos no contemplan esto. Mis modelos lloran.', 'Esto no sale en ninguna tabla. Lo voy a enmarcar.', 'Definitiva. Voy a tener que inventar una columna nueva.'],
};
const GRIMBALDO_ULTIMATE = ['¡POR LAS BARBAS DE MI ABUELO! ¡ESO ES UNA DEFINITIVA!', '¡Que paren el mundo! ¡He visto esto una vez en Pedravelo y casi me muero!', '¡Me he caído de la silla! ¡Que alguien me levante, que quiero verlo otra vez!', '¡ESO! ¡ESO! ¡No sé lo que ha sido, pero ESO!'];
/**
 * Picks a line not yet in `used` and records it. Once every option has been said, the pool
 * starts over (never with the line just said), so a long match cycles instead of repeating.
 */
export function freshLine(options: readonly string[], seed: number | string, used?: Set<string>): string {
  const first = line(options, seed);
  if (!used) return first;
  const start = options.indexOf(first);
  const pick = () => {
    for (let i = 0; i < options.length; i++) {
      const o = options[(start + i) % options.length];
      if (!used.has(o)) { used.add(o); return o; }
    }
    return undefined;
  };
  const got = pick();
  if (got) return got;
  const last = [...used].reverse().find((o) => options.includes(o));
  for (const o of options) used.delete(o);
  if (last && options.length > 1) used.add(last); // not the line just said
  const again = pick() ?? first;
  if (last) used.delete(last);
  used.add(again);
  return again;
}

/**
 * The booth's two lines for one moment. Pass the same `used` set for a whole match and no
 * line repeats until its pool runs dry.
 */
export function commentary(kind: string, ctx: { home: boolean; minute: number; score: string; count: number }, seed: number | string, used?: Set<string>) {
  const g = kind === 'ultimate' ? GRIMBALDO_ULTIMATE : ctx.home ? GRIMBALDO.happy : line([GRIMBALDO.sour, GRIMBALDO.sour, GRIMBALDO.neutral], `${seed}-mood`);
  const e = EBANO[kind] ?? ['Anotado.'];
  return {
    grimbaldo: freshLine(g, `${seed}-g`, used),
    ebano: freshLine(e, `${seed}-e`, used).replace('{n}', String(ctx.count)).replace('{m}', String(ctx.minute)).replace('{s}', ctx.score),
  };
}


/** W/D/L as Spanish letters: Ganado, Empatado, Perdido. */
export const formLetter = (f: string) => (f === 'W' ? 'G' : f === 'D' ? 'E' : f === 'L' ? 'P' : f);

/** Headlines arrive in capitals from the simulation; set them in title case, Spanish style. */
const SMALL = new Set(['a', 'al', 'de', 'del', 'la', 'el', 'los', 'las', 'y', 'e', 'o', 'u', 'en', 'con', 'por', 'para', 'contra', 'sin', 'un', 'una', 'que', 'se', 'le', 'su', 'sus', 'tras']);
export function titleCase(s: string) {
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().split(' ').map((word, i) => (i > 0 && SMALL.has(word) ? word : word.replace(/^([¡¿«"(]*)(\p{L})/u, (_, a: string, b: string) => a + b.toUpperCase()))).join(' ');
}
