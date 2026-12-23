import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
const catalog = {}
for (const kind of ['projects','members','events']) {
  catalog[kind] = readdirSync('data/'+kind).filter(n=>n.endsWith('.json')).sort().map(file=>{
    const row=JSON.parse(readFileSync('data/'+kind+'/'+file,'utf8'))
    if(file!==row.id+'.json')throw new Error('ID does not match filename: '+file)
    return {...row, revision:0}
  })
}
const order=['glossa','kodik','resume-ai','cp-tracker','akim','dier','aleks']
for (const kind of ['members','projects']) catalog[kind].sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):999)-(order.includes(b.id)?order.indexOf(b.id):999))
writeFileSync('data/seed.generated.json',JSON.stringify(catalog))
