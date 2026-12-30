// Coordinates are shared by the renderer and the room server.
const Lagoon=(()=>{
const zones=[
['หาดร่มชมพู','เก็บขวดเปล่า 4 ใบ นำไปถังรีไซเคิล','ขวดสะอาดแยกรีไซเคิลได้ เก็บก่อนคลื่นพัดออกทะเล'],
['อ่าวปราสาททราย','แยกกระป๋องและซองขนมลงถังให้ตรงประเภท','กระป๋องสะอาดรีไซเคิลได้ ซองหลายชั้นลงถังทั่วไปของหาดนี้'],
['แนวทุ่น','ตักแก้วลอยน้ำ 3 ใบแล้วส่งจุดรับ','เก็บแก้วที่ลอยได้โดยไม่รบกวนสัตว์น้ำ'],
['เกาะหิน','หาเศษพลาสติก 2 ชิ้นตามซอกหิน นำไปส่ง','เศษขยะเล็ก ๆ อาจถูกสัตว์กินเข้าไปได้'],
['บ้านเต่า','เก็บถุงใส 2 ใบออกจากทางลูกเต่า ระวังแมงกะพรุน','ถุงพลาสติกคล้ายแมงกะพรุนที่เต่าทะเลบางชนิดกิน'],
['จุดเฝ้าระวัง','สังเกตแก้วแตก 2 จุดจากระยะปลอดภัย แล้วแจ้งเจ้าหน้าที่','เมื่อเห็นแก้วแตกให้ถอยห่าง เตือนเพื่อน และแจ้งผู้ใหญ่'],
['ร้านริมหาด','นำขวดเติมน้ำกับถุงผ้าไปให้ร้านใช้ซ้ำ','การเติมน้ำและใช้ถุงผ้าซ้ำช่วยลดของใช้ครั้งเดียว'],
['หาดลูกปู','ขนลังกับป้ายไปจัดจุดแยกขยะ','ตั้งจุดทิ้งขยะให้สะดวกและไม่ขวางทางสัตว์']]
const docks=[
 [735,490,'ถังรีไซเคิล','green'],[1350,290,'ถังทั่วไป','pink'],[2040,510,'จุดรับแก้ว','basket'],[2010,950,'ถังทั่วไป','pink'],[1580,1200,'ถังทั่วไป','pink'],[925,1295,'เจ้าหน้าที่','flag'],[330,1050,'ร้านใช้ซ้ำ','shop'],[425,680,'จุดจัดวาง','sign']]
const objects=[]
function add(z,d,kind,label,...pairs){for(let [x,y] of pairs)objects.push({z,d,kind,label,x,y,id:objects.length})}
add(0,0,'bottle','ขวดเปล่า',[380,405],[545,320],[640,590],[850,350])
add(1,0,'can','กระป๋อง',[1020,435],[1140,285])
add(1,1,'wrap','ซองขนม',[1280,555])
add(2,2,'cup','แก้วใช้แล้ว',[1600,330],[1770,550],[1940,350])
add(3,3,'wrap','เศษพลาสติก',[2110,705],[1835,815])
add(4,4,'bag','ถุงใส',[2060,1150],[1835,1270])
add(5,5,'glass','แก้วแตก',[1340,1280],[1110,1115])
add(6,6,'flask','ขวดเติมน้ำ',[675,1180])
add(6,6,'tote','ถุงผ้า',[450,1280])
add(7,7,'crate','ลัง',[665,870])
add(7,7,'board','ป้าย',[280,850])
const fresh=()=>({delivered:[],holders:{},version:0})
const player=(hero,nick)=>({hero,nick,x:480+hero*52,y:495+hero*18})
const count=(s,z)=>objects.filter(o=>o.z===z&&s.delivered.includes(o.id)).length
const total=z=>objects.filter(o=>o.z===z).length
const completed=s=>zones.map((a,i)=>i).filter(i=>count(s,i)===total(i))
const carried=(s,p)=>objects.filter(o=>s.holders[o.id]===p.hero)
const cap=p=>p.hero===3?4:2
function release(s,p){for(const o of carried(s,p))delete s.holders[o.id];s.version++}
function distance(p,x,y){return Math.hypot(p.x-x,p.y-y)}
function nearby(s,p){
 let a=[]
 objects.forEach(o=>{if(s.delivered.includes(o.id)||s.holders[o.id]!=null)return
 let dist=distance(p,o.x,o.y)
 if(dist<=(o.kind==='glass'?182:86))a.push({type:'take',id:o.id,dist,label:(o.kind==='glass'?'แจ้งพิกัด':o.kind==='crate'?'ยกลัง':o.kind==='cup'?'ตักแก้ว':'เก็บ'+o.label)})})
 docks.forEach(([x,y,name],i)=>{let dist=distance(p,x,y);if(dist<=94)a.push({type:'drop',id:i,dist,label:i===5?'แจ้งเจ้าหน้าที่':i===7?'จัดวาง':i===6?'ส่งให้ร้าน':'ส่งของ'})})
 return a.sort((a,b)=>a.dist-b.dist)[0]
}
function perform(s,p,type,id){
 const hit=nearby(s,p),bag=carried(s,p)
 if(!hit||hit.id!==id||hit.type!==type)return 'ว่ายเข้าใกล้จุดนี้อีกนิด'
 if(type==='take'){
 const o=objects[id]
 if(bag.length>=cap(p))return 'กระเป๋าเต็มแล้ว นำของไปส่งก่อนนะ'
 if(o.kind==='crate'&&p.hero!==2&&!p.lift){p.lift=true;return 'ลังหนักจัง กดยกลังอีกครั้ง'}
 s.holders[id]=p.hero;s.version++
 return o.kind==='glass'?'จดพิกัดแล้ว ไม่ต้องสัมผัสเศษแก้ว':'ได้'+o.label+'แล้ว'
 }
 const send=bag.filter(o=>o.d===id||(o.kind==='wrap'||o.kind==='bag')&&[1,3,4].includes(id))
 if(!send.length)return bag.length?'จุดนี้ยังไม่รับของในกระเป๋า ลองดูคำใบ้':'ยังไม่มีของที่จะส่ง'
 for(const o of send){delete s.holders[o.id];s.delivered.push(o.id)}
 s.version++
 return 'ส่งสำเร็จ '+send.length+' รายการ'
}
return {zones,docks,objects,fresh,player,count,total,completed,carried,cap,release,nearby,perform,distance}
})()
if(typeof module!=='undefined')module.exports=Lagoon
