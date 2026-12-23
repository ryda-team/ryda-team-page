import next from 'next'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {createApi} from '../server/catalog-api.mjs'
import {localBindings} from '../server/local-store.mjs'
const port=Number(process.env.PORT||3000)
const localOrigin='http://127.0.0.1:'+port
const app=next({dev:true,hostname:'127.0.0.1',port}),handler=app.getRequestHandler()
const env={...localBindings('.local'),ADMIN_PASSWORD_HASH:process.env.ADMIN_PASSWORD_HASH}
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const api=createApi(read('data/seed.generated.json'),read('data/roles/catalog.json'))
await app.prepare()
createServer(async(req,res)=>{
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)){res.writeHead(403).end();return}
  const url=new URL(req.url,'http://'+req.headers.host)
  if(!url.pathname.startsWith('/api/')&&!url.pathname.startsWith('/uploads/'))return await handler(req,res)
  const headers=new Headers()
  for(const name of ['origin','content-type','content-length','sec-fetch-site','cookie'])if(req.headers[name])headers.set(name,req.headers[name])
  const r=await api(new Request(url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:req,duplex:'half'}),env)
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))
 }catch{res.writeHead(500).end()}
}).listen(port,'127.0.0.1',()=>console.log('RYDA development site at '+localOrigin))
