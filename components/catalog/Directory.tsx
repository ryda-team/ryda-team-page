'use client'
import {useSearchParams} from 'next/navigation'
import Link from 'next/link'
import {CalendarDays,ChevronRight} from 'lucide-react'
import {useCatalog} from './Provider'
import {useLang} from '../Shell'
import {headings,roles,detailUrl,type Kind} from '@/data/catalog'
import {Detail,Cover,Tags,localized} from './Details'
import Projects from '../Projects'
export default function Directory({kind,initialId}:{kind:Kind,initialId?:string}){
 const id=useSearchParams().get('id')||initialId,l=useLang(),ru=l==='ru',{catalog,ready}=useCatalog(),entries=catalog[kind]
 if(id){const entry=entries.find(p=>p.id===id);if(entry)return <Detail kind={kind} entry={entry}/>;return <div className="wrap inner-page page-heading"><h1>{ready?(ru?'Карточка не найдена':'Record not found'):(ru?'Загрузка…':'Loading…')}</h1><Link className="back-link" href={'/'+kind+'/'}>{headings[kind][l]}</Link></div>}
 const subtitles={projects:ru?'Приложения и инструменты, которые мы разрабатываем.':'Apps and tools built by our team.',members:ru?'Разработчики RYDA, их роли и работы.':'The developers behind RYDA and their work.',events:ru?'Хакатоны, олимпиады и конференции, в которых участвовала команда.':'Hackathons, olympiads and conferences our members have taken part in.'}
 return <div className="catalog"><div className="wrap page-heading"><div className="eyebrow"><span className="dash"/> RYDA TEAM</div><h1>{headings[kind][l]}</h1><p>{subtitles[kind]}</p></div>
 {kind==='projects'?<Projects entries={entries}/>:kind==='members'?<div className="wrap member-grid">{entries.map(m=><Link className="member-card" key={m.id} href={detailUrl(kind,m.id)}><Cover entry={m} kind={kind}/><div><h2>{localized(m.title,l)}</h2><small>{m.nickname}</small><Tags items={m.roleIds.map(id=>roles[id]?.[l]).filter(Boolean)}/></div></Link>)}</div>:
 <div className="wrap event-grid">{entries.map(e=><Link className="event-card" href={detailUrl(kind,e.id)} key={e.id}>{e.images.length?<img src={e.images[0]} alt=""/>:<CalendarDays size={23}/>}<div><small>{localized(e.subtitle,l)}</small><h2>{localized(e.title,l)}</h2><p>{catalog.members.filter(m=>e.memberIds.includes(m.id)).map(m=>localized(m.title,l)).join(' · ')}</p></div><ChevronRight size={17}/></Link>)}</div>}</div>
}
