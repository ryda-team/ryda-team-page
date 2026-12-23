import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import {pbkdf2Sync,randomBytes} from 'node:crypto'
import {createApi} from '../server/catalog-api.mjs'
import {localBindings} from '../server/local-store.mjs'
const read=f=>JSON.parse(readFileSync(f))
test('catalog, registration, single administrator, CSRF, revision conflicts, uploads and logout',async()=>{
 const seed=read('data/seed.generated.json'),roles=read('data/roles/catalog.json'),api=createApi(seed,roles)
 const dir=mkdtempSync(resolve('.ryda-test-')),salt=randomBytes(16).toString('hex'),password=randomBytes(20).toString('hex')
 try{
  const env={...localBindings(dir),ADMIN_PASSWORD_HASH:salt+':'+pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex')}
  function call(path,cookie,body,origin='https://team.test'){
   const headers={'origin':origin,'content-type':'application/json'}
   if(cookie)headers.cookie=cookie
   return api(new Request('https://team.test'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),env)
  }
  const cookie=r=>r.headers.get('set-cookie').split(';')[0]
  assert.equal(seed.projects.length,5);assert.equal(seed.members.length,4)
  assert.equal(seed.projects.find(p=>p.id==='cars-rental-app').images.length,5)
  const entry={...seed.projects[0],id:'new-project',revision:-1}
  assert.equal((await call('/api/catalog/projects',undefined,entry)).status,401)
  const reg=await call('/api/auth/register',null,{username:'user1',password})
  assert.equal(reg.status,201);assert.match(reg.headers.get('set-cookie'),/HttpOnly.*SameSite=Strict.*Secure/)
  const user=cookie(reg)
  assert.equal((await call('/api/catalog/projects',user,entry)).status,403)
  assert.equal((await call('/api/auth/register',null,{username:'ADMIN',password})).status,409)
  assert.equal((await call('/api/auth/login',null,{username:'admin',password:'wrong'})).status,401)
  const login=await call('/api/auth/login',null,{username:'admin',password})
  assert.equal(login.status,200);const admin=cookie(login)
  assert.equal((await (await call('/api/session',admin)).json()).admin,true)
  assert.equal((await call('/api/catalog/projects',admin,entry,'https://different.test')).status,403)
  assert.equal((await call('/api/admins',admin,{action:'grant',email:'someone@example.com'})).status,404)
  const updated=await (await call('/api/catalog/projects',admin,entry)).json()
  assert.equal(updated.revision,1)
  assert.equal((await call('/api/catalog/projects',admin,entry)).status,409)
  const race=await Promise.all([call('/api/catalog/projects',admin,updated),call('/api/catalog/projects',admin,updated)])
  assert.deepEqual(race.map(r=>r.status).sort(),[200,409])
  const m=await (await call('/api/catalog/members',admin,{...seed.members[0],roleIds:['developer']})).json()
  assert.deepEqual(m.roleIds,['developer'])
  const image=readFileSync('public/media/members/akim.webp')
  const upload=await api(new Request('https://team.test/api/uploads',{method:'POST',headers:{origin:'https://team.test',cookie:admin},body:image}),env)
  assert.equal(upload.status,201)
  const {url}=await upload.json(),media=await call(url)
  assert.equal(media.headers.get('content-type'),'image/webp');assert.deepEqual(Buffer.from(await media.arrayBuffer()),image)
  assert.equal((await call('/api/auth/logout',admin,{})).status,200)
  assert.equal((await call('/api/catalog/projects',admin,updated)).status,401)
  assert.equal((await call('/api/auth/logout',user,{})).status,200)
  const relog=await call('/api/auth/login',null,{username:'user1',password})
  assert.equal(relog.status,200);assert.equal((await relog.json()).admin,false)
 }finally{rmSync(dir,{recursive:true,force:true})}
})
