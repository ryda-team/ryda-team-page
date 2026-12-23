import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join,extname} from 'node:path'
export function localBindings(directory){
 mkdirSync(directory,{recursive:true})
 const sql=new DatabaseSync(join(directory,'catalog.sqlite'))
 sql.exec('CREATE TABLE IF NOT EXISTS applied_migrations (file TEXT PRIMARY KEY)')
 for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort()){
  if(sql.prepare('SELECT file FROM applied_migrations WHERE file=?').get(file))continue
  sql.exec('BEGIN')
  try{sql.exec(readFileSync(join('drizzle',file),'utf8'));sql.prepare('INSERT INTO applied_migrations VALUES(?)').run(file);sql.exec('COMMIT')}
  catch(e){sql.exec('ROLLBACK');throw e}
 }
 function statement(query,params=[]){
  const stmt=sql.prepare(query)
  return {bind:(...args)=>statement(query,args),first:()=>stmt.get(...params),all:()=>({results:stmt.all(...params)}),run:()=>({meta:stmt.run(...params)})}
 }
 const media=join(directory,'uploads');mkdirSync(media,{recursive:true})
 return {DB:{prepare:q=>statement(q)},BUCKET:{
  put:(key,data)=>writeFileSync(join(media,key),data),
  get:key=>existsSync(join(media,key))?{body:readFileSync(join(media,key)),httpMetadata:{contentType:({'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'})[extname(key)]}}:null
 }}
}
