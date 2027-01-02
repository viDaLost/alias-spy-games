// Keep display text on the server. A client reports only a known subject ID.
const paintSubjects = new Map([
  ['ark', {title:'Ноев ковчег', size:'large'}],
  ['daniel', {title:'Даниил во рву со львами', size:'large'}],
  ['moses', {title:'Моисей в корзинке', size:'large'}],
  ['grapes', {title:'Виноград Есхола', size:'mini'}],
  ['lilies', {title:'Полевые лилии', size:'mini'}],
  ['lamb', {title:'Потерянная овца', size:'large'}],
  ['star', {title:'Вифлеемская звезда', size:'large'}],
  ['jonah', {title:'Иона и большая рыба', size:'large'}],
  ['dove', {title:'Голубь Ноя', size:'large'}],
  ['bread', {title:'Пять хлебов и две рыбы', size:'large'}],
  ['lamp', {title:'Светильник', size:'large'}],
  ['coin', {title:'Потерянная драхма', size:'mini'}],
  ['tablets', {title:'Каменные скрижали', size:'mini'}],
  ['mustard', {title:'Горчичное зерно', size:'mini'}],
  ['esther', {title:'Венец Есфири', size:'mini'}],
  ['lyre', {title:'Гусли Давида', size:'mini'}],
  ['ram', {title:'Овен в чаще', size:'mini'}],
  ['bush', {title:'Горящий куст', size:'mini'}],
  ['oil', {title:'Масло вдовы', size:'mini'}],
  ['elijah', {title:'Илия у потока', size:'medium'}],
  ['david', {title:'Давид и Голиаф', size:'medium'}],
  ['ruth', {title:'Руфь на поле Вооза', size:'medium'}],
  ['joseph', {title:'Одежда Иосифа', size:'medium'}],
  ['jericho', {title:'Стены Иерихона', size:'medium'}],
  ['well', {title:'У колодца Иакова', size:'medium'}],
  ['neighbor', {title:'Добрый самарянин', size:'medium'}],
  ['entry', {title:'Вход в Иерусалим', size:'medium'}],
  ['catch', {title:'Чудесный улов', size:'medium'}],
  ['jacob', {title:'Сон Иакова', size:'medium'}],
  ['sea', {title:'Через Красное море', size:'large'}],
]);

export function gamePresence(game, value) {
  if (game !== 'paint') return worldPresence(game, value);
  if (!value || !['menu', 'playing', 'finished'].includes(value.phase)) return null;
  const bounded = (n, max) => Number.isFinite(n) ? Math.min(max, Math.max(0, Math.trunc(n))) : 0;
  const state = {
    phase: value.phase, kids: value.kids === true,
    completed: bounded(value.completed, paintSubjects.size), total: paintSubjects.size,
  };
  if (state.phase === 'menu') return state;
  const subject = paintSubjects.get(value.subject);
  if (!subject) return null;
  return {...state, subject: value.subject, ...subject,
    percent: state.phase === 'finished' ? 100 : bounded(value.percent, 99)};
}

// Only bounded gameplay progress is accepted from the World client.
export function worldPresence(game, value) {
  if (game !== 'bible-world' || !value || typeof value !== 'object') return null;
  if (!['menu', 'playing', 'results', 'finished'].includes(value.phase)) return null;
  if (value.phase === 'menu') return {phase:'menu'};
  if (!['easy','medium','hard'].includes(value.level)) return null;
  const number = (raw, max) => Math.max(0, Math.min(max, Math.trunc(Number(raw) || 0)));
  const rounds = number(value.rounds,100);
  return {phase:value.phase,level:value.level,round:number(value.round,rounds),rounds,
    single:value.single===true,score:number(value.score,500_000),maxScore:number(value.maxScore,500_000),
    hints:number(value.hints,3)};
}
