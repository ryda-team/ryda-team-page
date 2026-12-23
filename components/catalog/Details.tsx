'use client'
import Link from 'next/link'
import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,CalendarDays,ChevronLeft,ChevronRight,ExternalLink,Expand,FolderCode,UserRound,X} from 'lucide-react'
import {useLang} from '../Shell'
import {useCatalog} from './Provider'
import {detailUrl,headings,roles,type Kind,type Entry} from '@/data/catalog'
import type {Lang,Copy} from '@/data/siteData'
export const localized=(c:Copy,l:Lang)=>c[l]||c.ru
export function Cover({entry,kind}:{entry:Entry,kind:Kind}){const Icon=kind==='projects'?FolderCode:kind==='members'?UserRound:CalendarDays;return entry.images[0]?<img src={entry.images[0]} alt="" loading="lazy" draggable={false}/>:<span className="cover-fallback"><Icon size={34}/></span>}
export function Relation({entry,kind}:{entry:Entry,kind:Kind}){const l=useLang();return <Link href={detailUrl(kind,entry.id)} className="relation"><Cover entry={entry} kind={kind}/><span><b>{localized(entry.title,l)}</b><small>{entry.nickname||localized(entry.subtitle,l)}</small></span><ChevronRight size={17}/></Link>}
export function Tags({items}:{items:string[]}){return items.length>0?<div className="tags">{items.map((s,i)=><span key={i}>{s}</span>)}</div>:null}
function Screens({entry}:{entry:Entry}){
 const l=useLang(),ru=l==='ru',dlg=useRef<HTMLDialogElement>(null),[index,setIndex]=useState(0)
 const move=(d:number)=>setIndex(i=>(i+d+entry.images.length)%entry.images.length)
 useEffect(()=>()=>{document.body.style.overflow=''},[])
 if(!entry.images.length)return null
 return <section className="detail-block"><h2>{ru?'Галерея':'Gallery'}</h2><div className="screen-grid">{entry.images.map((src,i)=><button key={i} onClick={()=>{setIndex(i);dlg.current?.showModal();document.body.style.overflow='hidden'}} aria-label={(ru?'Открыть изображение ':'Open image ')+(i+1)}><img src={src} alt={localized(entry.title,l)+' · '+(i+1)} loading="lazy"/><Expand size={14}/></button>)}</div><dialog ref={dlg} onClose={()=>document.body.style.overflow=''} onClick={e=>{if(e.target===dlg.current)dlg.current?.close()}} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}} aria-label={ru?'Просмотр изображений':'Image viewer'}><div className="lightbox"><button className="iconbtn close" autoFocus aria-label={ru?'Закрыть':'Close'} onClick={()=>dlg.current?.close()}><X/></button><img src={entry.images[index]} alt={localized(entry.title,l)+' · '+(index+1)}/><div className="lightbox-bar"><button className="iconbtn" aria-label={ru?'Назад':'Previous'} onClick={()=>move(-1)}><ChevronLeft/></button><span>{index+1} / {entry.images.length}</span><button className="iconbtn" aria-label={ru?'Вперёд':'Next'} onClick={()=>move(1)}><ChevronRight/></button></div></div></dialog></section>
}
export function Detail({kind,entry}:{kind:Kind,entry:Entry}){
 const l=useLang(),ru=l==='ru',{catalog}=useCatalog()
 const authorIds=new Set(entry.memberIds)
 const linked:Record<Kind,Entry[]>={
  members:kind==='members'?[]:catalog.members.filter(m=>authorIds.has(m.id)),
  projects:kind==='members'?catalog.projects.filter(p=>p.memberIds.includes(entry.id)):kind==='events'?catalog.projects.filter(p=>p.eventIds.includes(entry.id)):[],
  events:kind==='members'?catalog.events.filter(e=>e.memberIds.includes(entry.id)):kind==='projects'?catalog.events.filter(e=>entry.eventIds.includes(e.id)):[]
 }
 return <div className="wrap inner-page dossier"><Link className="back-link" href={'/'+kind+'/'}><ChevronLeft size={17}/>{headings[kind][l]}</Link><div className={'dossier-top '+kind}><div className="dossier-art"><Cover kind={kind} entry={entry}/></div><div><div className="eyebrow"><span className="dash"/>{entry.nickname||localized(entry.subtitle,l)||headings[kind][l]}</div><h1>{localized(entry.title,l)}</h1>{kind==='members'&&<p className="position-title">{localized(entry.subtitle,l)}</p>}<Tags items={[...entry.roleIds.map(id=>roles[id]?.[l]).filter(Boolean),...entry.tags]}/><p className="record-copy">{localized(entry.description,l)}</p>{linked.events.length>0&&<div className="event-copy"><h2>{ru?'Участие в мероприятиях':'Events and achievements'}</h2>{linked.events.map(e=><p key={e.id} className="record-copy"><b>{localized(e.title,l)}</b> — {localized(e.description,l)}</p>)}</div>}{entry.links.length>0&&<div className="project-links">{entry.links.map((link,i)=><a key={i} href={link.url} target="_blank" rel="noreferrer">{link.label}<ArrowUpRight size={14}/></a>)}</div>}</div></div>
 {(entry.instructions[l]||entry.instructions.ru)&&<section className="detail-block"><h2>{ru?'Как пользоваться':'Getting started'}</h2><p className="record-copy">{localized(entry.instructions,l)}</p></section>}
 {(['members','projects'] as Kind[]).filter(k=>linked[k].length).map(k=><section className="detail-block" key={k}><h2>{k==='members'&&kind==='projects'?(ru?'Авторы проекта':'Project authors'):headings[k][l]}</h2><div className="relations">{linked[k].map(e=><Relation key={e.id} entry={e} kind={k}/>)}</div></section>)}
 {(kind!=='members'||entry.images.length>1)&&<Screens key={entry.id} entry={entry}/>}</div>
}
