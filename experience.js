
(function(){
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
 const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const data=window.JMB_PRODUCTS||[];
 function initHome(){
  const shelf=$("#homeLaunchShelf");if(shelf){
   shelf.innerHTML=data.filter(p=>p.isNew).slice(0,3).map(p=>'<a class="launch-card" href="./products.html"><img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" data-fallback-label="'+esc(p.code+" "+p.name)+'"><div><small>New in catalogue</small><b>'+esc(p.name)+'</b><span>'+esc(p.code)+' · '+esc(p.size)+'</span></div></a>').join("");
  }
  initThree();
 }
 function initThree(){
  const canvas=$("#jmb3dCanvas");if(!canvas)return;
  const stage=canvas.parentElement;
  if(!window.THREE){stage.classList.add("three-fallback");return}
  const T=window.THREE;let renderer,scene,camera,group,metal,raf=0,resizeObserver;
  try{
   renderer=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0,0);
   scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,1000);camera.position.set(75,68,215);
   scene.add(new T.HemisphereLight(0xffffff,0x6a7a6c,2));
   const key=new T.DirectionalLight(0xffffff,3.2);key.position.set(90,140,160);scene.add(key);
   const fill=new T.DirectionalLight(0xd3e5ff,1.3);fill.position.set(-120,45,-80);scene.add(fill);
   group=new T.Group();scene.add(group);
   const shape=new T.Shape();shape.moveTo(-23,-12);shape.lineTo(23,-12);shape.lineTo(23,-7);shape.lineTo(-16,-7);shape.lineTo(-16,7);shape.lineTo(23,7);shape.lineTo(23,12);shape.lineTo(-23,12);shape.closePath();
   const geometry=new T.ExtrudeGeometry(shape,{depth:152,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:1,bevelThickness:1});geometry.center();
   metal=new T.MeshStandardMaterial({color:0xaeb7bb,metalness:.92,roughness:.24});
   const body=new T.Mesh(geometry,metal);body.rotation.x=.2;group.add(body);
   const edges=new T.LineSegments(new T.EdgesGeometry(geometry),new T.LineBasicMaterial({color:0x56655c,transparent:true,opacity:.42}));edges.rotation.copy(body.rotation);group.add(edges);
   let x=0,y=0,tx=0,ty=0;
   stage.addEventListener("pointermove",e=>{const r=stage.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5});
   stage.addEventListener("pointerleave",()=>{tx=0;ty=0});
   function resize(){const w=stage.clientWidth||450,h=stage.clientHeight||360;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
   resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);resize();
   function draw(){raf=requestAnimationFrame(draw);x+=(tx-x)*.04;y+=(ty-y)*.04;group.rotation.y+=.003;group.rotation.x=.18+y*.42;group.rotation.z=x*.22;renderer.render(scene,camera)}
   draw();
   $("#finishSwatches")?.addEventListener("click",e=>{const b=e.target.closest("[data-finish]");if(!b)return;metal.color.set(b.dataset.finish);$$(".finish-swatch").forEach(x=>x.classList.toggle("active",x===b))});
   window.addEventListener("pagehide",()=>{cancelAnimationFrame(raf);resizeObserver?.disconnect();renderer?.dispose()},{once:true});
  }catch(err){console.warn("3D preview unavailable:",err);stage.classList.add("three-fallback")}
 }
 function initProducts(){
  const grid=$("#productGrid");if(!grid)return;
  const launch=$("#launchShelf"),favBtn=$("#wishlistToggle"),sortSel=$("#productSort"),gridBtn=$("#gridToggle");
  const itemKey=i=>{const p=data[i]||{};return (p.code||"no-code")+"|"+(p.name||"")};
  let favs=new Set();try{favs=new Set(JSON.parse(localStorage.getItem("jmbWishlist")||"[]"))}catch(e){}
  let wishlistOnly=false,sortMode="featured",listView=false;
  if(launch){
   launch.innerHTML=data.map((p,i)=>p.isNew?'<article class="launch-card" data-launch-index="'+i+'"><img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" data-fallback-label="'+esc(p.code+" "+p.name)+'"><div><small>New in catalogue</small><b>'+esc(p.name)+'</b><span>'+esc(p.code)+' · '+esc(p.size)+'</span></div></article>':"").join("");
   launch.addEventListener("click",e=>{const c=e.target.closest("[data-launch-index]");if(!c)return;const i=c.dataset.launchIndex;const detail=grid.querySelector('[data-detail="'+i+'"]');detail?.click()});
  }
  function decorate(){
   const cards=$$(".product-card",grid);
   cards.forEach(card=>{
    const photo=$(".product-photo",card);if(!photo)return;
    const index=Number(photo.dataset.detail||$(".product-info [data-detail]",card)?.dataset.detail||0);
    const p=data[index];if(p?.isNew&&!$(".product-new-tag",photo)){const tag=document.createElement("span");tag.className="product-new-tag";tag.textContent="NEW IN 2026–27";photo.appendChild(tag)}
    if(!$(".product-fav",photo)){const b=document.createElement("button");b.type="button";b.className="product-fav";b.dataset.wishlistIndex=String(index);b.setAttribute("aria-label","Toggle wishlist");photo.appendChild(b)}
    const heart=$(".product-fav",photo);if(heart){const active=favs.has(itemKey(index));heart.classList.toggle("active",active);heart.textContent=active?"♥":"♡";heart.title=active?"Remove from wishlist":"Add to wishlist"}
   });
   applyFiltersAndSort();
  }
  function applyFiltersAndSort(){
   let cards=$$(".product-card",grid);
   if(sortMode!=="featured")cards.sort((a,b)=>{
    const ai=Number($(".product-photo",a)?.dataset.detail||0),bi=Number($(".product-photo",b)?.dataset.detail||0),pa=data[ai]||{},pb=data[bi]||{};
    return sortMode==="name"?(pa.name||"").localeCompare(pb.name||""):(pa.code||"").localeCompare(pb.code||"");
   });
   if(sortMode!=="featured")cards.forEach(c=>grid.appendChild(c));
   cards.forEach(c=>{
    const i=Number($(".product-photo",c)?.dataset.detail||0);
    c.style.display=wishlistOnly&&!favs.has(itemKey(i))?"none":"";
   });
   grid.classList.toggle("product-list-view",listView);
   if(favBtn){favBtn.classList.toggle("active",wishlistOnly);favBtn.textContent=wishlistOnly?"♥ Favourites":"♡ Wishlist"}
   if(gridBtn){gridBtn.classList.toggle("active",!listView);gridBtn.textContent=listView?"☷ List":"▦ Grid"}
  }
  grid.addEventListener("click",e=>{
   const b=e.target.closest("[data-wishlist-index]");if(!b)return;
   e.preventDefault();e.stopPropagation();
   const i=Number(b.dataset.wishlistIndex),k=itemKey(i);
   if(favs.has(k))favs.delete(k);else favs.add(k);
   localStorage.setItem("jmbWishlist",JSON.stringify(Array.from(favs)));decorate();
  });
  favBtn?.addEventListener("click",()=>{wishlistOnly=!wishlistOnly;applyFiltersAndSort()});
  sortSel?.addEventListener("change",()=>{sortMode=sortSel.value;applyFiltersAndSort()});
  gridBtn?.addEventListener("click",()=>{listView=!listView;applyFiltersAndSort()});
  const observer=new MutationObserver(()=>requestAnimationFrame(decorate));
  observer.observe(grid,{childList:true,subtree:true});
  decorate();
 }
 function initCatalogue(){
  const host=$("#flipPage");if(!host)return;
  const groups=[
   {title:"Cover",cover:true},{title:"45MM Aluminium Profile",category:"45mm Profile"},
   {title:"50MM Aluminium & Curve Profiles",category:"50mm Profile"},{title:"20MM Profile & Pooja Door",category:"20mm Profile"},
   {title:"Aluminium Sliding Wardrobe",category:"Sliding Wardrobe"},{title:"Partition & Sliding Systems",category:"Partition"},
   {title:"Gola & Edge Handle Collection",categories:["Gola Profile","G & Edge Handles"]},
   {title:"Mirrors · Accessories · Contact",categories:["LED Mirror","SS PVD","Hinges","Connectors","Sliding Track","Skirting"]}
  ];
  let pageIndex=0;const range=$("#flipRange"),counter=$("#flipCounter"),pageTitle=$("#flipPageTitle"),stage=$(".flip-stage"),viewer=$("#jmbFlipbook");
  function cards(list){
   if(!list.length)return '<p>For product details, finish availability and current pricing, contact Jay Ambe Profile.</p>';
   return '<div class="flip-product-grid">'+list.slice(0,6).map(p=>'<div class="flip-product"><img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" data-fallback-label="'+esc(p.code+" "+p.name)+'"><b>'+esc(p.code)+'</b><strong>'+esc(p.name)+'</strong><span>Size: '+esc(p.size)+'<br>Finishes: '+esc(p.colors)+'</span></div>').join("")+'</div>';
  }
  function markup(g){
   const brand='<div class="flip-brand-row"><img src="./jmb-logo.png" alt="JMB Jay Ambe Profile"><span>THE_GERMINATION · The premium range</span><img src="./germination-logo.png" alt="Germination"></div>';
   if(g.cover)return '<div class="flip-page-inner">'+brand+'<div class="eyebrow">Architectural hardware solutions</div><h2 style="font-size:clamp(36px,5vw,57px);margin-top:20px">JAY AMBE<br>PROFILE</h2><h3 style="font-size:14px;color:#b08c3a;margin-top:6px">PREMIUM PRODUCT CATALOGUE · 2026–27</h3><p>Premium aluminium profiles, wardrobe systems, architectural partitions, handles and interior hardware.</p><div class="flip-cover-art"></div><div class="flip-page-footer"><span>WWW.JAYAMBEPROFILE.COM</span><span>@THE_GERMINATION</span><span>01 / 08</span></div></div>';
   const list=g.category?data.filter(p=>p.category===g.category):data.filter(p=>g.categories.includes(p.category));
   return '<div class="flip-page-inner">'+brand+'<div class="eyebrow">JMB product range</div><h2>'+esc(g.title)+'</h2><p>Explore the '+esc(g.title.toLowerCase())+' collection. Contact our team for exact dimensions, finishes and current pricing.</p>'+cards(list)+'<div class="flip-page-footer"><span>JAY AMBE PROFILE · BENGALURU</span><span>+91 8073843930</span><span>'+String(groups.indexOf(g)+1).padStart(2,"0")+' / 08</span></div></div>';
  }
  function show(n){
   pageIndex=Math.max(0,Math.min(groups.length-1,n));host.classList.add("turning");
   setTimeout(()=>{host.innerHTML=markup(groups[pageIndex]);host.classList.remove("turning");if(range)range.value=String(pageIndex+1);if(counter)counter.textContent=String(pageIndex+1).padStart(2,"0")+" / "+String(groups.length).padStart(2,"0");if(pageTitle)pageTitle.textContent=groups[pageIndex].title;$("#flipPrev").disabled=pageIndex===0;$("#flipPrevBottom").disabled=pageIndex===0;$("#flipNext").disabled=pageIndex===groups.length-1;$("#flipNextBottom").disabled=pageIndex===groups.length-1},150);
  }
  const prev=()=>show(pageIndex-1),next=()=>show(pageIndex+1);
  $("#flipPrev")?.addEventListener("click",prev);$("#flipPrevBottom")?.addEventListener("click",prev);$("#flipNext")?.addEventListener("click",next);$("#flipNextBottom")?.addEventListener("click",next);
  range?.addEventListener("input",()=>show(Number(range.value)-1));
  $("#flipFull")?.addEventListener("click",()=>{if(document.fullscreenElement){document.exitFullscreen?.();return}const fn=viewer?.requestFullscreen||viewer?.webkitRequestFullscreen;if(fn)fn.call(viewer)});
  document.addEventListener("keydown",e=>{if(document.body.dataset.page==="catalogue"){if(e.key==="ArrowRight")next();if(e.key==="ArrowLeft")prev()}});
  let x=0;stage?.addEventListener("touchstart",e=>{x=e.touches[0].clientX},{passive:true});stage?.addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>45){if(d<0)next();else prev()}},{passive:true});
  show(0);
 }
 function initMotion(){
  const nodes=$$(".reveal");
  if(window.gsap){if(window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);nodes.forEach((el,i)=>gsap.fromTo(el,{y:24,opacity:0},{y:0,opacity:1,duration:.75,delay:(i%3)*.04,ease:"power2.out",scrollTrigger:{trigger:el,start:"top 90%",once:true}}))}else{nodes.forEach((el,i)=>gsap.fromTo(el,{y:24,opacity:0},{y:0,opacity:1,duration:.75,delay:i*.04,ease:"power2.out"}))}if($(".hero-home h1"))gsap.fromTo(".hero-home h1",{y:24,opacity:0},{y:0,opacity:1,duration:1,ease:"power3.out"})}
  else{const io=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){x.target.classList.add("is-visible");io.unobserve(x.target)}}),{threshold:.12});nodes.forEach(x=>io.observe(x))}
 }
 const page=document.body.dataset.page;
 if(page==="home")initHome();
 if(page==="products")initProducts();
 if(page==="catalogue")initCatalogue();
 initMotion();
})();
