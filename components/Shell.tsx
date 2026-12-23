'use client'
import Link from 'next/link'
import CatalogProvider from './catalog/Provider'
import {usePathname} from 'next/navigation'
import {createContext,useContext,useState,useEffect,type ReactNode} from 'react'
import {Sun,Moon,Globe2,Send} from 'lucide-react'
import {media,socials,type Lang} from '@/data/siteData'

const Language=createContext<Lang>('ru')
export const useLang=()=>useContext(Language)

export function Brand(){return <Link href="/" className="brand" aria-label="RYDA Team"><span className="brand-art"><img src={media.logo} alt=""/></span><span>RYDA <b>TEAM</b></span></Link>}
export default function Shell({children}:{children:ReactNode}){
 const path=usePathname()
 const [lang,setLang]=useState<Lang>('ru')
 const [light,setLight]=useState(false)
 useEffect(()=>{const root=document.documentElement;setLight(root.dataset.theme==='light');setLang(root.lang==='en'?'en':'ru')},[])
 const toggleTheme=()=>{const v=!light;setLight(v);document.documentElement.dataset.theme=v?'light':'dark';try{localStorage.setItem('ryda-theme',v?'light':'dark')}catch{}}
 const selectLang=(v:Lang)=>{setLang(v);document.documentElement.lang=v;try{localStorage.setItem('ryda-lang',v)}catch{}}
 const ru=lang==='ru'
 return <Language.Provider value={lang}><a className="skip" href="#content">{ru?'К содержанию':'Skip to content'}</a><header className="site-header sticky top-0 z-50 backdrop-blur-md"><div className="wrap header-inner"><Brand/><nav aria-label={ru?'Навигация':'Navigation'}>{[['/',ru?'Главная':'Home'],['/projects/',ru?'Проекты':'Projects'],['/members/',ru?'Участники':'Members'],['/admin/',ru?'Аккаунт':'Account']].map(([href,title])=>{const current=href==='/'?path==='/':path?.startsWith(href.slice(0,-1));return <Link key={href} href={href} className={current?'current':''} aria-current={current?'page':undefined}>{title}</Link>})}</nav><div className="utilities"><button className="theme" onClick={toggleTheme} title={ru?'Сменить тему':'Change theme'} aria-label={ru?'Сменить тему':'Change theme'}>{light?<Moon size={18}/>:<Sun size={18}/>}</button><div className="lang"><Globe2 size={15}/>{(['ru','en'] as const).map(v=><button key={v} lang={v} aria-pressed={lang===v} onClick={()=>selectLang(v)}>{v.toUpperCase()}</button>)}</div></div></div></header>
 <CatalogProvider><main id="content">{children}</main></CatalogProvider><footer><div className="wrap foot"><Brand/><Link className="admin-entry" href="/admin/">{ru?'Управление сайтом':'Site administration'}</Link><div>{ru?'Хочешь развиваться? Присоединяйся':'Want to grow with us? Join the team'} <a href={socials.join} target="_blank" rel="noreferrer"><Send size={14}/> @sdqszX ↗</a></div></div></footer></Language.Provider>
}
