export type Lang = 'ru' | 'en'
export type Copy = Record<Lang,string>
export const bi = (ru:string,en:string):Copy => ({ru,en})
const asset = (name:string) => '/assets/' + name
export const media = { logo:asset('logo.jpg'), core:asset('core-art.webp') }
export const socials = {
  github:'https://github.com/ryda-team',
  telegram:'https://t.me/ryda_team_official',
  join:'https://t.me/sdqszX'
}
export const team = {
  name:'RYDA Team',
  about:bi('Мы пишем код из разных городов. Собираемся вокруг одной задачи — будь то перевод жеста, мобильное приложение или новый веб-сервис. Вместе проходим весь путь от первого эскиза до работающего продукта.',
  'We write code from different cities. We come together around a problem, whether it’s translating a sign, building a mobile app or designing a web service. We take each idea from its first sketch to a working product.')
}
export const directions = [
  {id:'frontend',name:'Frontend',summary:bi('Интерфейсы для веба','Interfaces for the web'),stack:'React / Next.js'},
  {id:'backend',name:'Backend',summary:bi('Серверы и данные','Servers and data'),stack:'Python / API'},
  {id:'mobile',name:'Mobile',summary:bi('Мобильные приложения','Mobile applications'),stack:'Android / iOS'},
  {id:'ai',name:'AI / ML',summary:bi('Модели и нейросети','Models and networks'),stack:'Python / ML'},
  {id:'design',name:'UI / UX',summary:bi('Дизайн продуктов','Product design'),stack:'Figma / Prototyping'}
]
