// Jointed vector versions of the four portraits provided by the group.
const Actors=(()=>{
const fur=['#ffecbb','#fffefa','#f6e5c8','#fffefe'],gear=['#7adbbd','#ffbd84','#95daed','#ffadc5']
const crowns=[
 '<g class="bunny"><path d="M44 53 Q22 6 39 5 Q50 3 55 48 M65 46 Q67 1 82 5 Q97 9 76 53"/><path stroke="#f6adac" stroke-width="7" d="M39 15L46 40 M80 15L73 40"/></g>',
 '<path fill="#8dbbd7" d="M21 63 Q23 34 31 25 Q34 22 46 38 Q60 34 74 38 Q87 21 90 26 Q98 39 99 63Z"/>',
 '<path d="M34 45l-7-4 5-3 -1-4 12 2 M86 45l7-4 -5-3 1-4 -12 2"/>',
 '<path d="M31 56Q8 22 30 21 Q44 19 45 43 M76 43 Q79 17 92 21 Q110 26 90 55"/><path d="M27 31l6 10 M92 31l-6 10" fill="none" stroke="#97bcd3" stroke-width="6"/>'
]
const hair=[
 '<g stroke="#537554" stroke-width="1.6">'+[0,1,2].map((x)=>'<g transform="translate('+(44+x*16)+' '+(39+Math.abs(1-x)*3)+')"><path fill="#fffdf2" d="M0-6Q6-13 8-4Q15 0 8 5Q6 13 0 7Q-7 12-8 4Q-15-2-7-5Q-6-12 0-6Z"/><circle r="3.6" fill="#ffce6d"/></g>').join('')+'</g>',
 '<path fill="#8dbbd7" d="M22 57 Q25 39 31 26 Q34 21 46 38 Q59 34 74 38 Q85 22 90 26 Q98 42 98 57 Q76 65 60 45 Q43 65 22 57Z"/>',
 '<path fill="#a87351" d="M31 44Q57 23 89 44Q63 73 31 44Z"/>',
 '<path d="M21 63l-10 -3 7 10 -8 2 11 8M99 63l10 -3 -7 10 8 2 -11 8 M46 38l-1 -7 12 5 5-9 6 9 7-2 -1 6"/><path stroke="#769eb7" d="M48 38l5 7 M59 36l3 7 M69 37l2 7"/>'
]
const normal='<g class="eyes" fill="#362537" stroke="none"><ellipse cx="43" cy="69" rx="4.8" ry="6"/><ellipse cx="77" cy="69" rx="4.8" ry="6"/><g fill="white"><circle cx="44" cy="67" r="1.9"/><circle cx="78" cy="67" r="1.9"/></g></g><path d="M53 74q2 6 7 1q5 5 7-1" fill="none"/>'
const surprised='<path d="M36 56q4-4 10-3 M74 53q5-1 10 3" fill="none"/><g fill="#392941"><circle cx="43" cy="67" r="7"/><circle cx="77" cy="67" r="7"/></g><g fill="white" stroke="none"><circle cx="45" cy="64" r="3.1"/><circle cx="79" cy="64" r="3.1"/></g><ellipse fill="#ff8c99" cx="60" cy="78" rx="5.5" ry="6.5"/>'
const cheer='<path d="M36 69q6-11 13 0M71 69q6-11 13 0" stroke-width="4" fill="none"/><path fill="#ff8d9a" d="M51 74Q60 76 69 74 Q61 94 51 74Z"/>'
const puzzled='<path d="M36 59l10-4 M72 58l11 3 M55 79q5-6 10 0" fill="none"/><circle cx="43" cy="68" r="3"/><circle cx="77" cy="68" r="3"/>'
function draw(i,mood='idle'){
 const tail=i===3?'<g class="squirrel"><path fill="#cbe2f4" d="M76 109 Q121 103 113 51 Q108 27 89 32 Q70 37 82 52 Q111 54 77 86Z"/><path stroke="#55738a" d="M102 38l-5 5 M112 51l-6 2 M113 65l-7-1 M111 77l-7-2 M105 87l-7-3"/></g>':''
 return `<span class="actor ${mood}" role="img" aria-label="${names[i]}">
 <svg viewBox="0 0 120 132" aria-hidden="true">
 <ellipse class="floor" cx="60" cy="124" rx="33" ry="5" fill="#174652" opacity=".16"/>
 <g class="bodyRig" fill="${fur[i]}" stroke="#382b3b" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
 ${tail}
 <g class="footL"><ellipse cx="45" cy="115" rx="9" ry="11"/></g><g class="footR"><ellipse cx="75" cy="115" rx="9" ry="11"/></g>
 <path d="M36 78 Q17 121 60 119 Q102 120 84 78Z"/>
 <path d="M36 84 Q59 95 84 84L86 97Q60 108 34 97Z" fill="${gear[i]}"/>
 <g class="headRig">${crowns[i]}
 <path d="M18 68C18 49 35 36 60 36 S102 49 102 68 C102 88 83 94 60 94 S18 88 18 68Z"/>
 ${hair[i]}
 <g fill="#ffb2bd" stroke="none"><ellipse cx="33" cy="77" rx="8" ry="5"/><ellipse cx="87" cy="77" rx="8" ry="5"/></g>
 <path d="M32 75l-2 4m7-4-2 4m51-4-2 4m7-4-2 4" stroke="#c86678" stroke-width="1.7"/>
 <g class="look usual">${normal}</g><g class="look alertLook">${surprised}</g><g class="look cheerLook">${cheer}</g><g class="look unsureLook">${puzzled}</g>
 </g> <g class="armL"><path d="M36 91 C21 89 11 107 23 109 Q31 110 36 100"/></g>
 <g class="armR"><path d="M84 91 C99 89 109 107 97 109 Q89 110 84 100"/></g>
</g></svg><i class="moodSign" aria-hidden="true"></i></span>`
}
function crew(mood){return '<div class="parade">'+names.map((_,i)=>draw(i,mood)).join('')+'</div>'}
const timers=new WeakMap()
function react(actor,mood,ms=1200){
 if(!actor)return
 clearTimeout(timers.get(actor))
 actor.className='actor idle'
 void actor.offsetWidth
 actor.className='actor '+mood
 timers.set(actor,setTimeout(()=>{actor.className='actor idle'},ms))
}
return {draw,crew,react}
})()
function showMoves(mood='discover'){
 const moves=[['discover','ค้นพบ'],['happy','ดีใจ'],['confused','สงสัย'],['victory','ฉลอง']]
 page('<h2>ท่าทางของผู้พิทักษ์</h2><div class="samples">'+Actors.crew(mood)+'</div>'+row(...moves.map(([m,s])=>B(s,"showMoves('"+m+"')",m===mood?'go':'')))+'<br>'+B('หน้าหลัก','home()','dark'))
}
