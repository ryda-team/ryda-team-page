import {readFileSync,writeFileSync,mkdirSync,readdirSync,cpSync} from 'node:fs'
import {join,extname} from 'node:path'
const files={}
const types={'.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon'}
function collect(root,prefix=''){
 for(const entry of readdirSync(root,{withFileTypes:true})){
  const disk=join(root,entry.name),url=prefix+'/'+entry.name
  if(entry.isDirectory())collect(disk,url)
  else files[url]=[types[extname(url)]||'application/octet-stream',readFileSync(disk).toString('base64')]
 }
}
collect('out')
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
cpSync('.openai/hosting.json','dist/.openai/hosting.json')
const api=readFileSync('server/catalog-api.mjs','utf8')
const seed=readFileSync('data/seed.generated.json','utf8'),roles=readFileSync('data/roles/catalog.json','utf8')
writeFileSync('dist/server/index.js',api+'\nconst api=createApi('+seed+','+roles+');\nconst files='+JSON.stringify(files)+';\n'+readFileSync('server/site.mjs','utf8'))
