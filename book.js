let fanned=false
const spreads=['#f7f1e2','#f4e7ce','#efe3dc','#e4ebdc','#f6ecd7','#dfebee','#efdfc7','#f3ece3','#305049','#f9efd9'].map((paper,i)=>[String(i*2+1).padStart(2,'0')+'–'+String(i*2+2).padStart(2,'0'),i===8?'#ffefdc':'#292521',paper,''])
const $=id=>document.getElementById(id)
const pages=$('pages'),stage=$('stage'),book=$('book'),marks=$('marks')
let index=0,closed=true,moving=false,drag=null,yaw=-16,pitch=7
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const timing={duration:reduced?0:540,easing:'ease-in-out'}
let zoom=1,px=0,py=0
function orient(){
 lightEtching()
 book.style.transform='translate('+px+'px,'+py+'px) scale('+zoom+') rotateX('+pitch+'deg) rotateY('+yaw+'deg)'
 book.style.setProperty('--glow',32+16*Math.sin(yaw*Math.PI/90)+pitch*.12+'%')
 $('level').textContent=Math.round(zoom*100)+'%'
}
function scaleTo(value){
 zoom=clamp(value,.45,3)
 if(zoom<=1)px=py=0
 orient()
}
function rotate(dx,dy){
 yaw=(yaw+dx*.32)%360;pitch=clamp(pitch-dy*.24,-60,60);orient()
}
$('minus').onclick=()=>scaleTo(zoom/1.2)
$('plus').onclick=()=>scaleTo(zoom*1.2)
$('level').onclick=()=>scaleTo(1)
$('left').onclick=()=>rotate(-75,0)
$('right').onclick=()=>rotate(75,0)
$('reset').onclick=()=>{yaw=pitch=px=py=0;scaleTo(1)}
orient()
window.addEventListener('wheel',e=>{
 if(e.target.tagName==='TEXTAREA'&&e.target===document.activeElement&&e.target.scrollHeight>e.target.clientHeight&&!e.ctrlKey)return
 e.preventDefault()
 if(drag||moving)return
 if(e.ctrlKey||e.metaKey)return scaleTo(zoom*Math.exp(-e.deltaY*.01))
 const speed=e.deltaMode?16:1
 rotate((e.shiftKey?e.deltaY:e.deltaX)*speed,e.shiftKey?0:e.deltaY*speed)
},{passive:false})
let baseZoom
window.addEventListener('gesturestart',e=>{e.preventDefault();baseZoom=zoom},{passive:false})
window.addEventListener('gesturechange',e=>{e.preventDefault();if(baseZoom)scaleTo(baseZoom*e.scale)},{passive:false})
function menus(id){
 const list=$('choices')
 list.hidden=id!=='choices'||!list.hidden
 $('contents').setAttribute('aria-expanded',!list.hidden)
}
$('contents').onclick=()=>menus('choices')
spreads.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.textContent=name;b.onclick=()=>go(i);$('choices').append(b)
})
function updateLabels(){
 stage.classList.toggle('closed',closed);bindWire()
 $('cover').textContent=closed?'Open':'Close'
 $('contents').textContent=closed?'Cover ▾':spreads[index][0]+' ▾'
}
function content(i){
 const [name,ink,paper]=spreads[i]
 return layout(i).map((html,k)=>{
  const page=document.createElement('article')
  page.className='page '+(k?'right':'left')
  page.style.setProperty('--ink',ink);page.style.setProperty('--paper',paper)
  if(k&&i===1)page.style.cssText='--ink:#f6e6bd;--paper:#254479'
  if(k&&i===6)page.style.cssText='--ink:#fff3dc;--paper:#364765'
  if(k&&i===3)page.style.setProperty('--paper','#e5c3c1')
  if(i===8&&k)page.style.cssText='--ink:#28231f;--paper:#f7efe2'
  if(i===0&&k===1)page.className+=" clippedSheet"
  page.innerHTML=html+(i===0&&k===1?paperclip:"")
  if(window.ResizeObserver)page.querySelectorAll(".signal").forEach(el=>typeSizer.observe(el))
  return page
 })
}
function render(){
 pages.replaceChildren(...content(index));marks.replaceChildren();marks.hidden=false
 updateLabels()
}
// The turning sheet has two printed faces. Keep the stationary page visible until landing.
let flip=null
function begin(to){
 if(moving||drag||closed||to===index||to<0||to>=spreads.length)return false
 moving=true;menus()
 const dir=to>index?1:-1,side=dir===1?1:0
 const target=content(to),leaf=document.createElement('div')
 leaf.className='turn'+(dir<0?' reverse':'')
 marks.hidden=true
 const old=pages.children[side]
 old.replaceWith(target[side]);leaf.append(old,target[1-side]);pages.append(leaf)
 flip={to,dir,leaf,t:0};paint(0);return true
}
function paint(t){
 flip.t=clamp(t,0,1)
 const bend=Math.sin(Math.PI*flip.t)
 flip.leaf.style.transform='rotateY('+(-180*flip.dir*flip.t)+'deg) skewY('+(-3*flip.dir*bend)+'deg)'
 flip.leaf.style.setProperty('--shade',bend*.68)
 flip.leaf.style.boxShadow='0 0 '+bend*4+'cqw rgba(44,27,11,'+bend*.34+')'
}
let queued=null
function land(commit){
 const start=performance.now(),from=flip.t,end=commit?1:0,ms=reduced?0:Math.max(160,660*Math.abs(end-from))
 function frame(time){
  const t=ms?clamp((time-start)/ms,0,1):1
  paint(from+(end-from)*(.5-.5*Math.cos(t*Math.PI)))
  if(t<1)return requestAnimationFrame(frame)
  if(commit)index=flip.to
  flip=null;moving=false;render()
  if(queued!==null){const n=queued;queued=null;go(n)}
 }
 requestAnimationFrame(frame)
}
function go(to){
 if(fanned)unfan()
 if(drag)return
 if(moving){queued=to;return}
 menus()
 if(Math.cos(yaw*Math.PI/180)<.3)$('reset').click()
 if(closed)swingCover(true,to)
 else if(begin(to))land(true)
}
function step(dir){
 if(fanned)unfan()
 if(closed)return go(dir>0?0:spreads.length-1)
 const next=(queued??flip?.to??index)+dir
 if(next<0||next>=spreads.length){if(!moving)$('cover').click();return}
 go(next)
}
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('cover').onclick=()=>{
 if(fanned)unfan()
 if(moving||drag)return
 if(closed)return go(index)
 menus();swingCover(false)
}
function swingCover(opening,to=index){
 moving=true
 const startYaw=yaw,startPitch=pitch,startZoom=zoom,startX=px,startY=py
 const endYaw=opening&&zoom===1?-3:yaw,endPitch=opening&&zoom===1?3:pitch
 const ms=reduced?0:740
 const start=performance.now()
 let finished=false
 function finish(){
  if(finished)return
  finished=true
  stage.classList.remove('swing')
  leaf.style.transform=''
  $('board').style.transform=''
  closed=!opening;moving=false;updateLabels();orient()
  if(queued!==null){const next=queued;queued=null;go(next)}
 }
 if(opening){index=to;closed=false;render()}
 stage.classList.add('swing')
 const leaf=pages.children[0]
 function frame(now){
  if(finished)return
  const u=ms?clamp((now-start)/ms,0,1):1
  const blend=u*u*(3-2*u),p=opening?blend:1-blend
  yaw=startYaw+(endYaw-startYaw)*blend
  pitch=startPitch+(endPitch-startPitch)*blend
  if(!opening){
   zoom=startZoom+(1-startZoom)*blend;px=startX*(1-blend);py=startY*(1-blend)
  }
  orient()
  const mobile=window.innerWidth<=720?1.42:1
  book.style.transform+=' scale('+(1+(mobile-1)*(1-p))+') translateX('+(-25*(1-p))+'cqw)'
  const angle=-180*p
  $('board').style.transform='rotateY('+angle+'deg)'
  leaf.style.transform='rotateY('+(180+angle)+'deg)'
  book.style.setProperty('--open',p)
  book.style.setProperty('--sink',clamp((p-.66)/.34,0,1))
  lightEtching(angle)
  if(u<1)return requestAnimationFrame(frame)
  finish()
 }
 if(ms)setTimeout(finish,ms+220)
 frame(start)
}
function lightEtching(turn=0){
 const bearing=(yaw+turn)*Math.PI/180
 const shine=48+52*Math.sin(bearing*1.6)+pitch*.4
 const tilt=108+pitch*.6+18*Math.sin(bearing)
 $('front').style.setProperty('--foil',shine+'%')
 $('front').style.setProperty('--tilt',tilt+'deg')
}
let action=null,pinch=null,ignoreClickUntil=0
const touches=new Map(),scene=$('scene')
function distance(){
 const [a,b]=touches.values()
 return Math.hypot(a.x-b.x,a.y-b.y)
}
scene.onpointerdown=e=>{
 if(drag||e.button!==0||e.target.closest('#extras button'))return
 if(e.pointerType==='touch'){
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size===2){
   if(action?.turn)land(false)
   action=null;pinch={d:Math.max(1,distance()),zoom};return
  }
 }
 if(moving||action)return
 const page=fanned?null:e.target.closest('.page')
 action={fan:fanned?e.target.closest('[data-open]'):null,id:e.pointerId,x:e.clientX,y:e.clientY,startX:px,startY:py,dir:page?(page.classList.contains('right')?1:-1):0,cover:closed&&!!e.target.closest('#book'),pan:e.shiftKey||(zoom>1&&!page),moved:false}
 if(!action.cover)scene.setPointerCapture?.(e.pointerId)
}
scene.onpointermove=e=>{
 if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pinch&&touches.size===2){scaleTo(pinch.zoom*distance()/pinch.d);return}
 const a=action
 if(!a||e.pointerId!==a.id)return
 const dx=e.clientX-a.x,dy=e.clientY-a.y
 if(!a.moved&&Math.hypot(dx,dy)<5)return
 if(!a.moved){
  a.moved=true
  if(a.dir&&!a.pan&&Math.abs(dx)>Math.abs(dy)&&dx*a.dir<0)a.turn=begin(index+a.dir)
  if(!a.turn&&zoom>1)a.pan=true
 }
 if(a.turn)paint(-dx*a.dir/Math.max(100,pages.getBoundingClientRect().width*.57))
 else if(a.pan){px=a.startX+dx;py=a.startY+dy;orient()}
 else{rotate(dx,dy);a.x=e.clientX;a.y=e.clientY}
}
function release(e){
 touches.delete(e.pointerId);if(touches.size<2)pinch=null
 const a=action
 if(!a||a.id!==e.pointerId)return
 action=null
 const cancel=e.type!=='pointerup'
 if(a.moved)ignoreClickUntil=performance.now()+320
 if(a.turn)land(!cancel&&flip.t>.19)
 else if(!cancel&&!a.moved){if(a.fan)go(+a.fan.dataset.open);else if(a.cover)go(index);else if(a.dir)step(a.dir)}
}
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=release
function openFromCover(e){
 if(closed&&!moving&&(!e.detail||performance.now()>=ignoreClickUntil))go(index)
}
$('front').onclick=openFromCover
book.onclick=e=>{if(!e.target.closest('#extras button,#front'))openFromCover(e)}

