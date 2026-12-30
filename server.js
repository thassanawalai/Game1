const http=require('http'),os=require('os'),fs=require('fs'),crypto=require('crypto')
const rooms=new Map(), port=Number(process.env.PORT||8134)
const files=new Map([['/','index.html'],['/index.html','index.html'],['/style.css','style.css'],['/assets/hero.webp','assets/hero.webp']])
for (let sub of ['heroes','maps']) for(let name of fs.readdirSync(__dirname+'/assets/'+sub)){
 if(name.endsWith('.webp'))files.set('/assets/'+sub+'/'+name,'assets/'+sub+'/'+name)
}
const limits=new Map()
setInterval(()=>limits.clear(),60000)
const L=require('./lagoon')
for (const f of ['lagoon.js','actors.js','games.js','explore.js'])files.set('/'+f,f)
function handle({action,room,token,hero,nick,x,y,type,id}){
 if(action==='create'||action==='join'){
 if(![0,1,2,3].includes(hero))return {error:'เลือกตัวละคร'}
 }
 if(action==='create'){
 if(rooms.size>=200)return {error:'ห้องเต็มแล้ว'}
 do room=String(crypto.randomInt(100000,1000000));while(rooms.has(room))
 rooms.set(room,{players:new Map(),state:L.fresh()})
 }
 const r=rooms.get(room)
 if(!r)return {error:'ไม่พบห้อง กรุณาตรวจรหัสอีกครั้ง'}
 if(action==='create'||action==='join'){
 if([...r.players.values()].some(u=>u.hero===hero))return {error:'เพื่อนเลือกตัวนี้แล้ว ลองเลือกตัวอื่นนะ'}
 token=crypto.randomUUID();r.players.set(token,L.player(hero,String(nick).slice(0,14)))
 }
 const u=r.players.get(token)
 if(!u)return {error:'กรุณาเข้าห้องใหม่'}
 r.ts=u.ts=Date.now()
 if(action==='leave'){L.release(r.state,u);r.players.delete(token)}
 let message=''
 if(['sync','interact'].includes(action)&&Number.isFinite(x)&&Number.isFinite(y)){
 u.x=Math.max(210,Math.min(2190,x));u.y=Math.max(240,Math.min(1360,y))
 if(action==='interact')message=L.perform(r.state,u,type,id)
 }
 return {room,token,people:[...r.players.values()],state:r.state,message}
}
setInterval(()=>{for(let [k,r] of rooms){for(let [id,u] of r.players)if(Date.now()-u.ts>180000){L.release(r.state,u);r.players.delete(id)}if(Date.now()-r.ts>3600000)rooms.delete(k)}},30000)
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const path=req.url.split('?')[0]
 if(path==='/health')return res.end('ok')
 if((req.method==='GET'||req.method==='HEAD')&&files.has(path)){
 const f=files.get(path)
 res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript; charset=utf-8':f.endsWith('.webp')?'image/webp':f.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8')
 return fs.createReadStream(__dirname+'/'+f).pipe(res)
 }
 if(req.method!=='POST'||req.url!=='/team'||!String(req.headers['content-type']).startsWith('application/json')){res.writeHead(404);return res.end()}
 try{let body='';req.setEncoding('utf8');for await(let chunk of req){body+=chunk;if(body.length>2048)throw Error()}
 res.setHeader('Content-Type','application/json');const data=JSON.parse(body)
 if(['join','create'].includes(data.action)){
 const ip=req.socket.remoteAddress
 limits.set(ip,(limits.get(ip)||0)+1)
 if(limits.get(ip)>120)return res.end(JSON.stringify({error:'กรุณารอสักครู่แล้วลองอีกครั้ง'}))
 }
 res.end(JSON.stringify(handle(data)))}catch{res.writeHead(400);res.end()}
}).listen(port,'0.0.0.0',()=>{console.log('http://localhost:'+port);try{for(const a of Object.values(os.networkInterfaces()).flat())if(a.family==='IPv4'&&!a.internal)console.log('Wi-Fi: http://'+a.address+':'+port)}catch{}})
