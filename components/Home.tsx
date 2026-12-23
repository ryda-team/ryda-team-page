'use client'
import Link from 'next/link'
import {useRef,useState,useEffect} from 'react'
import {CodeXml,Database,Smartphone,Cpu,PenTool,Trophy,Medal,Rocket,Layers,Users,ArrowUpRight,Github,Send,MessageCircle,Expand,X,ChevronLeft,ChevronRight} from 'lucide-react'
import {team,media,directions,socials} from '@/data/siteData'
import {useLang} from './Shell'
import Reveal from './Reveal'
import {useCatalog} from './catalog/Provider'
import {detailUrl} from '@/data/catalog'

const skills=[CodeXml,Database,Smartphone,Cpu,PenTool]
const awards=[Trophy,Medal,Rocket]
function Title({children}:{children:React.ReactNode}){return <div className="section-title"><span className="slashes" aria-hidden="true">//</span><h2>{children}</h2><i aria-hidden="true"/></div>}
function Gallery(){
 const l=useLang(),ru=l==='ru'
 const {catalog}=useCatalog()
 const gallery=catalog.projects.filter(p=>p.images.length).map(p=>({src:p.images[0],title:p.title}))
 const [index,setIndex]=useState(0)
 const dlg=useRef<HTMLDialogElement>(null)
 const move=(d:number)=>setIndex(i=>(i+d+gallery.length)%gallery.length)
 useEffect(()=>()=>{document.body.style.overflow=''},[])
 if(!gallery.length)return null
 return <section className="home-section"><Title>{ru?'Проекты в кадре':'Project gallery'}</Title><div className="gallery-grid">{gallery.map((g,i)=><button key={g.src} className="gallery-thumb" onClick={()=>{setIndex(i);dlg.current?.showModal();document.body.style.overflow='hidden'}}><img src={g.src} alt={g.title[l]} loading="lazy"/><span className="expand"><Expand size={16}/></span><span className="gallery-label"><small>{ru?'СКРИНШОТ':'SCREENSHOT'}</small><b>{g.title[l]}</b></span></button>)}</div>
 <dialog ref={dlg} onClose={()=>{document.body.style.overflow=''}} onClick={e=>{if(e.target===dlg.current)dlg.current?.close()}} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}} aria-label={ru?'Галерея проектов':'Project gallery'}><div className="lightbox"><button autoFocus className="iconbtn close" aria-label={ru?'Закрыть':'Close'} onClick={()=>dlg.current?.close()}><X/></button><img src={gallery[index].src} alt={gallery[index].title[l]}/><div className="lightbox-bar"><button className="iconbtn" aria-label={ru?'Предыдущее фото':'Previous image'} onClick={()=>move(-1)}><ChevronLeft/></button><b>{gallery[index].title[l]}</b><span>{index+1} / {gallery.length}</span><button className="iconbtn" aria-label={ru?'Следующее фото':'Next image'} onClick={()=>move(1)}><ChevronRight/></button></div></div></dialog></section>
}
export default function Home(){
 const {catalog}=useCatalog()
 const l=useLang(),ru=l==='ru'
 return <div className="home"><div className="hero-band"><Reveal className="wrap hero"><div className="core"><img className="core-image" src={media.core} alt={ru?'Процессор с фирменным знаком RYDA':'A processor carrying the RYDA emblem'} fetchPriority="high"/><i className="corner tl"/><i className="corner tr"/><i className="corner bl"/><i className="corner br"/><span className="core-label"><Cpu size={13}/> RYDA_CORE</span></div><div className="hero-copy"><div className="eyebrow"><span className="dash"/> {ru?'Команда разработчиков':'Developer collective'}</div><h1>RYDA <em>TEAM</em></h1><p>{team.about[l]}</p><div className="actions"><Link className="btn primary" href="/projects/"><Layers size={18}/>{ru?'Наши проекты':'Our projects'}</Link><Link className="btn secondary" href="/members/"><Users size={18}/>{ru?'Участники':'Meet the team'}</Link></div></div></Reveal></div>
 <div className="wrap home-content"><section className="home-section"><Title>{ru?'Направления команды':'Our disciplines'}</Title><div className="directions">{directions.map((d,i)=>{const Icon=skills[i];return <article className={'discipline d'+i} key={d.id}><Icon size={28} strokeWidth={1.7}/><h3>{d.name}</h3><p>{d.summary[l]}</p></article>})}</div></section>
 <Gallery/><section className="home-section"><Title>{ru?'На связи':'Get in touch'}</Title><div className="social-grid">{[[Github,'GitHub','ryda-team',socials.github],[Send,ru?'Telegram-канал':'Telegram channel','@ryda_team_official',socials.telegram],[MessageCircle,ru?'Вступить в команду':'Join the team','@sdqszX',socials.join]].map(([Icon,title,handle,url])=>{const I=Icon as typeof Github;return <a key={String(url)} href={String(url)} target="_blank" rel="noreferrer"><I/><div><b>{String(title)}</b><small>{String(handle)}</small></div><ArrowUpRight size={17}/></a>})}</div></section>
 </div></div>
}
