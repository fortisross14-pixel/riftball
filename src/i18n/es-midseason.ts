// Texts for the midseason events (v0.7 §7): the Day of Stars, the market deadline and the cursed week.

/** The selections' colours: earth, fire, wind and water. */
export const SELECTION_COLOURS: [string, string][] = [['#6b5a3a', '#d9c08a'], ['#a3271c', '#f0b35a'], ['#4f6f9c', '#dbe7f2'], ['#1f5f6b', '#8fd0c8']];
export const selectionName = (country: string) => `Selección de ${country}`;
export const selectionNick = (country: string) => country;

type VoteCtx = { name: string; country: string; votes: string; club: string };
export const ALLSTAR_VOTE_STORY = [
  (c: VoteCtx) => `La afición ha votado y ${c.name} (${c.club}) arrasa con ${c.votes} votos: capitaneará a la selección de ${c.country} en la Jornada de Estrellas. El recuento lo hizo un goblin con ábaco; nadie se atreve a impugnarlo.`,
  (c: VoteCtx) => `${c.votes} votos para ${c.name}, de ${c.club}. Es el más votado de ${c.country} y de medio mundo. Su madre ha confesado haber votado «solo cuatrocientas veces».`,
  (c: VoteCtx) => `Cierra la votación de la Jornada de Estrellas: ${c.name} encabeza la lista de ${c.country} con ${c.votes} votos. El Comisionado anuncia que el año que viene contarán también las papeletas escritas con sangre de dragón.`,
];
const pts = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 1 });
type ContestCtx = { name: string; country: string; score: number; second: string };
export const CONTEST_STORY = [
  (c: ContestCtx) => `${c.name} (${c.country}) gana el Concurso de Portazos con ${pts(c.score)} puntos. ${c.second} se queda a un poste de distancia y culpa al viento, que esa tarde soplaba en las cuatro direcciones a la vez.`,
  (c: ContestCtx) => `El Concurso de Portazos es para ${c.name}, de ${c.country}: ${pts(c.score)} puntos y un último lanzamiento que todavía están buscando detrás de la grada. ${c.second}, segundo, pide la revisión del larguero.`,
];
type AllStarResultCtx = { winner: string; loser: string; score: string; mvp: string };
export const ALLSTAR_RESULT = [
  (c: AllStarResultCtx) => `${c.winner} gana ${c.score} a ${c.loser} en un partido de exhibición donde nadie placó demasiado fuerte, salvo tres veces. ${c.mvp} se lleva el trofeo al mejor de la tarde.`,
  (c: AllStarResultCtx) => `Exhibición con marcador de verdad: ${c.winner} ${c.score} ${c.loser}. ${c.mvp} firma la jugada de la noche y luego firma autógrafos hasta que se le acaba la tinta.`,
];

type DeadlineCtx = { name: string; from: string; to: string; back: string; role: string };
export const DEADLINE_STORY = [
  (c: DeadlineCtx) => `A minutos del cierre, ${c.to} se lleva a ${c.name} de ${c.from}. A cambio viaja ${c.back}, que se enteró por el periódico. El ${c.role.toLowerCase()} llega con la maleta a medio hacer y la camiseta vieja debajo de la nueva.`,
  (c: DeadlineCtx) => `Fichaje de última hora: ${c.name} deja ${c.from} y se va a ${c.to}, que busca el título. ${c.back} hace el camino contrario. El fax del Comisionado echaba humo; literalmente, hubo que apagarlo.`,
  (c: DeadlineCtx) => `${c.to} paga lo que haga falta (y ${c.back}) por ${c.name}. En ${c.from} hablan de «proyecto a largo plazo», que es como se dice «hemos vendido a nuestro mejor ${c.role.toLowerCase()}».`,
];
/** How the seller's fans take it. */
export const DEADLINE_REACTION = [
  (club: string) => `La afición de ${club} ha quemado una bufanda. Una sola, que están las cosas caras.`,
  (club: string) => `En ${club} cuelgan una pancarta: «TRAIDOR». Debajo, más pequeño: «pero gracias por todo».`,
  (club: string) => `El presidente de ${club} pide calma desde un balcón. Le tiran un bocadillo; lo recoge y se lo come.`,
  (club: string) => `Los socios de ${club} exigen explicaciones. La junta responde con un comunicado de tres páginas que solo dice «números».`,
];

export const CURSED_TITLE: Record<'bloodmoon' | 'strike' | 'surge', string> = {
  bloodmoon: 'LUNA DE SANGRE SOBRE LA GRIETA',
  strike: 'HUELGA GENERAL DE ÁRBITROS GOBLINS',
  surge: 'MAREA DE LA GRIETA',
};
export const CURSED_NAME: Record<'bloodmoon' | 'strike' | 'surge', string> = {
  bloodmoon: 'Luna de Sangre',
  strike: 'Huelga general de árbitros',
  surge: 'Marea de la Grieta',
};
export const CURSED_STORY: Record<'bloodmoon' | 'strike' | 'surge', (week: number) => string> = {
  bloodmoon: (week) => `Esta semana ${week} sale la Luna de Sangre y los cuatro países juegan bajo su luz. Los huesos crujen más, los médicos cobran el doble y la Dra. Plumilla ha pedido refuerzos. Se esperan más lesiones que de costumbre.`,
  strike: (week) => `Los árbitros goblins de los cuatro países se declaran en huelga la semana ${week}. Los sustitutos pitan todo lo que se mueve y parte de lo que no. Habrá muchas más faltas en todos los partidos.`,
  surge: (week) => `La Grieta se desborda en la semana ${week}: la magia corre por los estadios y cada equipo empieza con una Chispa de más. Se esperan habilidades por todas partes y algún vestuario chamuscado.`,
};
export const CURSED_EFFECT: Record<'bloodmoon' | 'strike' | 'surge', string> = {
  bloodmoon: 'Efecto: más lesiones en todos los partidos de la semana.',
  strike: 'Efecto: muchísimas más faltas en todos los partidos de la semana.',
  surge: 'Efecto: cada equipo empieza con tres Chispas en lugar de dos.',
};
