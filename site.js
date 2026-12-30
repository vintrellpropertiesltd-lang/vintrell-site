/* Vintrell. One script for every page. Needs gsap, ScrollTrigger and SplitText (all free). */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* sign-in links in emails open the home page; pass them on to the login page */
if(/[?&](token_hash|code)=|access_token=|error_description=/.test(location.search+location.hash)&&!/login/.test(location.pathname))location.replace('login.html'+location.search+location.hash);
/* old addresses on the first site */
const old={'#login':'login.html','#property':'off-market.html','#media':'ai.html','#media-setters':'ai.html','#media-team':'ai.html','#privacy-notice':'privacy.html','#terms':'terms.html'}[location.hash];if(old&&$('#hero'))location.replace(old);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* The public key. The database's own rules decide what anyone can see. */
const SUPABASE_URL='https://uymcxolwugscmzcggwns.supabase.co',SUPABASE_KEY='sb_publishable_K5J1J7kKzE9egKUO7e8BiA_iMy2_bw8';

const head=$('header'),nav=$('nav'),mb=$('.mb');
const onScroll=()=>head.classList.toggle('on',scrollY>40);addEventListener('scroll',onScroll,{passive:true});onScroll();
mb?.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu'});
nav?.addEventListener('click',e=>{if(e.target.closest('a')&&nav.classList.contains('open'))mb.click()});

/* before and after sliders */
$$('.ba').forEach(b=>{const i=$('input',b);i.addEventListener('input',()=>b.style.setProperty('--x',i.value+'%'))});

/* the walkthrough only loads when someone asks for it: it's about 10MB */
$$('[data-demo]').forEach(b=>b.addEventListener('click',()=>{const f=document.createElement('iframe');f.src=b.dataset.demo;f.title='Demo house walkthrough';f.allow='fullscreen';const w=b.closest('.frame');w.replaceChildren(f);f.focus({preventScroll:true});w.scrollIntoView({block:'start'})}));

/* contact form */
$$('form').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const d=new FormData(f),said=$('#said',f),g=k=>(d.get(k)||'').toString().trim();
 const message=['Phone: '+g('phone'),g('what')&&'Buying: '+g('what'),g('areas')&&'Areas: '+g('areas'),g('budget')&&'Budget: '+g('budget'),g('funds')&&'Cash or finance: '+g('funds'),g('message')].filter(Boolean).join('\n');
 if(!SUPABASE_URL){said.textContent='This is the preview, so nothing was sent. On the live site this goes straight to us.';return}
 const btn=$('button',f);btn.disabled=true;
 try{const r=await fetch(SUPABASE_URL+'/rest/v1/enquiries',{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+SUPABASE_KEY,Prefer:'return=minimal'},body:JSON.stringify({name:g('name'),email:g('email'),interest:f.dataset.interest,message})});if(!r.ok)throw 0;f.reset();said.textContent="Thanks, we've got it. One of us will come back to you."}
 catch{said.textContent="That didn't send. Please ring 07379 051732 or email "+f.dataset.mail+'.'}
 btn.disabled=false}));

/* a scroll film: numbered pictures drawn on a canvas as you scroll. o = as bought, n = after the work.
   Pictures are unpacked just ahead of the scroll, off the main thread, and neighbouring ones are blended, so it stays smooth. */
