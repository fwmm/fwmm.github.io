import {createServer} from 'node:http'
import {readFileSync,statSync,mkdirSync,readdirSync,realpathSync} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
import {spawnSync} from 'node:child_process'
const port=Number(process.env.PORT||4173)
const root=resolve('.preview')
const clients=new Set()
function build(){
  const result=spawnSync(process.execPath,['build.mjs','--preview'],{stdio:'inherit'})
  if(result.status!==0)return console.error('Fix the error and save again.')
  console.log('Updated preview')
  for(const client of clients)client.write('data: reload\n\n')
}
mkdirSync('drafts',{recursive:true})
build()
function snapshot(){
  const files=['about.pt.md','about.en.md','build.mjs','posts.mjs']
  for(const dir of ['content','assets','drafts']){
    for(const path of readdirSync(dir,{recursive:true}))files.push(dir+'/'+path)
  }
  return files.sort().map(f=>f+':'+statSync(f,{throwIfNoEntry:false})?.mtimeMs).join('|')
}
let last=snapshot()
setInterval(()=>{
  try{
    const now=snapshot()
    if(now!==last){last=now;build()}
  }catch(error){console.error(error.message)}
},500)
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.xml':'application/xml','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.gif':'image/gif'}
createServer((req,res)=>{
  if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return res.writeHead(403).end()
  res.setHeader('Cache-Control','no-store')
  if(req.url==='/_live.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end("new EventSource('/_events').onmessage=()=>location.reload()")
  if(req.url==='/_events'){
    res.writeHead(200,{'Content-Type':'text/event-stream'})
    clients.add(res);res.write(': live\n\n')
    res.on('close',()=>clients.delete(res));return
  }
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const file=realpathSync(resolve(root,'.'+path+(path.endsWith('/')?'index.html':'')))
    if(!file.startsWith(root+sep))throw Error()
    const body=readFileSync(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(body)
  }catch{res.writeHead(404).end('Page not found')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
