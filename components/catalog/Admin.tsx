'use client'
import {useEffect,useState} from 'react'
import {FolderCode,Users,CalendarDays,ShieldCheck,Plus,Trash2,Upload,ChevronRight,Save,ExternalLink} from 'lucide-react'
import {useLang} from '../Shell'
import {useCatalog} from './Provider'
import {headings,kinds,roles,blankEntry,detailUrl,type Kind,type Entry} from '@/data/catalog'
import type {Lang} from '@/data/siteData'
import {localized} from './Details'
type Session={signedIn:boolean,admin:boolean,owner:boolean,username?:string}
async function request<T>(url:string,options:RequestInit={}):Promise<T>{
 const res=await fetch(url,{...options,cache:'no-store'});let body
 try{body=await res.json()}catch{throw Error('API недоступен / API unavailable')}
 if(!res.ok)throw Error(body.error||'Ошибка сервера')
 return body
}
const send=(data:unknown):RequestInit=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
const message=(err:unknown)=>err instanceof Error?err.message:String(err)
function SignIn({onSession}:{onSession:(s:Session)=>void}){
 const ru=useLang()==='ru',[register,setRegister]=useState(false),[username,setUsername]=useState(''),[password,setPassword]=useState(''),[note,setNote]=useState(''),[busy,setBusy]=useState(false)
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setNote('');try{onSession(await request<Session>('/api/auth/'+(register?'register':'login'),send({username,password})));setPassword('')}catch(e){setNote(message(e))}finally{setBusy(false)}}
 return <form className="editor-panel auth-panel" onSubmit={submit}><ShieldCheck size={26}/><h2>{register?(ru?'Регистрация':'Create account'):(ru?'Вход':'Sign in')}</h2><label>{ru?'Логин':'Username'}<input autoComplete="username" required minLength={3} maxLength={32} pattern="[a-zA-Z0-9_][a-zA-Z0-9_\-]{2,31}" value={username} onChange={e=>setUsername(e.target.value)}/></label><label>{ru?'Пароль':'Password'}<input type="password" autoComplete={register?'new-password':'current-password'} required minLength={register?12:1} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></label>{register&&<p>{ru?'Не менее 12 символов.':'Use at least 12 characters.'}</p>}<div className="edit-buttons"><button className="btn primary" disabled={busy}>{register?(ru?'Зарегистрироваться':'Register'):(ru?'Войти':'Sign in')}</button><button type="button" className="minor-btn" onClick={()=>{setRegister(!register);setNote('');setPassword('')}}>{register?(ru?'Уже есть аккаунт':'Already have an account'):(ru?'Создать аккаунт':'Create an account')}</button></div><p role="status">{note}</p></form>
}
function Editor({kind,original,saved}:{kind:Kind,original:Entry,saved:(e:Entry)=>void}){
 const l=useLang(),ru=l==='ru',{catalog,refresh}=useCatalog()
 const [d,setD]=useState<Entry>(()=>structuredClone(original)),[busy,setBusy]=useState(false),[note,setNote]=useState(''),[lang,setLang]=useState<Lang>('ru')
 const change=<K extends keyof Entry>(k:K,v:Entry[K])=>setD(p=>({...p,[k]:v}))
 const textField=(k:'title'|'subtitle'|'description'|'instructions',name:string,multiline=false)=><label>{name}{multiline?<textarea rows={k==='description'?5:3} value={d[k][lang]} required={k==='description'&&lang==='ru'} onChange={e=>change(k,{...d[k],[lang]:e.target.value})}/>:<input value={d[k][lang]} required={k==='title'&&lang==='ru'} onChange={e=>change(k,{...d[k],[lang]:e.target.value})}/>}</label>
 const checks=(key:'roleIds'|'memberIds'|'eventIds',title:string,opts:{id:string,name:string}[])=><fieldset><legend>{title}</legend><div className="check-list">{opts.map(o=><label key={o.id}><input type="checkbox" checked={d[key].includes(o.id)} onChange={e=>change(key,e.target.checked?[...d[key],o.id]:d[key].filter(id=>id!==o.id))}/>{o.name}</label>)}</div></fieldset>
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setNote('')
  try{const row=await request<Entry>('/api/catalog/'+kind,send({...d,images:d.images.map(s=>s.trim()).filter(Boolean),links:d.links.filter(x=>x.label.trim()||x.url.trim())}));setD(row);await refresh();saved(row);setNote(ru?'Сохранено.':'Saved.')}catch(e){setNote(message(e))}finally{setBusy(false)}
 }
 async function upload(files:FileList|null){if(!files?.length)return;setBusy(true);setNote('');try{for(const file of Array.from(files)){const {url}=await request<{url:string}>('/api/uploads',{method:'POST',body:file});setD(p=>({...p,images:[...p.images,url]}))}}catch(e){setNote(message(e))}finally{setBusy(false)}}
 return <form className="editor-panel editor" onSubmit={save}><h2>{original.revision<0?(ru?'Новая карточка':'New record'):localized(original.title,l)}</h2><label>{ru?'ID для ссылки':'Record ID'}<input value={d.id} required disabled={original.revision>=0} pattern="[a-z0-9][a-z0-9\-]{0,79}" placeholder="project-name" onChange={e=>change('id',e.target.value)}/></label>
 <div className="edit-languages" aria-label="Content language">{(['ru','en'] as const).map(x=><button key={x} type="button" aria-pressed={lang===x} onClick={()=>setLang(x)}>{x.toUpperCase()}</button>)}</div>
 {textField('title',kind==='members'?(ru?'Имя':'Name'):(ru?'Название':'Title'))}{textField('subtitle',ru?'Краткая подпись':'Subtitle')}{textField('description',ru?'Описание':'Description',true)}{kind==='projects'&&textField('instructions',ru?'Как пользоваться':'Getting started',true)}
 {kind==='members'&&<><label>{ru?'Ник':'Nickname'}<input value={d.nickname} onChange={e=>change('nickname',e.target.value)}/></label>{checks('roleIds',ru?'Роли в команде':'Team roles',Object.entries(roles).map(([id,c])=>({id,name:c[l]})))}</>}
 {kind!=='members'&&checks('memberIds',kind==='projects'?(ru?'Авторы':'Authors'):headings.members[l],catalog.members.map(m=>({id:m.id,name:localized(m.title,l)})))}
 {kind==='projects'&&checks('eventIds',headings.events[l],catalog.events.map(ev=>({id:ev.id,name:localized(ev.title,l)})))}
 <label>{ru?'Теги (через запятую)':'Tags (comma-separated)'}<input value={d.tags.join(',')} onChange={e=>change('tags',e.target.value.split(','))}/></label>
 <fieldset><legend>{ru?'Ссылки':'Links'}</legend>{d.links.map((link,i)=><div className="link-edit" key={i}><input aria-label={ru?'Подпись ссылки':'Link label'} placeholder="GitHub, YouTube, TikTok…" value={link.label} onChange={e=>change('links',d.links.map((a,j)=>j===i?{...a,label:e.target.value}:a))}/><input aria-label="URL" type="url" placeholder="https://" value={link.url} onChange={e=>change('links',d.links.map((a,j)=>j===i?{...a,url:e.target.value}:a))}/><button type="button" className="iconbtn" aria-label={ru?'Убрать ссылку':'Remove link'} onClick={()=>change('links',d.links.filter((_,j)=>j!==i))}><Trash2 size={16}/></button></div>)}<button type="button" className="minor-btn" onClick={()=>change('links',[...d.links,{label:'',url:''}])}><Plus size={15}/>{ru?'Добавить ссылку':'Add link'}</button></fieldset>
 <fieldset><legend>{ru?'Обложка и галерея':'Cover and gallery'}</legend><p>{ru?'Первое изображение станет обложкой. Можно загрузить WebP, JPEG или PNG до 5 МБ либо вставить HTTPS-ссылку.':'The first image is the cover. Upload WebP, JPEG or PNG up to 5 MB each, or paste an HTTPS URL.'}</p>{d.images.map((src,i)=><div className="media-edit" key={i}>{src&&<img src={src} alt=""/>}<input aria-label={(ru?'Изображение ':'Image ')+(i+1)} value={src} onChange={e=>change('images',d.images.map((s,j)=>j===i?e.target.value:s))}/><button className="iconbtn" type="button" aria-label={ru?'Убрать изображение':'Remove image'} onClick={()=>change('images',d.images.filter((_,j)=>j!==i))}><Trash2 size={16}/></button></div>)}<div className="edit-buttons"><label className="minor-btn upload-control"><Upload size={15}/>{ru?'Загрузить':'Upload'}<input type="file" accept="image/webp,image/jpeg,image/png" multiple disabled={busy} onChange={e=>{void upload(e.target.files);e.target.value=''}}/></label><button className="minor-btn" type="button" onClick={()=>change('images',[...d.images,''])}><Plus size={15}/>URL</button></div></fieldset>
 <div className="edit-buttons"><button className="btn primary" type="submit" disabled={busy}><Save size={17}/>{busy?(ru?'Подождите…':'Working…'):(ru?'Сохранить':'Save')}</button>{d.revision>=0&&<a href={detailUrl(kind,d.id)} target="_blank" rel="noreferrer" className="minor-btn">{ru?'Открыть карточку':'Open record'}<ExternalLink size={14}/></a>}</div><p role="status">{note}</p></form>
}
export default function Admin(){
 const l=useLang(),ru=l==='ru',{catalog}=useCatalog(),[s,setSession]=useState<Session|null>(null),[error,setError]=useState(''),[kind,setKind]=useState<'projects'|'members'>('projects'),[pick,setPick]=useState<Entry|null>(null),[stamp,setStamp]=useState(0),[notice,setNotice]=useState('')
 useEffect(()=>{request<Session>('/api/session').then(setSession).catch(e=>setError(message(e)))},[])
 function select(entry:Entry){setPick(entry);setStamp(v=>v+1);setNotice('')}
 async function logout(){try{setSession(await request<Session>('/api/auth/logout',send({})));setPick(null);setNotice('')}catch(e){setError(message(e))}}
 return <div className="wrap inner-page admin-page"><div className="page-heading"><div className="eyebrow"><span className="dash"/> RYDA TEAM</div><h1>{s?.admin?(ru?'Управление сайтом':'Site administration'):(ru?'Аккаунт':'Account')}</h1></div>
 {error&&<p role="alert">{error}</p>}{!s?<p>{ru?'Проверяем доступ…':'Checking access…'}</p>:!s.signedIn?<SignIn onSession={setSession}/>:<>
 <div className="editor-panel account-banner"><div><b>{s.username}</b><p>{s.admin?(ru?'Администратор':'Administrator'):(ru?'Пользователь':'Member account')}</p></div><button className="minor-btn" onClick={()=>void logout()}>{ru?'Выйти':'Sign out'}</button></div>
 {s.admin?<><div className="admin-tabs">{(['projects','members'] as const).map((k,i)=>{const Icon=[FolderCode,Users][i];return <button key={k} type="button" aria-pressed={k===kind} onClick={()=>{setKind(k);setPick(null);setNotice('')}}><Icon size={16}/>{headings[k][l]}</button>})}</div>
 <div className="admin-layout"><aside className="admin-list"><button className="btn primary" onClick={()=>select(blankEntry())}><Plus size={17}/>{ru?'Добавить карточку':'Add record'}</button>{catalog[kind].map(row=><button key={row.id} aria-pressed={row.id===pick?.id} onClick={()=>select(row)}>{localized(row.title,l)}<ChevronRight size={14}/></button>)}</aside>{pick?<Editor key={stamp+'-'+kind} kind={kind} original={pick} saved={row=>{setPick(row);setNotice(ru?'Изменения опубликованы.':'Changes published.')}}/>:<div className="editor-panel"><p>{ru?'Выберите карточку для редактирования или добавьте новую.':'Choose an existing record or create a new one.'}</p></div>}</div><p role="status">{notice}</p></>:<a className="btn primary" href="/projects/">{ru?'Смотреть проекты':'Browse projects'}</a>}</>}
 </div>
}
