import * as THREE from "three";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const CONFIG = {
  // Add the Sketchfab embed URL for a project to activate its viewer.
  // Example: "https://sketchfab.com/models/MODEL_ID/embed"
  sketchfabModels: {
    track: "",
    servo: "",
    gsm: "",
    medicine: "",
    packaging: ""
  },
  // Optional Spline scene URL. If set, it replaces the Three.js hero scene.
  splineUrl: window.PORTFOLIO_SPLINE_URL || ""
};

const projectNames = {
  track: "Track & Trace System",
  servo: "Servo-Based Label Applicator",
  gsm: "GSM-Based Annunciator",
  medicine: "Automated Medicine Dispenser Robot",
  packaging: "TDK Capacitor Case Packaging"
};

function initLoader() {
  const loader = $("#loader");
  const hide = () => window.setTimeout(() => loader?.classList.add("done"), 350);
  if (document.readyState === "complete") hide();
  else window.addEventListener("load", hide, { once: true });
  window.setTimeout(hide, 2400);
}

function initNavigation() {
  const toggle = $("#menuToggle");
  const nav = $("#nav");
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$("#nav a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  }));
  $("#year").textContent = new Date().getFullYear();
}

function initHeroScene() {
  const host = $(".hero-visual");
  const canvas = $("#pcbCanvas");
  if (!host || !canvas) return;

  if (CONFIG.splineUrl) {
    const frame = document.createElement("iframe");
    frame.className = "spline-hero";
    frame.src = CONFIG.splineUrl;
    frame.title = "Interactive 3D embedded systems scene";
    frame.loading = "lazy";
    frame.allow = "autoplay; fullscreen; xr-spatial-tracking";
    frame.setAttribute("allowfullscreen", "");
    canvas.replaceWith(frame);
    return;
  }

  let renderer, scene, camera, board, animationId;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    host.classList.add("scene-fallback");
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const width = host.clientWidth;
  const height = host.clientHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0, 4.8, 10.5);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0x8abfff, 1.25));
  const key = new THREE.PointLight(0x50dcff, 65, 18);
  key.position.set(3, 4, 4);
  scene.add(key);
  const fill = new THREE.PointLight(0x627bff, 45, 20);
  fill.position.set(-4, 1, -3);
  scene.add(fill);

  board = new THREE.Group();
  scene.add(board);

  const pcbMat = new THREE.MeshStandardMaterial({ color: 0x0b2635, metalness: 0.55, roughness: 0.42 });
  const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.18, 4.3), pcbMat);
  boardMesh.position.y = -0.13;
  board.add(boardMesh);

  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x1b819b, metalness: 0.8, roughness: 0.28 });
  const edge = new THREE.Mesh(new THREE.BoxGeometry(6.36, 0.055, 4.36), edgeMat);
  edge.position.y = -0.22;
  board.add(edge);

  const traceMat = new THREE.MeshStandardMaterial({ color: 0x35c9df, emissive: 0x0b6c88, emissiveIntensity: 1.15, metalness: 0.5, roughness: 0.3 });
  const tracePositions = [
    [-2.4, .0, -1.4, 2.4, .0, -1.4], [-2.4, .0, -.7, -1.2, .0, -.7],
    [-1.2, .0, -.7, -1.2, .0, 1.3], [-1.2, .0, 1.3, 1.9, .0, 1.3],
    [1.9, .0, 1.3, 1.9, .0, -.9], [1.9, .0, -.9, 2.6, .0, -.9],
    [-2.5, .0, .7, -.7, .0, .7], [-.7, .0, .7, -.7, .0, -1.5],
    [.7, .0, -1.7, .7, .0, -.8], [.7, .0, -.8, 2.6, .0, -.8],
    [-2.8, .0, 1.55, -1.9, .0, 1.55], [-1.9, .0, 1.55, -1.9, .0, .95]
  ];
  tracePositions.forEach(([x1,y1,z1,x2,y2,z2]) => {
    const dx=x2-x1, dz=z2-z1, length=Math.hypot(dx,dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, .025, .035), traceMat);
    mesh.position.set((x1+x2)/2, .005, (z1+z2)/2);
    mesh.rotation.y = -Math.atan2(dz,dx);
    board.add(mesh);
  });

  const chipMat = new THREE.MeshStandardMaterial({ color: 0x101725, metalness: .7, roughness: .28 });
  const chipTop = new THREE.MeshStandardMaterial({ color: 0x18283b, metalness: .55, roughness: .3, emissive: 0x061a2d, emissiveIntensity: .5 });
  function addChip(x,z,w,d,h=0.34) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), chipMat);
    body.position.y = .17;
    group.add(body);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w*.88,.035,d*.88), chipTop);
    top.position.y = .35;
    group.add(top);
    const pinMat = new THREE.MeshStandardMaterial({color:0x91d9e8,metalness:.85,roughness:.2});
    for(let i=0;i<Math.max(3,Math.floor(w/.18));i++){
      const px=-w/2+.09+i*(w-.18)/(Math.max(3,Math.floor(w/.18))-1);
      [-1,1].forEach(side=>{
        const pin=new THREE.Mesh(new THREE.BoxGeometry(.045,.045,.14),pinMat);
        pin.position.set(px,.08,side*(d/2+.045));group.add(pin);
      });
    }
    group.position.set(x,0,z);board.add(group);
    const glow = new THREE.PointLight(0x43dfff, 2.5, 2.1);
    glow.position.set(x,.55,z);board.add(glow);
  }
  addChip(-.15,-.25,1.35,1.1,.42);
  addChip(2.05,.15,.82,.78,.3);
  addChip(-2.25,-.95,.72,.65,.28);
  addChip(-2.15,1.45,.82,.62,.28);
  addChip(.55,1.55,.62,.5,.26);

  const componentMat = new THREE.MeshStandardMaterial({color:0x5ba6b8,metalness:.72,roughness:.24});
  for(let i=0;i<24;i++){
    const x=-2.75+(i%8)*.77, z=-1.7+Math.floor(i/8)*1.65;
    const part=new THREE.Mesh(new THREE.BoxGeometry(.16,.14,.22),componentMat);
    part.position.set(x,.08,z);board.add(part);
  }
  const ledMat = new THREE.MeshStandardMaterial({color:0x75f7ff,emissive:0x24cfff,emissiveIntensity:2.8});
  [[-2.7,-1.8],[2.7,1.7],[2.7,-1.8],[-2.7,1.7]].forEach(([x,z])=>{
    const led=new THREE.Mesh(new THREE.SphereGeometry(.075,12,12),ledMat);
    led.position.set(x,.16,z);board.add(led);
  });

  const ringMat = new THREE.MeshBasicMaterial({color:0x3288b8,transparent:true,opacity:.5});
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.9,.008,8,120),ringMat);
  ring.rotation.x=Math.PI/2;ring.position.y=-.45;scene.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.3,.006,8,120),new THREE.MeshBasicMaterial({color:0x5b7aff,transparent:true,opacity:.28}));
  ring2.rotation.x=Math.PI/2;ring2.position.y=-.5;scene.add(ring2);

  const stars = new THREE.Group();
  const starGeo = new THREE.BufferGeometry();
  const starPositions=[];
  for(let i=0;i<160;i++) starPositions.push((Math.random()-.5)*13,Math.random()*4-1,(Math.random()-.5)*10);
  starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPositions,3));
  const starPoints = new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x65dfff,size:.025,transparent:true,opacity:.7}));
  stars.add(starPoints);scene.add(stars);

  let pointerX=0,pointerY=0;
  host.addEventListener("pointermove",e=>{
    const rect=host.getBoundingClientRect();
    pointerX=((e.clientX-rect.left)/rect.width-.5);
    pointerY=((e.clientY-rect.top)/rect.height-.5);
  },{passive:true});

  const clock=new THREE.Clock();
  function render(){
    animationId=requestAnimationFrame(render);
    const t=clock.getElapsedTime();
    if(!reducedMotion){
      board.rotation.y=Math.sin(t*.22)*.16+pointerX*.12;
      board.rotation.x=-.16+Math.cos(t*.2)*.035-pointerY*.07;
      board.position.y=Math.sin(t*.65)*.08;
      ring.rotation.z=t*.035;
      ring2.rotation.z=-t*.025;
      stars.rotation.y=t*.008;
    }
    renderer.render(scene,camera);
  }
  render();

  const resize=()=>{
    const w=host.clientWidth,h=host.clientHeight;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
  };
  const observer=new ResizeObserver(resize);observer.observe(host);
  window.addEventListener("beforeunload",()=>{cancelAnimationFrame(animationId);observer.disconnect();renderer.dispose();},{once:true});
}

