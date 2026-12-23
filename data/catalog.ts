import type {Copy} from './siteData'
import roleLabels from './roles/catalog.json'
export const roles:Record<string,Copy>=roleLabels
export const kinds=['projects','members','events'] as const
export type Kind=typeof kinds[number]
export const headings:Record<Kind,Copy>={
 projects:{ru:'Проекты',en:'Projects'},members:{ru:'Участники',en:'Members'},events:{ru:'Мероприятия',en:'Events'}
}
export type Entry={
 id:string, title:Copy, subtitle:Copy, description:Copy, instructions:Copy, nickname:string,
 links:{label:string,url:string}[], images:string[],tags:string[],roleIds:string[],memberIds:string[],eventIds:string[],
 revision:number
}
export type Catalog=Record<Kind,Entry[]>
export function blankEntry():Entry{
 return {id:'',title:{ru:'',en:''},subtitle:{ru:'',en:''},description:{ru:'',en:''},instructions:{ru:'',en:''},nickname:'',links:[],images:[],tags:[],roleIds:[],memberIds:[],eventIds:[],revision:-1}
}
export const detailUrl=(kind:Kind,id:string)=>'/'+kind+'/?id='+encodeURIComponent(id)
