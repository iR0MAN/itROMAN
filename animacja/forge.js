const $=s=>document.querySelector(s),nav=[...document.querySelectorAll('nav button')],play=$('#play'),canvas=$('canvas'),c=canvas.getContext('2d')
const story=[
['Kamień','Metin','Upadek gwiazdy','Nocą nad doliną pękło niebo. O świcie w kraterze wciąż pulsował czerwony żar.'],
['Smocze','odłamki','Serce kamienia','Pod pierwszym ciosem skała pęka. Z czarnej skorupy sypią się kryształy.'],
['Ogień','kuźni','Próba kowala','W tyglu topi się ostatni odłamek. Kowal ma jedną szansę, by zamknąć żar w stali.'],
['Smoczy','miecz +9','Ulepszenie udane','Kiedy gaśnie palenisko, przez ostrze wciąż biegnie czerwona żyła.']]
let W,H,D,u,small,max,auto=false,goal=null,at=-1,p=0,clock=0,last=0,mx=0,my=0,px=0,py=0
const clamp=x=>Math.max(0,Math.min(1,x)),S=(a,b,x=p)=>{let v=clamp((x-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(1.7,devicePixelRatio,1800/W);small=W<=H;u=Math.min(small?H*.57:H*.84,W*(small?1.12:.65))
 canvas.width=W*D;canvas.height=H*D;max=Math.max(1,document.documentElement.scrollHeight-H)
}
resize();addEventListener('resize',resize)
function mode(v){
 auto=v;play.classList.toggle('on',v);play.textContent=v?'Pauza':p>2.99?'Powtórz':'Odtwórz'
}
function stop(){goal=null;mode(false)}
function jump(i){stop();goal=Math.min(3,Math.max(0,i));if(reduced){scrollTo(0,max*goal/3);goal=null}}
nav.forEach((b,i)=>b.onclick=()=>jump(i))
$('.logo').onclick=()=>jump(0)
$('#prev').onclick=()=>jump(Math.ceil((goal??p)-.04)-1)
$('#next').onclick=$('#down').onclick=()=>jump((goal??p)>2.98?0:Math.floor((goal??p)+.04)+1)
play.onclick=()=>{goal=null;if(p>=2.99){p=0;scrollTo(0,0)}mode(!auto)}
for(let e of ['wheel','touchstart','pointerdown'])addEventListener(e,ev=>{if(e==="wheel"||!ev.target.closest('button'))stop()},{passive:true})
addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();$(e.key==='ArrowRight'?'#next':'#prev').click()}
 else if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();play.click()}
 else if(!e.target.closest('button'))stop()
})
addEventListener('pointermove',e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5})
function labels(i){
 at=i;let [a,b,d,f]=story[i]
 $('h1').innerHTML=a+' <br><em>'+b+'</em>';$('h2').textContent=d;$('p').textContent=f;$('b').textContent='0'+(i+1)
 nav.forEach((b,j)=>b.toggleAttribute('aria-current',j===i))
 if(!reduced)for(let el of [$('section'),$('aside')])el.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:500,easing:'ease-out'})
}
let seed=111
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pieces=Array.from({length:630},()=>[rand(),rand(),rand(),rand(),rand()])
function light(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function item(img,x,y,h,angle=0){
 if(h<=0)return
 let w=h*img.width/img.height;c.save();c.translate(x,y);c.rotate(angle);c.drawImage(img,-w/2,-h/2,w,h);c.restore()
}
const [stone,bowl,blade]=['rock','forge','sword'].map(n=>{let img=new Image();img.src=n+'.webp';return img})
function draw(t){
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H)
 c.translate(W/2+px*u*.035,H*(small?.48:.50)+py*u*.024);c.scale(u/1000,u/1000)
 const rise=S(0,1),fall=S(1,1.93),finish=S(2,3),heat=S(1,2)*(1-finish)
 const y=-14-211*rise+100*fall+12*Math.sin(t*1.7),size=(392-208*rise)*(1-fall)
 const fy=880-595*S(.08,.98)-183*fall+690*S(2.42,3),fh=255+85*fall
 const mouth=fy-fh*.29
 c.save();c.translate(0,-25);c.rotate(t*.025)
 for(let r of [350,360,411]){
 c.strokeStyle='#885c3a55';c.lineWidth=1;c.beginPath();c.arc(0,0,r,0,7);c.stroke()
 }
 for(let j=0;j<120;j++){
 c.rotate(Math.PI/60);c.fillStyle=j%10?'#784a283e':'#983221';c.fillRect(-1,354,2,j%10?6:15)
 if(!(j%30)){c.save();c.translate(0,411);c.rotate(.7854);c.fillRect(-6,-6,12,12);c.restore()}
 }
 c.restore()
 c.globalAlpha=.89-.65*rise+.65*finish
 c.fillStyle='#be3923';c.beginPath();c.arc(0,-48,255-45*rise+65*finish,0,7);c.fill();c.globalAlpha=1
 c.save();c.scale(1,.09);light(0,370/.09,230,'#3c210c59');c.restore()
 if(size>0)item(stone,0,y,size,-.46+.08*Math.sin(t*.97)+px*.14-p*.23)
 if(finish>0){
 c.save();c.beginPath();c.rect(-500,-600,1000,600+mouth+18);c.clip()
 const lift=S(2,2.95)
 item(blade,0,mix(485,0,lift)+7*Math.sin(t*2),900,-.31*finish+.03*Math.sin(t));c.restore()
 }
 if(fy<750)item(bowl,0,fy,fh)
 if(fy<750){c.save();c.scale(1,.4);light(0,mouth/.4,160+heat*135,'#ff440084');c.restore()}
 for(let j=0;j<pieces.length;j++){
 let [a,b,k,d,e]=pieces[j],x,Y,r
 if(j<100){
 let phase=d*6.28+t*(.12+k*.23),orbit=(210+160*a)*(1-.32*rise+.22*finish),z=Math.cos(phase)*orbit
 x=Math.sin(phase)*orbit;Y=(b-.5)*760+20*Math.sin(t+phase)+.13*x
 if(z<0&&Math.abs(x)<size*.66&&Math.abs(Y-y)<size*.5)continue
 r=(1+11*k**5)*(1+z/750)
 }else if(j<450){
 if(p<.03||p>=1.95)continue
 let v=(a+t*.64+p*1.5)%1
 let start=y+size*.22
 Y=mix(start,mouth,v*v);x=(b-.5)*(45+size*.41)*(1-.65*v)+Math.sin(10*v+e*7)*10
 r=(1+k**3*10)*S(.03,.65)*(1-S(1.42,1.95))
 }else{
 if(!heat)continue
 let v=(a+t*(.38+b*.25)+p)%1
 x=(e-.5)*(190+300*v)+Math.sin(v*5+d*7)*60
 Y=mouth-v*(220+460*k)*heat
 r=(1+5*k)*(1-v)*heat
 }
 c.fillStyle=j>449||d<.23?'#f88819':d<.5?'#b3220d':'#2a1816'
 c.save();c.translate(x,Y);c.rotate(a*15+t*(k+.5));c.scale(r*(.18+Math.abs(Math.cos(t*2+e*7))),r)
 c.beginPath();c.moveTo(-.8,0);c.lineTo(.12,-1.47);c.lineTo(.82,.43);c.lineTo(-.28,1);c.fill()
 if(r>4){c.fillStyle='#ffffff63';c.beginPath();c.moveTo(-.8,0);c.lineTo(.12,-1.47);c.lineTo(.15,.26);c.fill()}
 c.restore()
 }
 if(heat)light(0,mouth,heat*(200+13*Math.cos(t*8)),'#ffbb39cc')
 const flash=Math.sin(Math.PI*S(2.03,2.56))
 if(flash>.001)light(0,-65,flash*390,'#fff5b6')
}
function tick(now){
 let dt=Math.min(.06,(now-last)/1000);last=now
 if(!reduced||auto)clock+=dt
 if(auto||goal!==null){
 if(auto)p=Math.min(3,p+dt/4.5)
 else{p+=(goal-p)*(1-Math.exp(-dt*5));if(Math.abs(p-goal)<.004){p=goal;goal=null}}
 scrollTo(0,max*p/3)
 if(auto&&p>=3)mode(false)
 }else{
 const target=3*scrollY/max;p+=(target-p)*(reduced?1:1-Math.exp(-dt*10))
 if(Math.abs(p-target)<.001)p=target
 }
 if(Math.round(p)!==at){labels(Math.round(p));if(!auto)mode(false)}
 $('#prev').disabled=p<.01;$('#next').textContent=p>=2.99?'↻':'→'
 $('#down').style.visibility=p>=2.99?'hidden':'visible'
 $('i').style.transform='scaleX('+((p+1)/4)+')'
 if(!auto&&(p>=2.99)!==(play.textContent==="Powtórz"))mode(false)
 if(!reduced){px+=(mx-px)*.06;py+=(my-py)*.06}
 draw(clock);requestAnimationFrame(tick)
}
labels(0)
Promise.all([stone,bowl,blade].map(img=>img.decode())).then(()=>requestAnimationFrame(tick))
