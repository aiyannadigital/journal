const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const line=d=>'<path d="'+d+'"/>'
const group=(t,b)=>'<g transform="'+t+'">'+b+'</g>'
const mirror=b=>b+group('translate(100 0) scale(-1 1)',b)
const curl=line('M50 50Q53 39 50 31Q47 39 50 50M50 44C60 38 58 28 54 31C50 35 59 37 61 31Q62 26 57 27M50 35Q43 28 46 22Q50 18 50 14Q51 21 55 23Q57 28 50 35M50 30L48 25L50 22L52 25ZM50 15C39 23 41 10 45 14Q46 16 44 16M50 15C60 23 59 10 55 14Q54 16 56 16M50 14Q46 9 50 3Q54 9 50 14M49 11L50 6')
const glint=line('M50 4Q51 48 54 48L87 50L54 52Q51 53 50 96Q49 53 46 52L13 50L46 48Q49 48 50 4M34 34L46 46M54 54L66 66M34 66L46 54M54 46L66 34')+'<circle cx="50" cy="50" r="24" stroke-dasharray=".2 6"/>'
const mini=(x,y,s,b=glint)=>group('translate('+x+' '+y+') scale('+s+') translate(-50 -50)',b)
const bird=line('M48 39Q42 34 39 39C34 27 18 25 7 19Q10 24 24 34L14 28Q19 35 29 39L22 37L30 43Q23 46 2 39Q19 45 21 50Q15 58 4 63Q20 60 29 51L34 51Q31 60 35 78Q40 61 38 50Q43 48 45 41ZM11 22L30 33M16 27L31 36M29 47Q35 50 41 46M35 53L35 69M26 45L20 47M42 39h.6M34 37Q33 34 29 33M38 55L36 63M14 58L22 53')
const leaf=line('M50 95Q62 69 43 45Q23 12 49 11Q68 9 64 30M54 76Q32 70 27 49Q49 54 54 76L32 55M53 65Q57 44 80 43Q74 60 53 65L74 47M44 47Q41 31 20 31Q27 48 44 47L25 34M64 29Q54 29 54 39Q58 35 62 40Q65 36 70 39Q71 31 64 29M36 22Q29 19 26 25Q34 25 31 31Q38 31 36 22M51 12Q42 16 46 24Q49 20 52 24Q57 16 51 12')
const oval=repeat(3,i=>'<ellipse cx="50" cy="50" rx="'+(31+i*2)+'" ry="'+(42+i*2)+'" stroke-dasharray="'+(i===1?'1 1.25':'none')+'"/>')+mirror(line('M49 6C32 0 32 14 39 11Q42 9 39 8M39 6Q21 5 19 28C14 42 9 32 14 30M50 94C32 100 32 86 39 89Q42 91 39 92M39 94Q21 95 19 72C14 58 9 68 14 70'))
const wing=line('M50 50C35 22 7 8 6 25Q5 42 28 50C9 59 24 83 36 72Q43 77 50 52Q50 33 38 27M49 50Q20 29 10 23M48 51L15 38M49 51L27 49M49 52L24 63M49 52L34 71M49 53L40 69M14 28Q11 38 25 42Q22 48 38 47M30 58Q27 66 36 64Q35 71 42 65')+'<path d="M10 28Q18 48 35 49M24 55Q21 71 39 68" stroke-dasharray=".3 1.8"/>'
const designs={
 Swallows:mirror(bird)+mini(50,27,.19)+mini(50,56,.13)+line('M47 40C36 59 62 60 53 74Q48 82 44 74Q43 69 48 71'),
 Filigree:group('translate(0 -3) scale(1 .8)',repeat(4,i=>group('rotate('+i*90+' 50 50)',curl)))+mini(50,37,.55)+mini(50,82,.37,curl+group('rotate(180 50 50)',curl)),
 Lily:leaf+mini(76,19,.19)+mini(28,75,.24),
 Cameo:oval+mini(50,50,.49,leaf),
 Moth:mirror(wing)+line('M50 39L49 56L50 66L51 56ZM50 61C29 82 69 88 55 97')+mini(71,81,.19),
 Stars:mini(42,43,.79)+mini(74,67,.52)+mini(79,21,.25)+mini(19,80,.22),
 Rosette:repeat(14,i=>group('rotate('+i*360/14+' 50 50)',line('M50 44Q40 28 50 6Q60 28 50 44M50 40L50 14M49 25L47 21')))+mini(50,50,.22),
 Dove:mini(52,50,1.7,group('translate(25 0)',bird))+mini(87,25,.25),
 Seal:oval+mini(50,50,.56,mirror(wing)),
 Compass:repeat(4,i=>group('rotate('+i*90+' 50 50)',curl))+mini(50,50,.4)
}
function drawing(name,w=.67){
 return '<svg class="nib" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'">'+(designs[name]||designs.Stars)+'</svg>'
}
// Continuous nib paths, normalized so each stroke takes the same time.
function curve(n,fn){
 return repeat(n+1,i=>(i?'L':'M')+fn(i/n).map(x=>x.toFixed(2)).join(' '))
}
const tau=Math.PI*2
const polar=(a,r)=>[50+r*Math.cos(a),50+r*Math.sin(a)]
const coils=curve(1300,t=>polar(t*tau*13,1+46*t))
const lace=curve(1500,t=>{const a=t*tau*13;return [50+31*Math.cos(a)+16*Math.cos(a*21/13),50+31*Math.sin(a)-16*Math.sin(a*21/13)]})
const tide=Array.from({length:20},(_,j)=>curve(86,t=>[100*t,20+3*j+12*Math.sin(t*7+j*.21)+5*Math.cos(t*13-j*.2)]))
const shell=Array.from({length:24},(_,j)=>curve(155,t=>polar(t*tau,11+j*1.25+5*Math.sin(4*t*tau+j*.15)+3*Math.sin(7*t*tau-j*.2))))
const scriptLine='M2 80C33 91 27 12 62 14C85 18 66 43 53 28C40 13 70 1 83 17C96 33 60 63 41 52C20 39 39 25 46 37C59 60 18 78 17 53C16 27 49 37 47 71C46 97 67 95 67 75C67 54 45 64 55 78Q66 89 96 49'
const iris=Array.from({length:16},(_,j)=>curve(130,t=>{const a=j*tau/16,b=t*tau;return polar(a+.27*Math.sin(b),6+38*(1-Math.cos(b))*.5+3*Math.sin(b))}))
const paths={
 Spiral:[coils],Lace:[lace],Tide:tide,Contour:shell,Flourish:[scriptLine],Iris:iris,
 Lamb:[
 'M34 23Q39 18 45 21Q49 21 51 26L56 29Q56 32 53 33Q52 37 44 36Q43 42 51 43C59 45 72 40 76 49Q79 56 73 65L74 72L68 92H62L67 77Q69 74 63 69L58 63Q52 67 45 65L40 74L35 91H29Q34 81 34 73L34 65Q26 61 28 48L32 28Q26 27 25 22Q29 20 34 23Z',
 'M45 65L43 90H38L39 78M60 66L65 76L61 91H56L61 76L55 65M73 46Q81 46 77 59L75 57M66 48Q56 49 58 63M44 36Q40 35 39 33M41 36Q44 41 38 47M35 61Q37 67 34 69M34 25L28 23M47 23Q55 21 52 26',
 'M39 27.5Q41 29.9 43.6 27.4M52 29l3 1M50 32Q52 33 54 32M30 89L35 89M38 88H43M57 89H61M63 90H68',
 'M32 43l-1 4m3 -2l-1 5m4 -3l-2 6m-4 1l1 4m3 -1l2 3m4 -4l-1 5m4 -2l-1 3m5 -2l-1 3m4 -1l2 -2m9 -4l-1 4m4 -2l-1 4m5 -12l2 3m-2 9l-1 4m-18 -20l4 1m3 0l3 -1M35 30l-1 5M39 23l2 -1',
 ...Array.from({length:23},(_,i)=>{const a=2.48+i*.214;return 'M'+(40+17*Math.cos(a))+' '+(24+17*Math.sin(a))+'h.34'})
 ],
 Reeds:Array.from({length:8},(_,i)=>{let x=11+i*11,y=19+12*Math.cos(i*2);return `M50 96Q${x+10} 61 ${x} ${y}q-12 -22 -6 1q9 10 10 -9q-9 5 -4 8`}),
 Ribbon:[curve(1100,t=>[50+46*Math.cos(t*tau*5+.3),50+41*Math.sin(t*tau*7)])],
 Moon:['M68 8A44 44 0 1 0 86 76Q23 74 68 8',...Array.from({length:13},(_,j)=>`M${57-j*.7} ${11+j*1.5}Q${-9+j*1.5} 68 ${75-j*.85} ${82-j*.38}`)]
}
function livePen(key,x,y,w,color,r=0){
 if(key==="Lamb")return lambPlate(x,y,w,r)
 const lines=paths[key],spin=['Spiral','Lace','Iris'].includes(key)
 return bit('sketch',x,y,w,w*.74,r,`<svg viewBox="0 0 100 100" fill="none" stroke="${color}" stroke-width="${lines.length>10?.35:.56}" stroke-linecap="round" stroke-linejoin="round"><g class="${spin?'revolve':''}">${lines.map((d,j)=>`<path pathLength="1" style="animation-delay:${-1-j*3/lines.length}s" d="${d}"/>`).join('')}</g></svg>`)
}
paths.TideRight=Array.from({length:20},(_,j)=>curve(86,t=>[100*t,20+3*j+12*Math.sin((1+t)*7+j*.21)+5*Math.cos((1+t)*13-j*.2)]))
function lambPlate(x,y,w,r){
 const colors=['#e7b857','#a48a77','#d5bca3','#fff2d6','#fffaf0','#594438','#e39983']
 let stitches=''
 for(let j=0;j<42;j++)for(let i=0;i<42;i++){
  const oval=(a,b,c,d)=>((i-a)/c)**2+((j-b)/d)**2<=1
  let k=-1
  if(j<=11&&Math.round(Math.hypot(i-14,j-14))===8)k=0
  for(const l of [13,17,26,30])if(j>=26&&j<=36&&i>=l-1&&i<=l)k=j>34?5:l===17||l===26?1:2
  if(oval(34,21,2,2.6))k=3
  if(oval(22,24,12,6)||oval(14,20,5,7))k=3
  for(const [a,b] of [[12,21],[12,25],[15,27],[19,28],[23,28],[27,28],[30,26],[31,22],[28,20],[24,20],[20,20],[16,19],[13,18]])if(oval(a,b,3,3))k=j>b+1?2:4
  if(oval(14,15,5,5)||oval(18,16,4,3))k=2
  if(oval(11,17,2,3)||oval(14,12,4,2)||oval(11,13,3,3)||oval(17,12,2,2))k=4
  if(oval(9,14,3,1.6))k=2
  if(oval(9,14,1.6,.6)||oval(18,17,1,.5))k=6
  if(i===16&&j===15||i===21&&j===16)k=5
  if(k<0)continue
  const a=i*10+5,b=j*10+5
  stitches+='<path stroke="'+colors[k]+'" d="M'+(a-3.6)+' '+(b-3.6)+'l7.2 7.2m0 -7.2l-7.2 7.2"/>'
 }
 const art='<svg class="stitchLamb" viewBox="0 0 420 420"><defs><pattern id="linen" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#375a85"/><path d="M0 5h10M5 0v10" stroke="#47688c" stroke-width="2"/><circle cx="5" cy="5" r="1.4" fill="#254063"/></pattern></defs><rect width="420" height="420" fill="url(#linen)"/><rect x="12" y="12" width="396" height="396" stroke="#efdcb9" stroke-width="2" stroke-dasharray="7 5" fill="none"/><g stroke-linecap="round" stroke-width="3.8" fill="none">'+stitches+'</g></svg>'
 return bit('lambPrint',x,y,w,w*.74,r,art)
}