document.onkeydown=e=>{
 if(e.target.tagName==='TEXTAREA'||e.metaKey||e.ctrlKey)return
 const key={ArrowLeft:'prev',ArrowRight:'next','+':'plus','=':'plus','-':'minus','0':'reset',Escape:'reset'}[e.key]
 if(key){e.preventDefault();menus();$(key).click()}
}
// Hold an arrow to leaf through several spreads without repeated clicks.
for(const [id,dir] of [['next',1],['prev',-1]]){
 const key=$(id)
 let timer,held=false
 const stop=()=>clearTimeout(timer)
 key.onpointerdown=e=>{
  held=false;key.setPointerCapture(e.pointerId)
  function advance(){
   held=true
   if(!moving&&!closed&&(index+dir<0||index+dir>=spreads.length))return
   if(!moving)step(dir)
   timer=setTimeout(advance,180)
  }
  timer=setTimeout(advance,370)
 }
 key.onpointerup=key.onpointercancel=key.onlostpointercapture=stop
 key.onclick=e=>{if(!held||!e?.detail)step(dir);held=false}
}
const bend='M77 6H16C1 6 1 28 16 28H85C101 28 101 1.8 85 1.8H24C14 1.8 14 20 24 20H79'
const paperclip=`<div class="wire">${svg(['#725027','#dfae59','#fff1b8'].map((color,i)=>'<path d="'+bend+'" fill="none" stroke="'+color+'" stroke-linecap="round" stroke-width="'+[4.5,3.3,1.3][i]+'" transform="translate(0 '+[0,0,-.65][i]+')"/>').join(''),'-1 -2 102 34')}</div>`
const paused=reduced
document.body.classList.toggle('still',paused)
let tick=0,serial=0
const pool=lorem.repeat(8).trim().split(/\s+/)
const fitted=new WeakMap()
function typeset(el){
 if(!el.clientWidth||!el.clientHeight)return
 const offset=(serial++*13)%60,words=pool.slice(offset)
 let low=0,high=words.length
 const fits=()=>el.scrollHeight<=el.clientHeight&&el.scrollWidth<=el.clientWidth
 while(low<high){
  const n=Math.ceil((low+high)/2)
  el.textContent=words.slice(0,n).join(' ')
  if(fits())low=n
  else high=n-1
 }
 let text=words.slice(0,low).join(' ').replace(/[,;]$/,'.')
 el.textContent=text
 fitted.set(el,text)
}
const typeSizer=window.ResizeObserver?new ResizeObserver(entries=>entries.forEach(e=>typeset(e.target))):null
if(document.fonts)document.fonts.ready.then(()=>book.querySelectorAll('.signal').forEach(typeset))
setInterval(()=>{
 if(paused||closed||moving||document.hidden)return
 tick++
 book.querySelectorAll('.signal').forEach((el,j)=>{
  const base=fitted.get(el)
  if(!base)return
  const start=(tick*2+j*35)%base.length
  el.textContent=base.slice(0,start)+base.slice(start,start+9).replace(/[a-z]/gi,()=> '01XVKLT'[Math.floor(Math.random()*7)])+base.slice(start+9)
 })
},125)
let lastBinding
function bindWire(){
 if(lastBinding===closed)return
 lastBinding=closed
 const depth=closed?3.15:2.8,r=4.3,steps=36
 const part=repeat(steps,k=>{
  const a=(k+.5)*2*Math.PI/steps
  return `<i style="transform:translate3d(${r*Math.cos(a)}cqw,${(k+.5)*4/steps}cqw,${r*Math.sin(a)-depth}cqw) rotateY(${-90-(k+.5)*360/steps}deg) rotateZ(8deg)"></i>`
 })
 $('winding').innerHTML=repeat(16,j=>`<div style="top:${j*6.1+.65}%">${part}</div>`)
 const a=Math.asin(depth/r),x=Math.cos(a)*r
 $('rings').innerHTML=repeat(16,j=>[1,-1].map(d=>closed&&d<0?'':`<b style="top:calc(${j*6.1+.65}% + ${4*(d>0?a:Math.PI-a)/(Math.PI*2)}cqw);left:${x*d}cqw"></b>`).join(''))
}
const tabSettings=[[5,8,3.5,-8],[11.9,6,5.2,4],[22,11,3.1,-3],[31,7,4.9,9],[42,8,5.1,-6],[49,5,3.7,2],[60,10,4.6,-9],[68,6,3.2,6],[79,7,5.2,-4],[84.8,10,3.9,8]]
$('extras').innerHTML=['#fafafa','#bdbdbd','#eeeeee','#909090','#fdfdfd','#d3d3d3','#a7a7a7','#e5e5e5','#bcbcbc','#f4f4f4'].map((c,i)=>`<button aria-label="Open spread ${i+1}" style="top:${tabSettings[i][0]}%;height:${tabSettings[i][1]}%;right:-${tabSettings[i][2]}cqw;transform:rotate(${tabSettings[i][3]}deg);background:${c}" data-spread="${i}"></button>`).join('')+
 bit('silver tail',69,92,15,18,-9)+bit('slip',86,37,19,21,-9,bit('bars',66,7,27,85))+bit('ribbon',33,92,5,17,5)
