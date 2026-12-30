const seaArt=['assets/heroes/sea0.webp','assets/heroes/sea1.webp','assets/heroes/sea2.webp','assets/heroes/sea3.webp']
const species=['เต่าทะเล','ปลาการ์ตูน','วาฬ','หมึกสาย']
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let game=null
function dismissGame(){game=null;closeBox()}
function challenge(z){
 const a=L.stations[z]
 if(!a||!L.reach(state,me,'game',z))return
 game={z,wait:false}
 box('<div class="gamehead">'+Actors.draw(hero)+'<b>'+a[3]+'</b><button onclick="dismissGame()">กลับทะเล ×</button></div><div id="board"></div><div id="status" aria-live="polite"></div>')
 $('board').parentNode.classList.add('puzzlePanel')
 ;[null,sortWaste,jigsaw,memory,turtle,signal,pipes,crate][z](game)
}
function later(g,ms,fn){setTimeout(()=>{if(game===g&&$('board'))fn()},ms)}
function puzzled(text){
 Actors.react(document.querySelector('.gamehead .actor'),'confused',1150)
 if(text)statusText(text)
}
function statusText(text){if($('status'))$('status').textContent=text}
function stage(body,description,feedback=''){
 $('board').innerHTML='<p class=instructions>'+description+'</p>'+body
 statusText(feedback)
}
function success(g){
 if(game!==g||g.finished)return
 g.finished=true;g.wait=true
 Actors.react(document.querySelector('.gamehead .actor'),'happy')
 statusText('เยี่ยมมาก! ทำสำเร็จแล้ว')
 later(g,650,()=>{
  const repeat=done.includes(g.z)
  dismissGame()
  if(repeat)notify('เล่นซ้ำสำเร็จ • คะแนนเดิมยังอยู่')
  else submit('game',g.z)
 })
}
function controls(g,handler){
 $('board').onclick=e=>{
 const b=e.target.closest('[data-k]')
 if(b&&!b.disabled&&game===g&&!g.wait&&!g.finished)handler(+b.dataset.k,b)
 }
}
const tile=(k,txt,css='',extra='')=>'<button data-k="'+k+'" class="'+css+'" '+extra+'>'+txt+'</button>'
function sortWaste(g){
 g.deck=shuffle([['🧴','ขวดน้ำสะอาด',0],['🥫','กระป๋องล้างแล้ว',0],['🍬','ซองลูกอมหลายชั้น',1],['🥡','กล่องโฟมเปื้อนอาหาร',1],['🍌','เปลือกกล้วย',2],['🍉','เปลือกแตงโม',2]])
 g.n=0
 const bins=['รีไซเคิล','ทั่วไป','เศษอาหาร']
 function draw(){
 const a=g.deck[g.n]
 stage('<div class=sortObject><span>'+a[0]+'</span> '+a[1]+'</div><div class=binset>'+bins.map((b,i)=>tile(i,'<span class="bin '+['green','pink','yellow'][i]+'">'+['♻','••','❧'][i]+'</span>'+b)).join('')+'</div>','แตะถังที่เหมาะกับของแต่ละชิ้น • '+g.n+'/6')
 }
 controls(g,(i,b)=>{
 const d=g.deck[g.n][2]
 if(i!==d)return puzzled(['ของชิ้นนี้สะอาดและนำกลับไปแปรรูปได้','วัสดุหลายชั้นหรือเปื้อนมาก แยกรีไซเคิลได้ยาก','เปลือกผลไม้นำไปทำปุ๋ยได้'][d])
 b.classList.add('right');g.n++
 if(g.n===6)return success(g)
 g.wait=true;statusText('ถูกต้อง!');later(g,340,()=>{g.wait=false;draw()})
 });draw()
}
function jigsaw(g){
 g.pic=-1
 stage('<div class=seapick>'+species.map((n,i)=>tile(i,'<img src="'+seaArt[i]+'">'+n)).join('')+'</div>','เลือกภาพสัตว์ทะเลที่อยากต่อ','กลับมาเล่นซ้ำเพื่อเลือกรูปอื่นได้')
 function draw(){
 let n=g.order.filter((v,i)=>v===i).length
 stage('<div class=jigrow><div class=jig>'+g.order.map((v,i)=>tile(i,'',i===g.selected?'picked':'','aria-label="ช่อง '+(i+1)+'" style="background-image:url('+seaArt[g.pic]+');background-position:'+(v%3*50)+'% '+(Math.floor(v/3)*50)+'%"')).join('')+'</div><div class=example><img src="'+seaArt[g.pic]+'">'+species[g.pic]+'<br>'+n+' / 9</div></div>','แตะภาพ 2 ชิ้นเพื่อสลับที่ให้เหมือนภาพตัวอย่าง',g.selected<0?'เลือกชิ้นแรก':'เลือกอีกชิ้นเพื่อสลับตำแหน่ง')
 if(n===9)success(g)
 }
 controls(g,i=>{
 if(g.pic<0){
 g.pic=i;g.order=shuffle([0,1,2,3,4,5,6,7,8]);if(g.order.every((a,j)=>a===j))g.order.reverse();g.selected=-1
 }else if(g.selected<0)g.selected=i
 else{let a=g.selected;if(i!==a&&(g.order[a]===a||g.order[i]===i))puzzled();[g.order[a],g.order[i]]=[g.order[i],g.order[a]];g.selected=-1}
 draw()
 })
}
function memory(g){
 g.deck=shuffle([0,1,2,3,0,1,2,3]);g.matched=[];g.up=[]
 function draw(){
 stage('<div class=cards>'+g.deck.map((a,i)=>tile(i,g.up.includes(i)||g.matched.includes(i)?'<img src="'+seaArt[a]+'" alt="'+species[a]+'">':'?',g.matched.includes(i)?'matched':'','aria-label="การ์ด '+(i+1)+'"')).join('')+'</div>','แตะเปิดการ์ดหาเพื่อนชนิดเดียวกัน • '+g.matched.length/2+'/4 คู่')
 }
 controls(g,i=>{
 if(g.up.includes(i)||g.matched.includes(i))return
 g.up.push(i);draw()
 if(g.up.length===2){
 let [a,b]=g.up
 if(g.deck[a]===g.deck[b]){
 g.matched.push(a,b);g.up=[];draw();statusText('พบคู่'+species[g.deck[a]]+'แล้ว')
 if(g.matched.length===8)success(g)
 }else{g.wait=true;puzzled('ลองจำตำแหน่งไว้แล้วเปิดใหม่');later(g,930,()=>{g.wait=false;g.up=[];draw()})}
 }
 });draw()
}
function nextTo(a,b){return Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1}
function squares(g,title,desc){
 stage('<div class=tiles>'+Array.from({length:25},(_,i)=>{
 let step=nextTo(g.pos,i)&&!g.walls.includes(i)
 return tile(i,g.walls.includes(i)?'🪨':g.pos===i?g.actor:g.box===i?'📦':i===g.end?g.goal:step?'•':'',g.walls.includes(i)?'wall':i===g.end?'end':step?'step':'','aria-label="ช่อง '+i+'"')
 }).join('')+'</div>',title,desc)
}
function turtle(g){
 Object.assign(g,{pos:20,end:4,actor:'🐢',goal:'🌊',walls:[2,5,7,9,11,14,16,18,23]})
 function draw(){squares(g,'แตะช่องข้างตัวเต่าเพื่อเปิดทางไปทะเล 🌊','ไปได้ทีละช่อง บน ล่าง ซ้าย หรือขวา')}
 controls(g,i=>{if(!nextTo(g.pos,i)||g.walls.includes(i))return puzzled('แตะช่องติดกับเต่าที่ไม่มีหินขวาง')
 g.pos=i;draw();if(i===g.end)success(g)})
 draw()
}
function signal(g){
 const marks=['●','▲','■','♥']
 g.seq=shuffle([0,1,2,3]).slice(0,3);g.seq.push(Math.floor(Math.random()*4))
 stage('<div class=lamps>'+marks.map((v,i)=>tile(i,v,'lamp l'+i)).join('')+'</div>'+tile(4,'ดูอีกครั้ง','again'),'ดูไฟบนทุ่นแล้วแตะตามลำดับ 4 ครั้ง')
 function blink(){
 g.wait=true;g.n=0;statusText('ดูให้ดีนะ…')
 g.seq.forEach((v,i)=>{
 const b=$('board').querySelector('[data-k="'+v+'"]')
 later(g,480+i*850,()=>b.classList.add('lit'))
 later(g,1080+i*850,()=>b.classList.remove('lit'))
 })
 later(g,3780,()=>{g.wait=false;statusText('ตาคุณแล้ว • 0/4')})
 }
 controls(g,(i,b)=>{
 if(i===4)return blink()
 if(i!==g.seq[g.n]){g.n=0;puzzled('ลองเริ่มใหม่ หรือกดดูอีกครั้ง');return}
 g.n++;b.classList.add('lit');later(g,220,()=>b.classList.remove('lit'));statusText('ถูกแล้ว • '+g.n+'/4')
 if(g.n===4)success(g)
 });blink()
}
function pipes(g){
 // Port masks: N=1 E=2 S=4 W=8. The supply and outlet sit outside cells 0 and 8.
 const rot=v=>((v<<1)&15)|(v>>3)
 g.mask=[10,10,12,6,10,9,3,10,10].map(x=>{let r=1+Math.floor(Math.random()*3);while(r--)x=rot(x);return x})
 function draw(){
 const seen=new Set(),q=g.mask[0]&8?[0]:[]
 while(q.length){
 let i=q.pop();if(seen.has(i))continue;seen.add(i)
 ;[-3,1,3,-1].forEach((d,j)=>{
 if((j===1&&i%3===2)||(j===3&&i%3===0))return
 if((g.mask[i]&(1<<j))&&(g.mask[i+d]&(1<<((j+2)%4))))q.push(i+d)
 })
 }
 stage('<div class=water><span>💧</span><div class=tubes>'+g.mask.map((m,i)=>tile(i,'<svg viewBox="0 0 60 60">'+['30 0','60 30','30 60','0 30'].map((end,n)=>m&(1<<n)?'<path d="M30 30 L'+end+'"/>':'').join('')+'</svg>',seen.has(i)?'wet':'','aria-label="หมุนท่อ '+(i+1)+'"')).join('')+'</div><span>🧴</span></div>','แตะหมุนท่อให้น้ำจากซ้ายบนไหลถึงขวดขวาล่าง','ท่อสีฟ้าคือส่วนที่น้ำไหลถึงแล้ว')
 if(seen.has(8)&&(g.mask[8]&2))success(g)
 else if(g.flow>seen.size)puzzled('น้ำไหลได้สั้นลง ลองหมุนท่อให้ต่อกันนะ')
 g.flow=seen.size
 }
 controls(g,i=>{g.mask[i]=rot(g.mask[i]);draw()});draw()
}
function crate(g){
 Object.assign(g,{pos:21,end:8,actor:'🦀',goal:'◎',box:16,walls:[0,4,7,14,20,24],history:[]})
 function draw(){squares(g,'แตะช่องข้างปูเพื่อเดิน ดันลังไปที่ ◎',hero===2?'คุริมังจูดันลังได้ในครั้งเดียว':'แตะลังซ้ำเพื่อออกแรงดัน')
 $('board').querySelector('.tiles').insertAdjacentHTML('afterend',tile(25,'ถอย 1 ก้าว','undo'))}
 controls(g,i=>{
 if(i===25){if(g.history.length)[g.pos,g.box]=g.history.pop();g.push=false;draw();return}
 if(!nextTo(g.pos,i)||g.walls.includes(i))return puzzled('แตะช่องที่อยู่ติดกับปู')
 let to=g.box
 if(i===g.box){
 to=i+i-g.pos
 if(to<0||to>=25||!nextTo(i,to)||g.walls.includes(to))return puzzled('ทางตันแล้ว ลองถอย 1 ก้าว')
 if(hero!==2&&!g.push){g.push=true;return statusText('อีกนิด! แตะลังอีกครั้ง')}
 }
 g.history.push([g.pos,g.box]);g.pos=i;g.box=to;g.push=false;draw()
 if(g.box===g.end)success(g)
 });draw()
}
