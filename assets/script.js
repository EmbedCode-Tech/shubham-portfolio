(() => {
  'use strict';
  const $ = (s, c=document) => c.querySelector(s), $$ = (s,c=document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;
  const loader=$('#introLoader'), bar=$('.loader-track i'), pct=$('#loaderPercent');
  const finish=()=>loader?.classList.add('is-done');
  if(reduced) finish(); else {
    const start=performance.now();
    const tick=now=>{const n=Math.min(100,Math.round((now-start)/13));if(bar)bar.style.width=n+'%';if(pct)pct.textContent=String(n).padStart(2,'0');if(n<100)requestAnimationFrame(tick);else setTimeout(finish,250)};
    requestAnimationFrame(tick);addEventListener('load',()=>setTimeout(finish,500),{once:true});setTimeout(finish,2600);
  }
  const menu=$('#menuToggle'),nav=$('#navMenu');
  menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
  $$('a',nav||document).forEach(a=>a.addEventListener('click',()=>{nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false')}));
  $('#year').textContent=new Date().getFullYear();
  const progress=$('#progressBar'),update=()=>{const max=document.documentElement.scrollHeight-innerHeight;if(progress)progress.style.width=(max>0?scrollY/max*100:0)+'%'};
  addEventListener('scroll',update,{passive:true});update();
  if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('nav a[href^="#"]').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-35% 0px -55% 0px'});$$('main section[id]').forEach(s=>io.observe(s))}
  if(!coarse&&!reduced){
    const dot=$('#cursorDot'),ring=$('#cursorRing');let x=innerWidth/2,y=innerHeight/2,rx=x,ry=y;
    addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;dot.style.opacity=ring.style.opacity=1;dot.style.left=x+'px';dot.style.top=y+'px'});
    const follow=()=>{rx+=(x-rx)*.17;ry+=(y-ry)*.17;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(follow)};follow();
    $$('a,button,summary,.project-card,.skill-card').forEach(el=>{el.addEventListener('mouseenter',()=>ring.classList.add('is-hover'));el.addEventListener('mouseleave',()=>ring.classList.remove('is-hover'))});
  }
  const canvas=$('#particleCanvas'),hero=$('.hero'),ctx=canvas?.getContext('2d');
  if(canvas&&ctx&&!reduced){let w=0,h=0,ps=[],frame=0;const resize=()=>{const r=hero.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.6);w=r.width;h=r.height;canvas.width=w*d;canvas.height=h*d;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(d,0,0,d,0,0);ps=Array.from({length:Math.min(65,Math.max(25,Math.round(w*h/18000)))},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,r:Math.random()*1.5+.4}))};resize();addEventListener('resize',resize,{passive:true});const draw=()=>{ctx.clearRect(0,0,w,h);ps.forEach((p,i)=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fillStyle='rgba(94,207,255,.55)';ctx.fill();for(let j=i+1;j<ps.length;j++){const q=ps[j],dist=Math.hypot(p.x-q.x,p.y-q.y);if(dist<105){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(75,178,235,${(1-dist/105)*.12})`;ctx.stroke()}}});frame=requestAnimationFrame(draw)};draw();document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(frame);else draw()})}
  if(window.gsap&&window.ScrollTrigger&&!reduced){
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-copy .eyebrow',{y:18,opacity:0,duration:.7,delay:.45,ease:'power3.out'});
    gsap.from('.hero-copy h1',{y:55,opacity:0,filter:'blur(10px)',duration:1.15,delay:.52,ease:'power4.out'});
    gsap.from('.hero-copy .hero-intro,.hero-actions,.hero-meta',{y:24,opacity:0,duration:.8,stagger:.14,delay:.85,ease:'power3.out'});
    gsap.from('.hero-visual',{y:45,opacity:0,scale:.94,rotateY:-9,duration:1.25,delay:.65,ease:'power3.out'});
    gsap.from('.scroll-cue',{opacity:0,y:10,duration:.8,delay:1.5});
    $$('.section-kicker,.section-title,.section-note,.about-text').forEach(el=>gsap.from(el,{y:34,opacity:0,duration:.85,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}}));
    $$('.skill-card,.timeline-item,.project-card,.education-card').forEach((el,i)=>gsap.from(el,{y:42,opacity:0,rotateX:4,duration:.8,delay:i%3*.07,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}}));
    gsap.to('.circuit-board',{y:-32,rotate:1.5,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.2}});
    gsap.to('.hero-grid',{y:80,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
    $$('.skill-line span').forEach(el=>gsap.fromTo(el,{scaleX:0},{scaleX:1,duration:1.1,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 92%',once:true}}));
    $$('[data-count]').forEach(el=>{const target=+el.dataset.count;ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:()=>{const state={n:0};gsap.to(state,{n:target,duration:1.25,ease:'power2.out',onUpdate:()=>el.textContent=Math.round(state.n)})}})});
    $$('.project-art').forEach(el=>gsap.to(el,{y:-16,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:1}}));
  }else{$$('.reveal').forEach(el=>{el.style.opacity=1;el.style.transform='none'});$$('[data-count]').forEach(el=>el.textContent=el.dataset.count);$$('.skill-line span').forEach(el=>el.style.transform='scaleX(1)')}
  if(!coarse&&!reduced){$$('.skill-card,.project-card,.education-card').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;card.style.setProperty('--mx',px*100+'%');card.style.setProperty('--my',py*100+'%');if(card.matches('.project-card,.skill-card'))card.style.transform=`perspective(900px) rotateX(${(.5-py)*3.5}deg) rotateY(${(px-.5)*4}deg) translateY(-4px)`});card.addEventListener('pointerleave',()=>card.style.transform='')});$$('.btn').forEach(btn=>{btn.addEventListener('pointermove',e=>{const r=btn.getBoundingClientRect();btn.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.07}px,${(e.clientY-r.top-r.height/2)*.1}px)`});btn.addEventListener('pointerleave',()=>btn.style.transform='')})}
})();