function initAnimations() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from(".hero-copy > *",{y:24,opacity:0,duration:.85,stagger:.12,ease:"power3.out",delay:.25});
  gsap.from(".hero-visual",{opacity:0,scale:.94,duration:1.2,ease:"power2.out",delay:.35});
  $$(".section-kicker").forEach(el=>gsap.from(el,{scrollTrigger:{trigger:el,start:"top 88%"},x:-25,opacity:0,duration:.7,ease:"power2.out"}));
  $$(".section-heading").forEach(el=>gsap.from(el,{scrollTrigger:{trigger:el,start:"top 85%"},y:35,opacity:0,duration:.8,ease:"power3.out"}));
  $$(".skill-card").forEach((el,i)=>gsap.from(el,{scrollTrigger:{trigger:el,start:"top 90%"},y:30,opacity:0,duration:.65,delay:(i%3)*.07,ease:"power2.out"}));
  $$(".timeline-item").forEach(el=>gsap.from(el,{scrollTrigger:{trigger:el,start:"top 88%"},x:35,opacity:0,duration:.75,ease:"power2.out"}));
  $$(".project-card").forEach((el,i)=>gsap.from(el,{scrollTrigger:{trigger:el,start:"top 88%"},y:38,opacity:0,duration:.75,delay:(i%2)*.08,ease:"power2.out"}));
  gsap.from(".education-list article",{scrollTrigger:{trigger:".education-list",start:"top 85%"},y:20,opacity:0,duration:.65,stagger:.12});
  gsap.from(".contact-content > *",{scrollTrigger:{trigger:".contact",start:"top 75%"},y:24,opacity:0,duration:.7,stagger:.1});
}