function film(cv,{src,n,oTo,nFrom,fit,paint}){
 const ctx=cv.getContext('2d'),blob={},pic=new Map(),busy=new Set(),R=9;let f=0,W=0,H=0,dir_=1;
 const key=(m,i)=>m+String(i).padStart(2,'0'),has=(m,i)=>m==='o'?i>=0&&i<=oTo:i>=nFrom&&i<n;
 const open=async k=>{if(pic.has(k)||busy.has(k)||!blob[k])return;busy.add(k);try{const b=await createImageBitmap(blob[k]);pic.set(k,b);if(Math.abs(+k.slice(1)-f)<1.5)draw()}catch{}busy.delete(k)};
 const ahead=()=>{const c=Math.round(f);for(let d=0;d<=R;d++)for(const i of d?[c+d*dir_,c-d*dir_]:[c])for(const m of 'on')if(has(m,i)&&(d<=R-3||(i-c)*dir_>0))open(key(m,i));
  for(const [k,b] of pic)if(Math.abs(+k.slice(1)-c)>R+4){b.close?.();pic.delete(k)}};
 const near=(m,i)=>{for(let d=0;d<=R+4;d++)for(const x of [i-d,i+d]){const p=pic.get(key(m,x));if(p)return p}};
 const put=(p,a=1,clip=1)=>{if(!p||a<=.004||clip<=0)return;const s=(fit==='cover'?Math.max:Math.min)(W/p.width,H/p.height),w=p.width*s,h=p.height*s;if(clip<1){ctx.save();ctx.beginPath();ctx.rect(0,0,W*clip,H);ctx.clip()}ctx.globalAlpha=a;ctx.drawImage(p,(W-w)/2,(H-h)/2,w,h);ctx.globalAlpha=1;if(clip<1)ctx.restore()};
 const pair=(m,a,clip)=>{const lo=m==='o'?0:nFrom,hi=m==='o'?oTo:n-1,g=Math.min(hi,Math.max(lo,f)),i=Math.floor(g),p=near(m,i),q=pic.get(key(m,i+1));put(p,a,clip);if(q&&q!==p&&g>i)put(q,a*(g-i),clip)};
 const draw=()=>{if(!W)return;ctx.fillStyle='#0c0b0a';ctx.fillRect(0,0,W,H);paint({f,pair,ctx,W,H})};
 const size=()=>{const r=Math.min(devicePixelRatio||1,1600/Math.max(cv.clientWidth,1),1.5);W=cv.width=Math.round(cv.clientWidth*r);H=cv.height=Math.round(cv.clientHeight*r);draw()};
 new ResizeObserver(size).observe(cv);
 /* one file per film: a line per picture, rough ones first, so it can start before the rest arrives */
 const start=async()=>{for(const one of [].concat(src))try{const r=await fetch(one),rd=r.body.getReader(),td=new TextDecoder();let s='';for(;;){const {done,value}=await rd.read();s+=done?'':td.decode(value,{stream:true});let i;while((i=s.indexOf('\n'))>=0){const l=s.slice(0,i).replace(/,$/,'');s=s.slice(i+1);if(l.length<9)continue;const [k,d]=JSON.parse(l),t=atob(d),u=new Uint8Array(t.length);for(let j=0;j<t.length;j++)u[j]=t.charCodeAt(j);blob[k]=new Blob([u],{type:'image/webp'});if(Math.abs(+k.slice(1)-f)<=R)open(k)}if(done)break}}catch(e){console.error(e)}};
 return{start,set(v){if(Math.abs(v-f)<.004)return;dir_=v>f?1:-1;f=v;ahead();draw()}}}

const sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
const phone=matchMedia('(max-width:820px)').matches;
const hc=$('#film'),cc=$('#cut');let F,C;
if(hc){F=film(hc,{src:phone?['img/living-m-1.json','img/living-m-2.json']:['img/living-1.json','img/living-2.json'],n:72,oTo:44,nFrom:31,fit:'cover',paint({f,pair,ctx,W,H}){const q=sm((f-31)/12.5);if(q<1)pair('o',1,1);pair('n',1,q);if(q>0&&q<1){ctx.fillStyle='#c9a45c';ctx.fillRect(W*q-W/900,0,W/450,H)}}});F.done=F.start()}
if(cc){C=film(cc,{src:'img/cut.json',n:72,oTo:49,nFrom:36,fit:'contain',paint({f,pair}){const q=sm((f-36)/12.5);if(q<1)pair('o',1,1);if(q>0)pair('n',q,1)}});let on=0;const go=()=>on++||C.start();if(F)F.done.then(go);new IntersectionObserver((e,ob)=>{if(e[0].isIntersecting){go();ob.disconnect()}},{rootMargin:'2500px'}).observe(cc)}

/* ties a tall section to a number from 0 to 1, eased over a few hundredths of a second so a mouse wheel doesn't jump */
function onScrub(sec,fn){let cur=-1,goal=0,last=0,run=false,seen=true;const read=()=>{const b=sec.getBoundingClientRect();goal=Math.min(1,Math.max(0,-b.top/Math.max(1,b.height-innerHeight)))};
 const step=t=>{const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(cur<0)cur=goal;cur+=(goal-cur)*(1-Math.exp(-dt*16));if(Math.abs(goal-cur)<.0004)cur=goal;fn(cur);if(cur!==goal&&seen)requestAnimationFrame(step);else run=false};
 const go=()=>{read();if(!run&&goal!==cur){run=true;last=performance.now();requestAnimationFrame(step)}};
 addEventListener('scroll',go,{passive:true});addEventListener('resize',go);new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()}).observe(sec);read();go()}

