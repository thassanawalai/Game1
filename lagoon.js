// Shared map and room rules. World distances are independent of screen size.
const Lagoon=(()=>{
const zones=[
['หาดร่มชมพู','เก็บขวด 3 ใบกับซองขนม 1 ซอง ส่งให้ถูกถัง','ขวดสะอาดส่งรีไซเคิล ซองขนมหลายชั้นลงถังทั่วไปของหาดนี้'],
['อ่าวปราสาททราย','แยกขยะ 6 ชิ้นลงถังให้ถูกประเภท','แยกเศษอาหารออกจากวัสดุสะอาด ช่วยให้รีไซเคิลได้ง่ายขึ้น'],
['แนวทุ่น','ต่อจิ๊กซอว์ภาพสัตว์ทะเล','สังเกตรูปร่าง ครีบ และลายของสัตว์แต่ละชนิด'],
['เกาะหิน','เปิดการ์ดจับคู่สัตว์ 4 คู่','สัตว์ทะเลแต่ละชนิดมีรูปร่างและสีสันที่แตกต่างกัน'],
['บ้านเต่า','พาลูกเต่ากลับลงทะเล','เว้นทางให้ลูกเต่าคลานลงทะเลเองโดยไม่จับตัว'],
['หอส่งสัญญาณ','จำลำดับไฟบนทุ่นแล้วกดตาม','ทุ่นช่วยบอกแนวเขตปลอดภัยให้คนเดินเรือ'],
['ร้านริมหาด','หมุนข้อต่อให้น้ำไหลไปที่ขวด','เติมน้ำใส่ขวดใช้ซ้ำ ช่วยลดขวดพลาสติกใช้ครั้งเดียว'],
['ท่าเรือลูกปู','ดันลังไปยังจุดเก็บของ','เก็บอุปกรณ์ให้เป็นระเบียบ ไม่ขวางทางสัตว์ทะเล']]
const docks=[[745,510,'รีไซเคิล','green'],[355,630,'ทั่วไป','pink']]
const objects=[[380,405],[545,320],[640,590],[850,350]].map(([x,y],id)=>({z:0,d:id===2?1:0,kind:id===2?'wrap':'bottle',label:id===2?'ซองขนม':'ขวดเปล่า',x,y,id}))
const stations=[null,[1150,335,'♻','แยกขยะ'],[1790,395,'🧩','จิ๊กซอว์'],[1910,770,'🐳','จับคู่'],[1840,1220,'🐢','พาเต่ากลับบ้าน'],[1190,1270,'🚦','จำไฟทุ่น'],[565,1180,'💧','ต่อท่อน้ำ'],[405,860,'📦','ดันลัง']]
const fresh=()=>({delivered:[],holders:{},solved:[],version:0})
const player=(hero,nick)=>({hero,nick,x:480+hero*45,y:495+hero*15})
const count=(s,z)=>z?Number(s.solved.includes(z)):s.delivered.length
const total=z=>z?1:objects.length
const completed=s=>zones.map((a,i)=>i).filter(i=>count(s,i)===total(i))
const carried=(s,p)=>objects.filter(o=>s.holders[o.id]===p.hero)
const cap=p=>p.hero===3?4:2
function release(s,p){for(const o of carried(s,p))delete s.holders[o.id];s.version++}
function distance(p,x,y){return Math.hypot(p.x-x,p.y-y)}
function reach(s,p,type,id){
 if(!Number.isInteger(id))return false
 if(type==='take'){const o=objects[id];return !!o&&!s.delivered.includes(id)&&s.holders[id]==null&&distance(p,o.x,o.y)<=105}
 const a=type==='drop'?docks[id]:type==='game'?stations[id]:null
 return !!a&&distance(p,a[0],a[1])<=(type==='game'?138:120)
}
function perform(s,p,type,id){
 if(!reach(s,p,type,id))return 'ว่ายเข้าใกล้อีกนิดแล้วแตะอีกครั้ง'
 if(type==='game'){
 if(s.solved.includes(id))return 'เพื่อนทำสำเร็จแล้ว'
 s.solved.push(id);s.version++;return 'ผ่านแล้ว!'
 }
 const bag=carried(s,p)
 if(type==='take'){
 if(bag.length>=cap(p))return 'กระเป๋าเต็มแล้ว นำของไปส่งก่อนนะ'
 s.holders[id]=p.hero;s.version++
 return 'เก็บ'+objects[id].label+'แล้ว • แตะถังเมื่อว่ายถึง'
 }
 const send=bag.filter(o=>o.d===id)
 if(!send.length)return bag.length?'ผิดถัง ลองถัง'+docks[bag[0].d][2]+'นะ':'ยังไม่มีของที่จะส่ง'
 for(const o of send){delete s.holders[o.id];s.delivered.push(o.id)}
 s.version++
 return 'ส่งสำเร็จ '+send.length+' ชิ้น'+(send.length<bag.length?' • ของที่เหลือไปอีกถัง':'')
}
return {zones,docks,objects,stations,fresh,player,count,total,completed,carried,cap,release,reach,perform,distance}
})()
if(typeof module!=='undefined')module.exports=Lagoon
