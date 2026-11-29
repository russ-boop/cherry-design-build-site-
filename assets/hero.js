/* Scroll hero: scrubs the house scene with scroll position. */
(()=>{
const hero=document.getElementById('build');if(!hero)return;
const $=s=>hero.querySelector(s),$$=s=>[...hero.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),rng=(p,a,b)=>clamp((p-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2;
const tri=(p,a,m,b)=>p<a||p>b?0:p<m?(p-a)/(m-a):(b-p)/(b-m);

let w='';for(let i=0;i<46;i++){const x=-600+i*38+(i*53%17),h=24+(i*37%30);w+=`<path d="M${x} 704l-8 -${h} M${x} 704l5 -${h+12} M${x} 704l14 -${h-6}"/>`}
$('#weeds').innerHTML=w;

const sc=$('#scene'),stage=$('.sh-stage'),top=document.querySelector('header.top');let vb=[100,40,1400,820];
const rA=$('#rA'),rB=$('#rB'),wipe=$('#wipe'),wR=$('#wipeR'),wC=$('#wipeC'),cam=$('#cam'),bp=$('#bp'),dr=$$('.sh-dr'),
  dusk=$('#dusk'),shade=$('#shade'),glow=$('#glow'),sw=$('#shSwirl'),book=$('#shBook'),bar=$('#shBar'),hint=$('#shHint'),intro=$('#shIntro'),caps=$$('.sh-cap');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

function fit(){
  const hh=top?top.offsetHeight:0;stage.style.setProperty('--hh',hh+'px');
  const W=stage.clientWidth,H=stage.clientHeight,a=W/H,port=a<1.05,R=port?[390,40,820,860]:[100,40,1400,820];
  if(a>R[2]/R[3]){const h=R[3],wd=h*a;vb=[800-wd/2,R[1],wd,h]}else{const wd=R[2],h=wd/a;vb=[R[0],Math.min(R[1],700-.66*h),wd,h]}
  /* make room for the sticky site header */
  vb[1]-=hh/H*vb[3]*.6;
  sc.setAttribute('viewBox',vb.join(' '));update();
}
function update(){
  let p;
  if(still)p=.92;else{const r=hero.getBoundingClientRect();p=clamp(-r.top/(r.height-innerHeight))}
  const Wp=ease(rng(p,.13,.37)),x=vb[0]+Wp*vb[2];
  rA.setAttribute('width',x+3000);rB.setAttribute('x',x);
  wR.setAttribute('x',x-30);wC.setAttribute('x',x-2);wipe.setAttribute('opacity',Wp>0&&Wp<1?1:0);
  const z=ease(rng(p,.38,.5))-ease(rng(p,.57,.67)),port=innerWidth<innerHeight,s=1+z*(port?.9:1.25),
    cx=vb[0]+vb[2]/2,cy=vb[1]+vb[3]/2,fx=lerp(cx,750,z),fy=lerp(cy,port?590:600,z);
  cam.setAttribute('transform',`translate(${cx} ${cy}) scale(${s}) translate(${-fx} ${-fy})`);
  const b=rng(p,.56,.61)*(1-rng(p,.72,.78)),t=rng(p,.58,.7);
  bp.setAttribute('opacity',b);dr.forEach((e,i)=>{e.style.strokeDasharray=1;e.style.strokeDashoffset=1-clamp(t*1.4-i*.07)});
  const d=rng(p,.75,.9);dusk.setAttribute('opacity',d);shade.setAttribute('opacity',d*.42);glow.setAttribute('opacity',d);
  const so=Math.max(tri(p,.52,.57,.62),tri(p,.69,.74,.79));sw.style.opacity=so;sw.style.transform=`rotate(${p*1440}deg) scale(${.6+so*.6})`;
  caps.forEach(c=>{const a=+c.dataset.a,e=+c.dataset.b,o=Math.min(a===0?1:rng(p,a,a+.03),1-rng(p,e-.03,e));
    c.style.opacity=o;c.style.transform=`translateX(${(1-o)*(p<a+.03?-60:60)}px) skewX(${(1-o)*-8}deg)`});
  book.classList.toggle('on',p>.85);bar.style.transform=`scaleX(${p})`;
  const h=1-rng(p,.01,.05);hint.style.opacity=h;intro.style.opacity=h;
}
let tick=false;
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{update();tick=false})}},{passive:true});
addEventListener('resize',fit);
fit();
})();
