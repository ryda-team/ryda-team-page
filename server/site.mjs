// The build supplies the exported Next.js files and the catalog API above.
export default {
 async fetch(request,env){
  const url=new URL(request.url),path=url.pathname
  if(path.startsWith('/api/')||path.startsWith('/uploads/'))return api(request,env)
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  if(/^\/events(?:\/|$)/.test(path)){url.pathname='/members/';url.search='';return Response.redirect(url,301)}
  const direct=path.match(/^\/(members|projects|events)\/([a-z0-9-]+)\/?$/)
  if(direct){url.pathname='/'+direct[1]+'/';url.searchParams.set('id',direct[2]);return Response.redirect(url,302)}
  let decoded;try{decoded=decodeURIComponent(path)}catch{return new Response(null,{status:400})}
  const match=files[decoded]||files[decoded.replace(/\/$/,'')+'/index.html']
  const [type,data]=match||files['/404.html']
  const raw=request.method==='HEAD'?null:Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  return new Response(raw,{status:match?200:404,headers:{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':path.startsWith('/_next/static/')?'public,max-age=31536000,immutable':'no-cache'}})
 }
}