$('extras').onclick=e=>{
 const button=e.target.closest('[data-spread]')
 if(button)go(Number(button.dataset.spread))
}
$('hardware').innerHTML+=bit('elastic',89,0,1,100,1)+bit('corner',0,91,12,9)
function unfan(){
 fanned=false;stage.classList.remove('fan');$('leaves').replaceChildren()
 $('fan').textContent='Fan';$('fan').setAttribute('aria-pressed','false')
 yaw=-3;pitch=3;scaleTo(1);render()
}
$('fan').onclick=()=>{
 if(moving||drag)return
 if(fanned)return unfan()
 menus();closed=false;fanned=true;updateLabels()
 stage.classList.add('fan')
 yaw=-12;pitch=13;scaleTo(.76)
 const all=spreads.map((_,i)=>content(i))
 all.forEach((pair,i)=>pair.forEach(p=>p.dataset.open=i))
 pages.replaceChildren(all[0][0],all.at(-1)[1])
 marks.hidden=true
 for(let i=0;i<spreads.length-1;i++){
  const leaf=document.createElement('div')
  leaf.className='turn';leaf.append(all[i][1],all[i+1][0])
  $('leaves').append(leaf)
  const transform='rotateY(-'+(161-i*142/(spreads.length-2))+'deg)'
  leaf.style.transform=transform
  if(!reduced)leaf.animate([{transform:'rotateY(0deg)'},{transform}],{duration:610,easing:'ease-out'})
 }
 $('fan').textContent='Flat';$('fan').setAttribute('aria-pressed','true')
}
updateLabels()