function initModelViewer() {
  const modal=$("#modelModal"),frameWrap=$("#modelFrameWrap"),title=$("#modalTitle");
  const close=()=>{
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden","true");
    frameWrap.innerHTML="";
    document.body.style.overflow="";
  };
  $$("[data-model]").forEach(button=>{
    button.addEventListener("click",()=>{
      const key=button.dataset.model;
      title.textContent=projectNames[key]||"Project 3D Preview";
      frameWrap.innerHTML="";
      const url=CONFIG.sketchfabModels[key];
      if(url && /^https:\/\/(sketchfab\.com|www\.sketchfab\.com)\//.test(url)){
        const iframe=document.createElement("iframe");
        iframe.src=url;
        iframe.title=title.textContent+" 3D model";
        iframe.allow="autoplay; fullscreen; xr-spatial-tracking";
        iframe.setAttribute("allowfullscreen","");
        iframe.loading="lazy";
        frameWrap.appendChild(iframe);
      } else {
        const empty=document.createElement("div");
        empty.className="model-empty";
        empty.innerHTML='<div class="empty-cube">◇</div><h4>3D model slot ready</h4><p>Add a Sketchfab embed URL for this project in <code>assets/script.js</code>. The viewer will load only when requested to keep the portfolio fast.</p><a href="https://sketchfab.com/3d-models" target="_blank" rel="noopener">Find a model on Sketchfab ↗</a>';
        frameWrap.appendChild(empty);
      }
      modal.classList.add("open");
      modal.setAttribute("aria-hidden","false");
      document.body.style.overflow="hidden";
    });
  });
  $$("[data-close]",modal).forEach(el=>el.addEventListener("click",close));
  window.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))close();});
}

initLoader();
initNavigation();
initHeroScene();
initModelViewer();
window.addEventListener("load",initAnimations,{once:true});
