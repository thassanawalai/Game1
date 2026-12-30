const http=require('http'),os=require('os'),fs=require('fs'),crypto=require('crypto')
const rooms=new Map(), port=Number(process.env.PORT||8134)
const files=new Map([['/','index.html'],['/index.html','index.html'],['/style.css','style.css'],['/assets/hero.webp','assets/hero.webp']])
for (let sub of ['heroes','maps']) for(let name of fs.readdirSync(__dirname+'/assets/'+sub)){
 if(name.endsWith('.webp'))files.set('/assets/'+sub+'/'+name,'assets/'+sub+'/'+name)
}
const limits=new Map()
setInterval(()=>limits.clear(),60000)
function handle({action,room,token,hero,nick,x,y,i}){
 if(action==='create'||action==='join'){
 if(![0,1,2,3].includes(hero))return {error:'เลือกตัวละคร'}
}
 if(action==='create'){if(rooms.size>=200)return {error:'ห้องเต็มแล้ว'};do room=String(crypto.randomInt(100000,1000000));while(rooms.has(room));rooms.set(room,{players:new Map(),done:[]})}
 let r=rooms.get(room);if(!r)return {error:'ไม่พบห้อง กรุณาตรวจรหัสอีกครั้ง'}
 let added=false
 if(action==='create'||action==='join'){
 if(![0,1,2,3].includes(hero))return {error:'เลือกตัวละคร'}
 if([...r.players.values()].some(u=>u.hero===hero))return {error:'เพื่อนเลือกตัวนี้แล้ว ลองเลือกตัวอื่นนะ'}
 token=crypto.randomUUID();r.players.set(token,{hero,nick:String(nick).slice(0,14),x:50,y:50})
 }
 let u=r.players.get(token);if(!u)return {error:'กรุณาเข้าห้องใหม่'}
 r.ts=u.ts=Date.now()
 if(action==='leave')r.players.delete(token)
 if(action==='sync'&&Number.isFinite(x)&&Number.isFinite(y)){u.x=x;u.y=y}
 if(action==='finish'&&Number.isInteger(i)&&i>=0&&i<8&&!r.done.includes(i)){r.done.push(i);added=true}
 return {room,token,people:[...r.players.values()],done:r.done,added}
}
setInterval(()=>{for(let [k,r] of rooms){for(let [id,u] of r.players)if(Date.now()-u.ts>180000)r.players.delete(id);if(Date.now()-r.ts>3600000)rooms.delete(k)}},30000)
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const path=req.url.split('?')[0]
 if(path==='/health')return res.end('ok')
 if((req.method==='GET'||req.method==='HEAD')&&files.has(path)){
 const f=files.get(path)
 res.setHeader('Content-Type',f.endsWith('.webp')?'image/webp':f.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8')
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
