const L=Lagoon, key='ocean-missions-3', W=2400,H=1600
let state,me,seen=[],open=false,keys={},dx=0,dy=0,last=0,camX=0,camY=0,scale=1,acting=false,toast='',until=0,zone=-1,found=[],lastSave=0
const locs=[[505,260],[1150,210],[1870,240],[2130,820],[1915,1345],[1160,1340],[440,1155],[335,740]]
const zoneAt=p=>locs.map(([x,y],i)=>[i,L.distance(p,x,y)]).sort((a,b)=>a[1]-b[1])[0][0]
const art={
cup:'<path fill="#fff7de" d="M15 19h34l-5 36H20Z"/><path fill="#ffbbcd" d="M16 27h32l-2 17H18Z"/><path d="M31 18V7l11-3" fill="none"/><rect x="10" y="14" width="44" height="8" rx="4" fill="#9cdedf"/>',
wrap:'<path fill="#ffb9d3" d="M9 8h46l-4 9 2 29 3 10H8l4-10V17Z"/><path d="M12 17h40M12 46h40"/><circle cx="32" cy="31" r="9" fill="#ffed9b"/>',
can:'<rect x="15" y="9" rx="9" width="34" height="47" fill="#ff967e"/><path fill="#ffe9a2" d="M15 19h34v23H15Z"/><ellipse cx="32" cy="10" rx="16" ry="5" fill="#f4ffff"/><path d="M28 10h6M26 30h1m10 0h1"/>',
crate:'<rect x="6" y="9" width="52" height="46" rx="6" fill="#e7a66f"/><path d="M12 16l40 32M12 48l40-32M6 17h52M6 47h52"/>',
glass:'<path d="M32 5 61 55H3Z" fill="#ffe18f"/><path d="M32 23V37M32 45v1" stroke-width="6"/>',
board:'<path d="M32 6v53" stroke-width="7"/><path d="M6 10h40l12 13-12 14H6Z" fill="#ffd080"/><path d="M19 24h22"/>'
}
const symbols={bottle:'🧴',can:'🥫',wrap:'🍬',cup:'🥤',bag:'🛍️',glass:'⚠️',flask:'🍶',tote:'👜',crate:'📦',board:'🪧',flag:'🛟',shop:'🏪',sign:'🚩',basket:'🧺'}
function icon(k){
 if(art[k])return '<svg width=60 height=60 viewBox="0 0 64 64" stroke="#393144" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+art[k]+'</svg>'
 const green=k==='green'
 if(green||k==='pink')return '<span class="bin '+k+'">'+(green?'♻':'••')+'</span>'
 if(k==='bottle')return '<span class=bottle></span>'
 if(k==='bag')return '<span class=plastic>·ᴗ·</span>'
 return symbols[k]}
