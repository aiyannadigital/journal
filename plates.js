const svg=(b,v)=>'<svg viewBox="'+v+'">'+b+'</svg>'
const lorem='Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. '
const bit=(c,x,y,w,h,r=0,t='')=>`<div class="${c}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;transform:rotate(${r}deg)">${t}</div>`
const ink=(x,y,w,h,r=0,c='')=>bit('signal '+c,x,y,w,h,r,'')
const source=n=>"photos/"+n+".webp"
const cut=(n,x,y,w,h,r=0,c='')=>bit('scrap '+c,x,y,w,h,r,`<img draggable="false" alt="" src="${source(n)}">`)
const sew=(x,y,w,h,r=0)=>bit('sewn',x,y,w,h,r,svg(repeat(5,i=>repeat(4,j=>`<g transform="translate(${j*44+22+(i%2)*22} ${22+i*44})"><path d="M-5 -20h10v10h5v5h10v10h-10v5h-5v10h-10v-10h-5v-5h-10v-10h10v-5h5Z M-4 -4h8v8h-8Z"/></g>`)),'0 0 198 220'))
const tape=(x,y,w,r)=>bit('adhesive',x,y,w,4,r)
const stub=(x,y,w,h,r)=>bit('stub',x,y,w,h,r,ink(8,9,84,59)+bit('bars',8,75,84,17))
const nib=(name,x,y,w,r=0,color='inherit')=>bit('inked',x,y,w,w*.74,r,'<div style="height:100%;color:'+color+'">'+drawing(name)+'</div>')
const red='#912e25',blue='#244a74',green='#315744'
const paper=(x,y,w,h,r,t)=>bit('stock',x,y,w,h,r,t)
const columns=(y,h)=>ink(9,y,38,h)+ink(52,y,38,h)
const sheet=(list,c)=>list.map((n,j)=>nib(n,9+42*(j%2),5+30*Math.floor(j/2),37,j%2?4:-4,c)).join('')
const strip=(y,c)=>repeat(5,j=>nib(j%2?'Stars':'Rosette',9+17*j,y,13,0,c))
function layout(i){
 switch(i){
 case 0:return [
 cut(8,-3,0,28,100,0,'rag')+paper(15,9,73,70,-4,nib('Swallows',2,6,96)+ink(11,79,77,6))+tape(27,8,29,-15)+stub(9,71,33,22,7)+nib('Stars',53,68,33,0,red),
 ink(10,9,77,12,0,'big')+ink(8,25,13,49,0,'narrow')+ink(82,25,12,49,0,'narrow')+ink(9,81,51,13)+paper(24,27,55,49,3,nib('Cameo',0,19,100,0,blue))+tape(50,26,24,9)+bit('pinstripe',65,80,34,7,-6)]
 case 1:return [
 ink(7,6,81,12)+cut(2,5,29,77,34,-2,'sky rag')+nib('Dove',19,13,71,6,'#fffbe7')+columns(71,24)+tape(9,26,28,-14),
 nib('Filigree',8,6,84,0,'#f4dda9')+ink(11,78,78,17)+stub(66,48,25,26,10)+bit('pinstripe',7,4,6,35,-5)]
 case 2:return [
 ink(8,6,80,7)+ink(61,18,28,13)+ink(8,77,44,16)+ink(57,86,31,7)+paper(4,18,53,54,-5,nib('Lily',0,14,98,0,green))+cut(10,39,36,44,23,4,'room mat')+tape(44,35,26,1)+sew(55,51,32,28,4),
 bit('calico',0,0,100,100)+paper(12,7,77,84,-3,ink(9,11,82,12)+nib('Moth',5,23,90,0,red)+ink(38,82,53,12))+stub(10,63,25,27,-8)+tape(63,6,30,14)]
 case 3:return [
 sheet(['Lily','Dove','Compass','Seal','Stars','Moth'],blue)+ink(9,94,79,3),
 livePen('Spiral',-13,-3,108,red)+ink(10,80,55,14)+nib('Stars',67,72,25)]
 case 4:return [
 ink(9,6,82,11,0,'big')+livePen('Tide',0,16,100,green)+ink(9,84,59,10)+bit('bars',72,84,15,10),
 ink(12,9,35,13)+ink(52,9,35,13)+livePen('TideRight',0,16,100,blue)+sew(52,57,37,31,-9)+stub(12,68,27,26,-7)]
 case 5:return [
 livePen('Reeds',0,3,90,red,-9)+ink(9,81,80,14)+tape(30,66,23,-8),
 bit('inkCircle',52,2,47,35,0,svg(repeat(34,j=>'<circle cx="50" cy="50" r="'+(9+j*1.18)+'" stroke-width="'+(.38+.2*(1+Math.sin(j*1.7)))+'"/>'),'0 0 100 100'))+ink(11,9,39,19)+paper(13,33,72,56,-5,livePen('Lace',7,18,86,blue))+tape(32,32,31,4)]
 case 6:return [
 ink(8,6,21,85)+livePen('Moon',26,9,68,blue)+nib('Stars',50,23,43,0,red)+ink(35,73,55,20),
 livePen('Contour',-20,-14,139,'#f6dbad')+ink(13,87,75,8)]
 case 7:return [
 columns(6,11)+ink(10,80,80,14)+paper(13,24,74,49,-4,livePen('Lamb',12,28,76,blue))+tape(20,22,26,-14)+bit('bars',52,69,27,6,3),
 ink(12,9,75,13,0,'big')+livePen('Flourish',5,18,90,red)+nib('Stars',65,57,25)+ink(11,87,79,6)]
 case 8:return [
 livePen('Iris',-12,-5,108,'#f4efd8')+ink(9,80,79,14)+tape(64,9,22,36),
 ink(11,9,77,11,0,'big')+livePen('Ribbon',13,23,77,blue,8)+stub(9,66,30,26,-7)+ink(49,85,42,10)]
 case 9:return [
 cut(8,-4,-2,36,104,0,'rag')+paper(17,9,72,82,3,ink(9,10,82,10)+nib('Rosette',6,22,88,0,red)+ink(9,84,82,10))+tape(37,6,24,-2),
 livePen('Flourish',-8,4,110,green,-13)+nib('Dove',42,12,42,2,red)+ink(11,89,79,6)]
 }
}