/* AI page: colour streams. Adapted from ThreeUI "Stream Convergence", (c) 2026 Meng To, MIT licence */
const ac=$('#streams');if(ac){const g=ac.getContext('webgl');if(g){const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
 g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;uniform float t;uniform vec2 r;varying vec2 v;
 void main(){vec2 p=v*2.-1.;p.x*=r.x/r.y;float a=.35;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec3 c=vec3(.047,.043,.039);float m=smoothstep(-1.6,1.6,p.x);
 for(int i=0;i<3;i++){float o=float(1-i)*mix(.42,.03,m);float y=p.y-.28+o+sin(p.x*2.2-t*.5+float(i)*mix(2.1,.0,m))*mix(.34,.06,m);float w=smoothstep(.07,.0,abs(y))*.75+smoothstep(.32,.0,abs(y))*.16;c+=w*(i==0?vec3(.79,.64,.36):i==1?vec3(.94,.88,.78):vec3(.36,.52,.43))*.62;}
 gl_FragColor=vec4(c,1.);}`));g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'p');g.vertexAttribPointer(g.getAttribLocation(P,'p'),2,g.FLOAT,false,0,0);
 const ut=g.getUniformLocation(P,'t'),ur=g.getUniformLocation(P,'r');let on=true;const go=s=>{ac.width=ac.clientWidth;ac.height=ac.clientHeight;g.viewport(0,0,ac.width,ac.height);g.uniform1f(ut,s/1000);g.uniform2f(ur,ac.width,ac.height);g.drawArrays(g.TRIANGLES,0,3);if(on&&!still)requestAnimationFrame(go)};
 new IntersectionObserver(e=>{const w=on;on=e[0].isIntersecting;if(on&&!w)requestAnimationFrame(go)}).observe(ac);requestAnimationFrame(go)}}

/* movement. Everything is readable without it: these only animate from a start position */
const G=window.gsap;
if(!G||!window.ScrollTrigger||still){document.documentElement.classList.add('still');setTimeout(()=>{F?.set(71);C?.set(34)},400)}
else{G.registerPlugin(ScrollTrigger,SplitText);
(document.fonts?.ready||Promise.resolve()).then(()=>{
 const h1=$('h1');if(h1){SplitText.create(h1,{type:'words,chars',autoSplit:true,onSplit:s=>G.from(s.chars,{yPercent:70,opacity:0,duration:.7,stagger:.014,ease:'power3.out'})})}
 $$('h2.sp').forEach(h=>SplitText.create(h,{type:'words',autoSplit:true,onSplit:s=>G.from(s.words,{yPercent:45,opacity:0,duration:.6,stagger:.045,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 86%',once:true}})}));
 if(F){const tl=G.timeline({paused:true});tl.to('#hero .a',{autoAlpha:0,y:-40,duration:.1},.15).to('#hero .shade',{opacity:0,duration:.1},.17).to('#hero .shade',{opacity:.72,duration:.1},.62).fromTo('#hero .b',{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.11},.63).to({},{duration:.01},.99);
  onScrub($('#hero'),p=>{F.set(Math.min(1,p*1.06)*71);tl.progress(p)})}
 if(C){const st=$$('.cut .steps>div'),tl=G.timeline({paused:true});G.set(st.slice(1),{autoAlpha:0});G.set('.pins li',{autoAlpha:0,x:20});
  [.21,.45,.70].forEach((t,i)=>tl.to(st[i],{autoAlpha:0,y:-30,duration:.035},t).fromTo(st[i+1],{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.045},t+.035));
  tl.to('.pins li',{autoAlpha:1,x:0,duration:.04,stagger:.02},.5).to('.pins li',{autoAlpha:0,duration:.035},.70).to({},{duration:.01},.99);
  onScrub($('#house'),p=>{C.set(p*71);tl.progress(p)})}
 const mm=G.matchMedia();
 mm.add('(min-width:821px)',()=>{const s=$$('.sheet');if(s.length){const w=()=>Math.min(s[0].offsetWidth*1.03,(innerWidth-40)/4.35);
   G.set(s,{rotation:i=>(i-1.5)*1.5,x:i=>i*5,y:i=>i*4,zIndex:i=>4-i});G.to(s,{x:i=>(i-1.5)*w(),rotation:i=>(i-1.5)*2.2,y:i=>Math.abs(i-1.5)*13,ease:'none',stagger:.03,scrollTrigger:{trigger:'.pack',start:'top 82%',end:'top 24%',scrub:.6,invalidateOnRefresh:true}})}
  $$('.line b').forEach(b=>G.from(b,{scaleX:0,ease:'none',scrollTrigger:{trigger:b.parentNode,start:'top 80%',end:'top 28%',scrub:.5}}))});
 mm.add('(max-width:820px)',()=>{$$('.line b').forEach(b=>G.from(b,{scaleY:0,ease:'none',scrollTrigger:{trigger:b.parentNode,start:'top 75%',end:'bottom 60%',scrub:.5}}))});
 const ms=$$('.msg');if(ms.length){const r=[[-14,-9,30],[22,7,-40],[-30,5,70],[34,-12,20],[-10,11,-60],[18,-6,50]];G.from(ms,{x:i=>r[i%6][0]*3,y:i=>r[i%6][2],rotation:i=>r[i%6][1],stagger:.05,ease:'power1.inOut',scrollTrigger:{trigger:'.inbox',start:'top 85%',end:'top 25%',scrub:.6}})}
 $$('.ba').forEach(b=>{const o={x:88};G.to(o,{x:42,duration:1.6,ease:'power2.inOut',scrollTrigger:{trigger:b,start:'top 68%',once:true},onUpdate:()=>{b.style.setProperty('--x',o.x+'%');$('input',b).value=o.x}})});
 $$('.up').forEach(u=>G.from(u,{y:24,opacity:0,duration:.6,ease:'power2.out',scrollTrigger:{trigger:u,start:'top 90%',once:true}}));
 ScrollTrigger.sort();ScrollTrigger.refresh();
 $$('video').forEach(v=>new IntersectionObserver(e=>e[0].isIntersecting?v.play().catch(()=>{}):v.pause()).observe(v));
})}
}
