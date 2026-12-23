'use client'
import Link from 'next/link'
import {useState,useEffect,useCallback,useRef} from 'react'
import {motion,useReducedMotion} from 'framer-motion'
import {ChevronLeft,ChevronRight,RotateCcw} from 'lucide-react'
import {detailUrl,type Entry} from '@/data/catalog'
import {useLang} from './Shell'
import {Cover,Tags,localized} from './catalog/Details'
import {useCatalog} from './catalog/Provider'
export default function Projects({entries}:{entries:Entry[]}){
 const l=useLang(),ru=l==='ru',reduced=useReducedMotion(),{catalog}=useCatalog()
 const [selected,setSelected]=useState(entries[0]?.id),[flipped,flip]=useState(false)
 const ignoreClickUntil=useRef(0),index=Math.max(0,entries.findIndex(p=>p.id===selected))
 const go=useCallback((n:number)=>{if(entries.length){setSelected(entries[(n+entries.length)%entries.length].id);flip(false)}},[entries])
 useEffect(()=>{const fn=(e:KeyboardEvent)=>{if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1))};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[index,go])
 return <div className="carousel-shell"><div className="carousel" aria-label={head()}>{entries.map((p,i)=>{
 const n=entries.length,off=(i-index+n)%n,pos=off===n-1&&n>1?-1:off;if(Math.abs(pos)>1)return null
 const active=pos===0,back=active&&flipped
 return <motion.div key={p.id} className={'slide '+(active?'active':'neighbor')} animate={{x:pos*88+'%',scale:active?1:.82,opacity:active?1:.52}} initial={false} transition={{duration:reduced?0:.32}} style={{zIndex:active?2:1}} onPanEnd={(_,info)=>{if(Math.abs(info.offset.x)>45){ignoreClickUntil.current=Date.now()+350;go(index+(info.offset.x<0?1:-1))}}} onMouseEnter={()=>{if(active&&matchMedia('(hover:hover) and (pointer:fine)').matches)flip(true)}} onMouseLeave={()=>{if(active)flip(false)}}>
 <motion.div className="flip-body" initial={false} animate={{rotateY:back?180:0}} transition={{duration:reduced?0:.43}}>
 <button type="button" className="face card-front" tabIndex={back?-1:0} aria-hidden={back} aria-label={(active?(ru?'Перевернуть карточку ':'Flip card '):(ru?'Выбрать проект ':'Select project '))+localized(p.title,l)} onClick={()=>{if(Date.now()<ignoreClickUntil.current)return;if(active)flip(true);else go(i)}}><Cover entry={p} kind="projects"/><div className="card-content"><small className="caption">{localized(p.subtitle,l)}</small><h2>{localized(p.title,l)}</h2><Tags items={p.tags.slice(0,4)}/><RotateCcw className="flip-mark" size={16}/></div></button>
 <div className="face card-back" aria-hidden={!back} inert={!back}><button className="iconbtn back-btn" onClick={()=>flip(false)} aria-label={ru?'Показать обложку':'Show cover'}><RotateCcw size={17}/></button><small className="caption">{localized(p.subtitle,l)}</small><h2>{localized(p.title,l)}</h2><p>{localized(p.description,l)}</p><div className="project-links"><Link href={detailUrl('projects',p.id)}>{ru?'Страница проекта':'Project details'}</Link>{p.links.slice(0,2).map((a,i)=><a key={i} href={a.url} target="_blank" rel="noreferrer">{a.label}</a>)}</div><div className="author-list">{catalog.members.filter(m=>p.memberIds.includes(m.id)).map(m=><Link className="author" key={m.id} href={detailUrl('members',m.id)}><Cover entry={m} kind="members"/><b>{localized(m.title,l)}</b></Link>)}</div></div>
 </motion.div></motion.div>})}</div>
 <div className="carousel-controls"><button className="iconbtn" aria-label={ru?'Предыдущий проект':'Previous project'} onClick={()=>go(index-1)}><ChevronLeft/></button><span className="position" aria-live="polite">{index+1} <em>/ {entries.length}</em></span><button className="iconbtn" aria-label={ru?'Следующий проект':'Next project'} onClick={()=>go(index+1)}><ChevronRight/></button></div>
 <div className="wrap project-index">{entries.map(p=><Link key={p.id} href={detailUrl('projects',p.id)}>{localized(p.title,l)}<ChevronRight size={14}/></Link>)}</div></div>
 function head(){return ru?'Проекты команды':'Team projects'}
}