function read(){try{saved=JSON.parse(localStorage.getItem(key))}catch(e){storageOK=false}}
function save(){if(room||!me)return;saved={hero,nick,state,me,seen,done,found};try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){storageOK=false}}
function resume(){({hero,nick,state,me,seen,done,found}=saved);play(false)}
function start(){nick=safe($('nick').value.trim())||names[hero];story(0)}
async function enter(){
 if(pending)return
 if(!mode&&saved&&saved.done.length<8){
 page('<h2>มีการผจญภัยที่บันทึกไว้</h2><p>เริ่มใหม่จะแทนที่เกมเดิม</p>'+row(B('เล่นต่อ','resume()'),B('เริ่มใหม่','beginSolo()','go')));return}
 if(!mode)return beginSolo()
 pending=true
 const old=app.firstElementChild
 try{const r=await api(mode===1?'create':'join',{room:mode===1?'':code,nick,hero})
 if(!old.isConnected){api('leave',{room:r.room,token:r.token}).catch(()=>{});return}
 room=r.room;token=r.token;people=r.people;me=L.player(hero,nick);state=r.state;found=[];seen=[];play(true);sync(++epoch)
 }catch(e){if(old.isConnected){choose();$('msg').textContent=e.message}}finally{pending=false}
}
function beginSolo(){me=L.player(hero,nick);state=L.fresh();seen=[];found=[];play(true);save()}
function intro(){box((room?'<h2>เลขห้อง '+room+'</h2>':'<b>ด่าน 1 • ชายหาดแห่งขยะ</b>')+'<h2>ออกสำรวจ 8 โซน</h2><p>ลากจอยซ้ายหรือกดปุ่มลูกศรเพื่อว่ายน้ำ<br>ว่ายเข้าใกล้แล้วแตะของเพื่อเก็บ แตะถังเพื่อทิ้ง</p><p>แตะป้ายเกมเมื่ออยู่ใกล้เพื่อเล่นมินิเกมทั้ง 7 จุด<br>แผนที่ย่อจะแสดงจุดส่งของเป็นสีเหลือง</p>'+B('ลงทะเล','closeBox()','go'))}
function play(tutorial){
 game=null;
 stopMove();document.body.classList.add('seaMode');running=true;open=false;acting=false;until=0;zone=-1;done=L.completed(state)
 app.innerHTML='<div id=world><div id=lagoon><div id=props></div><div id=others></div><div id=me class=player>'+Actors.draw(hero)+'<span class=tag>'+safe(nick)+'</span></div></div><div id=top>'+B('☰','menu()')+'<button onclick="list()" id=score></button></div><div id=area></div><div id=mini><div id=viewfinder></div><div id=dots></div><i id=you></i></div><div id=pad class=pad><div id=knob></div></div><div id=guide><div id=cargo></div><div id=hint></div></div></div>'
 $('props').onclick=e=>{
 const b=e.target.closest('[data-hit]')
 if(!b||open||acting)return
 let type=b.dataset.hit,id=+b.dataset.id
 if(!L.reach(state,me,type,id)){notify('ว่ายเข้าใกล้อีกนิดแล้วแตะอีกครั้ง');paint();return}
 stopMove()
 if(type==='game')challenge(id);else submit(type,id)
 }
 const pad=$('pad')
 function drag(e){const r=pad.getBoundingClientRect(),a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5,f=Math.max(.2,Math.hypot(a,b));dx=a/f;dy=b/f;$('knob').style.transform='translate('+dx*54+'%,'+dy*54+'%)'}
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);drag(e)}
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))drag(e)}
 pad.onlostpointercapture=stopMove
 pad.onpointerup=pad.onpointercancel=stopMove
 app.scrollTop=0;render();open=tutorial;paint()
 if(done.length===8)win();else if(tutorial)intro()
}
function stopMove(){dx=dy=0;keys={};if($('knob'))$('knob').style.transform=''}
const pos=(x,y)=>'left:'+x+'px;top:'+y+'px'
const pct=(x,y)=>'left:'+x/W*100+'%;top:'+y/H*100+'%'
function render(){
 if(!running)return
 done=L.completed(state)
 $('score').textContent=(room?'ห้อง '+room+'  ':'ภารกิจ ')+done.length+'/8 • '+done.length*100+' ★'
 function point(x,y,type,i,art,label,css){
 return '<button id="'+type+i+'" class="thing '+css+'" data-hit="'+type+'" data-id="'+i+'" style="'+pos(x,y)+'" aria-label="'+label+'"><div>'+art+'</div><small>'+label+'</small></button>'
 }
 $('props').innerHTML=L.docks.map(([x,y,name,k],i)=>point(x,y,'drop',i,icon(k),name,'dock')).join('')+
 L.objects.map(o=>state.delivered.includes(o.id)||state.holders[o.id]!=null?'':point(o.x,o.y,'take',o.id,icon(o.kind),o.label,'item')).join('')+
 L.stations.map((a,i)=>a?point(a[0],a[1],'game',i,a[2],(done.includes(i)?'✓ ':'')+a[3],'station'+(done.includes(i)?' solved':'')):'').join('')
 const bag=L.carried(state,me)
 $('cargo').textContent='กระเป๋า '+bag.length+'/'+L.cap(me)+(bag.length?' • '+bag.map(o=>o.kind==='glass'?'พิกัด':o.label).join(' · '):'')
 team();mini()
}
function team(){
 const others=$('others'),friends=people.filter(p=>p.hero!==hero)
 for(const node of [...others.children])if(!friends.some(p=>node.id==='friend'+p.hero))node.remove()
 for(const p of friends){
  let node=$('friend'+p.hero)
  if(!node){node=document.createElement('div');node.className='player';node.id='friend'+p.hero;node.innerHTML=Actors.draw(p.hero)+'<span class=tag></span>';others.appendChild(node)}
  node.lastChild.textContent=safe(p.nick);node.style.cssText=pos(p.x,p.y)
 }
}
function mini(){
 const dest=new Set(L.carried(state,me).map(o=>o.d))
 $('dots').innerHTML=seen.map(i=>'<i class="'+(done.includes(i)?'ok':'known')+'" style="'+pct(...locs[i])+'"></i>').join('')+
 people.filter(p=>p.hero!==hero).map(p=>'<i class=friend style="'+pct(p.x,p.y)+'"></i>').join('')+
 Array.from(dest,i=>'<i class=dest style="'+pct(...L.docks[i])+'"></i>').join('')
}
function notify(s){toast=s;until=performance.now()+1800;setTimeout(()=>{if(running)paint()},1890)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function paint(){
 const w=innerWidth,h=innerHeight
 scale=Math.max(w/965,h/720,Math.min(w,h)/570)
 const vw=w/scale,vh=h/scale
 camX=clamp(me.x-vw/2,0,W-vw);camY=clamp(me.y-vh/2,0,H-vh)
 $('lagoon').style.transform='translate('+(-camX*scale)+'px,'+(-camY*scale)+'px) scale('+scale+')'
 $('me').style.cssText=pos(me.x,me.y)
 $('you').style.cssText=pct(me.x,me.y)
 $('viewfinder').style.cssText=pct(camX,camY)+';width:'+vw/W*100+'%;height:'+vh/H*100+'%'
 let z=zoneAt(me)
 let near=null,newlyFound=null
 for(const el of $('props').children){
 const type=el.dataset.hit,id=+el.dataset.id
 const point=type==='take'?L.objects[id]:type==='drop'?L.docks[id]:L.stations[id]
 let d=type==='take'?L.distance(me,point.x,point.y):L.distance(me,point[0],point[1])
 const visible=d<(hero===1?550:415)&&Math.abs(me.x-el.offsetLeft)<vw*.47&&Math.abs(me.y-el.offsetTop)<vh*.47
 el.style.visibility=d<(hero===1?550:415)?'visible':'hidden'
 const task=type==='game'?id:0
 if(!open&&type!=='drop'&&visible&&!found.includes(task)&&!done.includes(task)){
   found.push(task);newlyFound=task
 }
 let allowed=L.reach(state,me,type,id)
 el.classList.toggle('near',allowed)
 if(allowed){near=el;if(type==='game')z=id;else z=0}
 }
 if(newlyFound!==null)Actors.react($('me').querySelector('.actor'),'discover',1450)
 if(zone!==z){zone=z;if(!seen.includes(z)){seen.push(z);mini()}}
 $('area').textContent=L.zones[z][0]+' • '+L.count(state,z)+'/'+L.total(z)
 const bag=L.carried(state,me)
 let msg=done.includes(z)?'สำรวจโซนอื่น หรือแตะป้ายเพื่อเล่นซ้ำ':L.zones[z][1]
 if(bag.length){let [x,y,n]=L.docks[bag[0].d],dir=Math.round(Math.atan2(y-me.y,x-me.x)*4/Math.PI)
 msg=['→','↘','↓','↙','←','↖','↑','↗'][(dir+8)%8]+' ไปที่ถัง'+n}
 $('me').classList.toggle('overlap',!!near&&Math.hypot(me.x-near.offsetLeft,me.y-near.offsetTop)<60)
 if(near){let t=near.dataset.hit
 msg=t==='game'?'แตะป้าย '+near.getAttribute('aria-label')+' เพื่อเล่น':t==='drop'?'แตะถังเพื่อวางของ':'แตะของเพื่อเก็บเข้ากระเป๋า'}
 $('hint').textContent=performance.now()<until?toast:msg
}
function move(dt){
 if(!running||open)return
 let x=dx+(keys.ArrowRight||0)-(keys.ArrowLeft||0),y=dy+(keys.ArrowDown||0)-(keys.ArrowUp||0)
 if(x||y){
 const v=(hero===0?325:250)*dt/Math.max(1,Math.hypot(x,y))
 me.x=clamp(me.x+x*v,210,2190);me.y=clamp(me.y+y*v,240,1360)
 if(!room&&performance.now()-lastSave>1200){lastSave=performance.now();save()}
 }
 if(x||y||performance.now()<until+150||acting)paint()
}
function frame(t){move(Math.min(.06,(t-last)/1000));last=t;requestAnimationFrame(frame)}
onkeydown=e=>{if(!running||open)return;if(e.key.startsWith('Arrow')){e.preventDefault();keys[e.key]=1}}
onkeyup=e=>delete keys[e.key];window.onblur=stopMove
onresize=()=>{if(running)paint()}
addEventListener('pagehide',()=>{if(running)save()})
function menu(){box('<h2>ชายหาดแห่งขยะ</h2><p>'+safe(nick)+' • '+names[hero]+'</p><p>'+(room?'รหัส '+room+' • '+people.map(p=>safe(p.nick)).join(' / '):storageOK?'บันทึกในเครื่องอัตโนมัติ':'เล่นได้เฉพาะรอบนี้')+'</p><p>จุดชมพูคือตัวเรา สีฟ้าคือเพื่อน สีขาวคือโซนที่พบแล้ว<br>สีเหลืองคือจุดส่งของ สีเขียวคือโซนที่สำเร็จ</p>'+row(B('ดูภารกิจ','list()'),B(room?'ออกจากห้อง':'หน้าหลัก','save();home()'),B('เล่นต่อ','closeBox()','go')))}
function list(){
 box('<h2>สมุดสำรวจ • '+done.length+'/8</h2><div class=tasklist>'+L.zones.map(([name,goal,tip],i)=>'<article><b>'+(done.includes(i)?'✓ ':'')+name+' '+L.count(state,i)+'/'+L.total(i)+'</b><br>'+(done.includes(i)?tip:goal)+'</article>').join('')+'</div>'+row(B('กลับทะเล','closeBox()','go'),B('เมนู','menu()')))
}
function update(s,message){
 const prev=done;state=s;render();paint();save()
 if(game&&done.includes(game.z)&&!prev.includes(game.z))dismissGame()
 let completed=done.filter(i=>!prev.includes(i))
 if(message)notify(message)
 if(message&&message.startsWith('ผิดถัง'))Actors.react($('me').querySelector('.actor'),'confused')
 if(done.length===8&&prev.length<8){game=null;win();return}
 if(completed.length&&!open)box('<div class=reward>'+Actors.draw(hero,'happy')+'</div><b>ภารกิจสำเร็จ • +'+100*completed.length+' ★</b>'+completed.map(i=>'<h2>'+L.zones[i][0]+'</h2><p>'+L.zones[i][2]+'</p>').join('')+B('สำรวจต่อ','closeBox()','go'))
}
async function submit(type,id){
 if(!running||acting||open)return
 if(!L.reach(state,me,type,id))return
 if(!room){const message=L.perform(state,me,type,id);update(state,message);paint();return}
 let e=epoch;acting=true
 try{const r=await api('interact',{x:me.x,y:me.y,type,id});if(epoch===e)update(r.state,r.message)}
 catch(err){if(epoch===e)notify('ติดต่อห้องไม่ได้ ลองอีกครั้ง')}
 finally{if(e===epoch){acting=false;paint()}}
}
async function sync(e){
 if(!room||epoch!==e)return
 try{let r=await api('sync',{x:me.x,y:me.y});if(e!==epoch)return
 people=r.people;team();mini()
 if(!acting&&r.state.version>state.version)update(r.state,'ทีมอัปเดตภารกิจแล้ว')
 }catch(err){if(epoch===e&&running)notify('ตรวจการเชื่อมต่อห้อง')}
 setTimeout(()=>sync(e),320)
}
read();home();requestAnimationFrame(frame)
