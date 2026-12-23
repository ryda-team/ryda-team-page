const collections = ['projects','members','events']
const idPattern = /^[a-z0-9][a-z0-9-]{0,79}$/
const filePattern = /^([a-f0-9-]{36})\.(webp|jpg|png)$/
class HttpError extends Error {
  constructor(status, message){super(message);this.status=status}
}
function requireValue(test,message,status=400){if(!test)throw new HttpError(status,message)}
function json(value,status=200){return Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})}
function textValue(s,limit){requireValue(typeof s==='string' && s.length<=limit,'Проверьте длину текстового поля.');return s.trim()}
function list(value,limit,convert){requireValue(Array.isArray(value)&&value.length<=limit,'Слишком много элементов в списке.');return value.map(convert)}
function validHttps(s){try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}}
function dual(v,limit){requireValue(v&&typeof v==='object','Требуются текстовые поля RU/EN.');return {ru:textValue(v.ru,limit),en:textValue(v.en,limit)}}
function ids(v,known){return [...new Set(list(v,200,x=>{requireValue(known.includes(x),'Указана неизвестная связь или роль.');return x}))]}
async function bytes(request,max){
  requireValue(Number(request.headers.get('content-length')||0)<=max,'Файл или запись слишком велики.',413)
  const reader=request.body?.getReader();requireValue(reader,'Пустой запрос.')
  let size=0;const chunks=[]
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw new HttpError(413,'Превышен допустимый размер.')}chunks.push(value)}
  const data=new Uint8Array(size);let offset=0;for(const c of chunks){data.set(c,offset);offset+=c.length}return data
}
async function readJson(request){
  requireValue(request.headers.get('content-type')?.split(';')[0]==='application/json','Ожидается JSON.',415)
  const body=await bytes(request,150000)
  try{return JSON.parse(new TextDecoder().decode(body))}catch{throw new HttpError(400,'Некорректный JSON.')}
}
async function readCatalog(db,seed){
  const catalog=Object.fromEntries(collections.map(kind=>[kind,new Map(seed[kind].map(row=>[row.id,{...row,revision:0}]))]))
  const {results}=await db.prepare('SELECT kind,id,revision,payload FROM catalog_entries ORDER BY rowid').all()
  for(const row of results)catalog[row.kind].set(row.id,{...JSON.parse(row.payload),revision:row.revision})
  return Object.fromEntries(collections.map(k=>[k,[...catalog[k].values()]]))
}
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')
const randomHex=n=>hex(crypto.getRandomValues(new Uint8Array(n)))
const encoder=new TextEncoder()
async function digest(s){return hex(await crypto.subtle.digest('SHA-256',encoder.encode(s)))}
async function passwordHash(password,salt=randomHex(16)){
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits'])
 return salt+':'+hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encoder.encode(salt),iterations:100000},key,256))
}
async function verifyPassword(password,stored){
 const valid=typeof stored==='string'&&/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(stored)
 const target=valid?stored:'0'.repeat(32)+':'+'0'.repeat(64)
 const computed=await passwordHash(password,target.split(':')[0])
 let diff=0;for(let i=0;i<target.length;i++)diff|=target.charCodeAt(i)^computed.charCodeAt(i)
 return valid&&diff===0
}
const anon={signedIn:false,admin:false,owner:false}
const token=request=>(request.headers.get('cookie')||'').match(/(?:^|;\s*)ryda_session=([a-f0-9]{64})(?:;|$)/)?.[1]
async function identity(request,env){
 const t=token(request);if(!t)return anon
 const row=await env.DB.prepare('SELECT username FROM sessions WHERE token_hash=? AND expires>?').bind(await digest(t),Date.now()).first()
 if(!row)return anon
 const admin=row.username==='admin'
 return {signedIn:true,admin,owner:admin,username:row.username}
}
function sameOrigin(request,u){
 requireValue(request.headers.get('origin')===u.origin && request.headers.get('sec-fetch-site')!=='cross-site','Запрос должен исходить с этого сайта.',403)
}
function cookie(request,value,age){
 return 'ryda_session='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(new URL(request.url).protocol==='https:'?'; Secure':'')
}
async function limit(env,key,max){
 const window=Math.floor(Date.now()/900000)
 const row=await env.DB.prepare('INSERT INTO auth_limits(key,window,attempts) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN window=excluded.window THEN attempts+1 ELSE 1 END,window=excluded.window RETURNING attempts').bind(key,window).first()
 requireValue(row.attempts<=max,'Слишком много попыток. Повторите через 15 минут.',429)
}
async function auth(request,env,path,u){
 requireValue(request.method==='POST','Метод не поддерживается.',405);sameOrigin(request,u)
 if(path==='/api/auth/logout'){
  const t=token(request);if(t)await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await digest(t)).run()
  const res=json(anon);res.headers.set('Set-Cookie',cookie(request,'',0));return res
 }
 requireValue(['/api/auth/register','/api/auth/login'].includes(path),'Адрес не найден.',404)
 const input=await readJson(request),username=textValue(input?.username,32).toLowerCase(),password=input?.password
 requireValue(/^[a-z0-9_][a-z0-9_-]{2,31}$/.test(username),'Логин: от 3 до 32 латинских букв, цифр, дефисов или подчёркиваний.')
 requireValue(typeof password==='string'&&password.length>0&&password.length<=128,'Проверьте пароль.')
 const register=path.endsWith('/register')
 const ip=request.headers.get('cf-connecting-ip')||'unknown'
 await limit(env,(register?'register-ip:':'login-ip:')+await digest(ip),register?12:100)
 await limit(env,'account:'+username,register?5:10)
 if(register){
  requireValue(username!=='admin','Этот логин недоступен.',409)
  requireValue(password.length>=12,'Пароль должен содержать не менее 12 символов.')
  const result=await env.DB.prepare('INSERT INTO accounts(username,password_hash) VALUES(?,?) ON CONFLICT(username) DO NOTHING').bind(username,await passwordHash(password)).run()
  requireValue(result.meta.changes===1,'Этот логин недоступен.',409)
 }else{
  const row=username==='admin'?null:await env.DB.prepare('SELECT password_hash FROM accounts WHERE username=?').bind(username).first()
  requireValue(await verifyPassword(password,username==='admin'?env.ADMIN_PASSWORD_HASH:row?.password_hash),'Неверный логин или пароль.',401)
 }
 const old=token(request);if(old)await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await digest(old)).run()
 await env.DB.prepare('DELETE FROM sessions WHERE expires<=?').bind(Date.now()).run()
 const t=randomHex(32),age=60*60*24*7
 await env.DB.prepare('INSERT INTO sessions(token_hash,username,expires) VALUES(?,?,?)').bind(await digest(t),username,Date.now()+age*1000).run()
 const res=json({signedIn:true,admin:username==='admin',owner:username==='admin',username},register?201:200)
 res.headers.set('Set-Cookie',cookie(request,t,age));return res
}
function normalize(input,kind,catalog,roles){
  requireValue(input&&idPattern.test(input.id)&&typeof input.id==='string','ID должен содержать латинские буквы, цифры и дефисы.')
  const title=dual(input.title,180), description=dual(input.description,12000)
  requireValue(title.ru&&description.ru,'Заполните русское название и описание.')
  const links=list(input.links,40,v=>{const label=textValue(v.label,100),url=textValue(v.url,2048);requireValue(label&&validHttps(url),'Проверьте подпись и HTTPS-адрес ссылки.');return {label,url}})
  const images=list(input.images,40,v=>{const url=textValue(v,2048);requireValue(validHttps(url)||/^\/(media|uploads)\/[a-zA-Z0-9/_-]+\.(?:png|webp|jpe?g)$/.test(url),'Укажите HTTPS-адрес изображения или загрузите файл.');return url})
  return {id:input.id,title,description,subtitle:dual(input.subtitle,220),instructions:dual(input.instructions,12000),nickname:textValue(input.nickname,120),links,images,tags:list(input.tags,40,v=>textValue(v,90)).filter(Boolean),
    roleIds:kind==='members'?ids(input.roleIds,Object.keys(roles)):[],memberIds:kind!=='members'?ids(input.memberIds,catalog.members.map(m=>m.id)):[],eventIds:kind==='projects'?ids(input.eventIds,catalog.events.map(e=>e.id)):[]}
}
async function saveEntry(request,env,kind,seed,roles){
  const input=await readJson(request),catalog=await readCatalog(env.DB,seed)
  const entry=normalize(input,kind,catalog,roles)
  const old=catalog[kind].find(r=>r.id===entry.id)
  requireValue(input.revision===(old?.revision??-1),'Карточка уже изменилась. Откройте свежую версию.',409)
  const payload=JSON.stringify(entry)
  const result=(old?.revision??0)>0
    ?await env.DB.prepare('UPDATE catalog_entries SET payload=?,revision=revision+1 WHERE kind=? AND id=? AND revision=?').bind(payload,kind,entry.id,old.revision).run()
    :await env.DB.prepare('INSERT INTO catalog_entries(kind,id,revision,payload) VALUES(?,?,1,?) ON CONFLICT(kind,id) DO NOTHING').bind(kind,entry.id,payload).run()
  requireValue(result.meta.changes===1,'Другой редактор уже сохранил эту карточку.',409)
  return json({...entry,revision:(old?.revision||0)+1})
}
async function upload(request,bucket){
  const data=await bytes(request,5*1024*1024),head=new TextDecoder('latin1').decode(data.slice(0,12))
  let ext,type
  if(head.startsWith('RIFF')&&head.slice(8)==='WEBP'){ext='webp';type='image/webp'}
  else if(data[0]===255&&data[1]===216&&data[2]===255){ext='jpg';type='image/jpeg'}
  else if([137,80,78,71,13,10,26,10].every((v,i)=>data[i]===v)){ext='png';type='image/png'}
  else throw new HttpError(415,'Поддерживаются WebP, JPEG и PNG.')
  const key=crypto.randomUUID()+'.'+ext
  await bucket.put(key,data,{httpMetadata:{contentType:type}})
  return json({url:'/uploads/'+key},201)
}
export function createApi(seed,roles){
  return async function api(request,env){
    try{
      const u=new URL(request.url),path=u.pathname.replace(/\/$/,'')
      if(path.startsWith('/uploads/')){
        requireValue(['GET','HEAD'].includes(request.method),'Метод не поддерживается.',405)
        const key=path.slice(9);requireValue(filePattern.test(key),'Файл не найден.',404)
        const obj=await env.BUCKET.get(key);requireValue(obj,'Файл не найден.',404)
        return new Response(request.method==='HEAD'?null:obj.body,{headers:{'Content-Type':obj.httpMetadata.contentType,'Cache-Control':'public,max-age=31536000,immutable','X-Content-Type-Options':'nosniff'}})
      }
      if(path==='/api/catalog'&&request.method==='GET')return json(await readCatalog(env.DB,seed))
      if(path.startsWith('/api/auth/'))return await auth(request,env,path,u)
      const user=await identity(request,env)
      if(path==='/api/session'&&request.method==='GET')return json(user)
      requireValue(user.admin,'Для этого действия нужны права администратора.',user.signedIn?403:401)
      requireValue(request.method==='POST','Метод не поддерживается.',405)
      sameOrigin(request,u)
      if(path==='/api/uploads')return await upload(request,env.BUCKET)
      const kind=path.split('/').pop()
      requireValue(['projects','members'].includes(kind)&&path==='/api/catalog/'+kind,'Адрес не найден.',404)
      return await saveEntry(request,env,kind,seed,roles)
    }catch(error){if(error instanceof HttpError)return json({error:error.message},error.status);console.error('Catalogue operation failed',error.name);return json({error:'Не удалось выполнить операцию. Попробуйте ещё раз.'},500)}
  }
}
