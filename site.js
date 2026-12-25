
(function(){
const $=function(s,r){return (r||document).querySelector(s)};
const $$=function(s,r){return Array.from((r||document).querySelectorAll(s))};
const esc=function(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
const phone="918073843930";
let db=null;
if(window.supabase&&window.supabase.createClient&&window.JMB_SUPABASE_URL&&window.JMB_SUPABASE_ANON_KEY){try{db=window.supabase.createClient(window.JMB_SUPABASE_URL,window.JMB_SUPABASE_ANON_KEY)}catch(e){}}
window.JMB_PUBLIC_DB=db;
function fallback(img){
 if(img.dataset.failed)return;
 img.dataset.failed="1";
 const label=esc(img.dataset.fallbackLabel||img.alt||"JMB product image").replace(/&amp;/g,"and").replace(/&quot;/g,"");
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><rect width="640" height="480" fill="#f7f9f6"/><rect x="20" y="20" width="600" height="440" rx="18" fill="none" stroke="#dce5dc" stroke-width="2" stroke-dasharray="9 8"/><text x="320" y="215" text-anchor="middle" font-family="Arial" font-size="23" fill="#174b35" font-weight="700">IMAGE NEEDS REPLACEMENT</text><text x="320" y="257" text-anchor="middle" font-family="Arial" font-size="18" fill="#66736a">'+label+'</text><text x="320" y="303" text-anchor="middle" font-family="Arial" font-size="14" fill="#8a968c">Upload a fresh photo in JMB Admin</text></svg>';
 img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
document.addEventListener("error",function(e){if(e.target instanceof HTMLImageElement)fallback(e.target)},true);
$("#menuToggle")?.addEventListener("click",function(){$("#siteNav")?.classList.toggle("open")});
if($("#currentYear"))$("#currentYear").textContent=new Date().getFullYear();

const lightbox=$("#imageLightbox");
function openLightbox(src,caption){
 if(!lightbox)return;
 $("#lightboxImage").src=src;$("#lightboxImage").alt=caption||"Jay Ambe Profile image";
 $("#lightboxCaption").textContent=caption||"";
 lightbox.classList.add("open");document.body.style.overflow="hidden";
}
function closeLightbox(){
 if(!lightbox)return;
 lightbox.classList.remove("open");document.body.style.overflow="";
 $("#lightboxImage").src="";
}
$("#lightboxClose")?.addEventListener("click",closeLightbox);
lightbox?.addEventListener("click",function(e){if(e.target===lightbox)closeLightbox()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeLightbox();$("#productModal")?.classList.remove("open");document.body.style.overflow=""}});

async function getRemote(){
 if(!db)return {products:[],gallery:[],overrides:{},galleryOverrides:{}};
 try{
  const res=await Promise.all([db.from("catalog_items").select("*").eq("active",true).order("created_at",{ascending:false}),db.from("product_image_overrides").select("code,image_url"),db.from("gallery_image_overrides").select("source_url,image_url")]);
  const items=res[0].data||[],over=res[1].data||[],galleryOver=res[2].data||[];
  const overrides={},galleryOverrides={};over.forEach(x=>overrides[x.code]=x.image_url);galleryOver.forEach(x=>galleryOverrides[x.source_url]=x.image_url);
  return {products:items.filter(x=>x.item_type==="product").map(x=>({category:x.category,code:x.code||"",name:x.name,size:x.size||"",colors:x.colors||"",image:x.image_url,image2:""})),gallery:items.filter(x=>x.item_type==="gallery").map(x=>({name:x.name,image:x.image_url})),overrides:overrides,galleryOverrides:galleryOverrides};
 }catch(e){console.warn("JMB database is not connected:",e);return {products:[],gallery:[],overrides:{},galleryOverrides:{}}}
}
function initHome(remote){
 const img=$("#homeFeaturedImage");if(!img)return;
 const p=(window.JMB_PRODUCTS||[])[0];
 img.src=(remote.products[0]&&remote.products[0].image)||(p&&remote.overrides[p.code])||(p&&p.image)||img.src;
 img.dataset.fallbackLabel="JMB featured product";
}
function initGallery(remote){
 const grid=$("#galleryGrid"),marquee=$("#galleryMarquee");if(!grid||!marquee)return;
 const items=(window.JMB_GALLERY||[]).map(function(x){return Object.assign({},x,{image:remote.galleryOverrides[x.image]||x.image})}).concat(remote.gallery||[]);
 if(!items.length){$("#galleryEmpty").style.display="block";return}
 grid.innerHTML=items.map(function(x,i){return '<article class="gallery-card" data-index="'+i+'"><img src="'+esc(x.image)+'" alt="'+esc(x.name)+'" loading="lazy" data-fallback-label="'+esc(x.name)+'"><p>'+esc(x.name)+'</p></article>'}).join("");
 const track=items.map(function(x){return '<div class="marquee-item"><img src="'+esc(x.image)+'" alt="'+esc(x.name)+'" loading="lazy" data-fallback-label="'+esc(x.name)+'"><span>'+esc(x.name)+'</span></div>'}).join("");
 marquee.innerHTML=track+track;
 grid.addEventListener("click",function(e){const card=e.target.closest(".gallery-card");if(!card)return;const item=items[Number(card.dataset.index)];openLightbox(item.image,item.name)});
 marquee.addEventListener("click",function(e){const img=e.target.closest("img");if(!img)return;const item=items.find(function(x){return x.name===img.alt&&x.image===img.getAttribute("src")})||items.find(function(x){return x.name===img.alt});if(item)openLightbox(item.image,item.name)});
}
function initProducts(remote){
 const grid=$("#productGrid"),cats=$("#productCategories");if(!grid||!cats)return;
 const staticItems=(window.JMB_PRODUCTS||[]).map(function(x){return Object.assign({},x,{image:remote.overrides[x.code]||x.image})});
 const items=staticItems.concat(remote.products||[]);
 const hashCategory={"#45mm":"45mm Profile","#wardrobe":"Sliding Wardrobe","#gola":"Gola Profile","#mirror":"LED Mirror"};let category=hashCategory[window.location.hash]||"All products",query="";
 const categories=["All products"].concat(window.JMB_CATEGORIES||[]);
 cats.innerHTML=categories.map(function(c){return '<button class="category-btn '+(c===category?"active":"")+'" data-category="'+esc(c)+'">'+esc(c)+'</button>'}).join("");
 const search=$("#productSearch");
 const cartGet=function(){try{return JSON.parse(localStorage.getItem("jmbEnquiryCart")||"[]")}catch(e){return []}};
 const cartSet=function(a){localStorage.setItem("jmbEnquiryCart",JSON.stringify(a))};
 function refreshCart(){
  const list=$("#cartItems"),wa=$("#cartWhatsapp");if(!list)return;
  const c=cartGet();
  list.innerHTML=c.length?c.map(function(p,i){return '<div class="admin-row"><div class="admin-row-info"><b>'+esc(p.code)+' · '+esc(p.name)+'</b><span>'+esc(p.size)+' · '+esc(p.category)+'</span></div><button data-remove-cart="'+i+'">Remove</button></div>'}).join(""):'<p style="color:var(--muted);font-size:12px">Your enquiry list is empty.</p>';
  wa.href="https://wa.me/"+phone+"?text="+encodeURIComponent("Hello Jay Ambe Profile, I would like to enquire about:\n\n"+c.map(function(p,i){return (i+1)+". "+p.code+" "+p.name+" | "+p.size}).join("\n"));
 }
 function openCart(){const p=$("#cartPanel");if(p){p.style.display="block";refreshCart()}}
 let cartButton=$("#openCart");
 if(!cartButton){cartButton=document.createElement("button");cartButton.id="openCart";cartButton.className="btn btn-outline";cartButton.textContent="Enquiry list";$(".nav-actions")?.prepend(cartButton)}
 cartButton.addEventListener("click",openCart);
 $("#cartClose")?.addEventListener("click",function(){$("#cartPanel").style.display="none"});
 $("#cartItems")?.addEventListener("click",function(e){const b=e.target.closest("[data-remove-cart]");if(!b)return;const c=cartGet();c.splice(Number(b.dataset.removeCart),1);cartSet(c);refreshCart()});
 function addCart(p){const c=cartGet();c.push({code:p.code||"",name:p.name,size:p.size,category:p.category});cartSet(c);refreshCart()}
 function showDetails(p){
  const modal=$("#productModal"),content=$("#productModalContent");if(!modal||!content)return;
  const photos=[p.image,p.image2].filter(function(x,i,a){return x&&a.indexOf(x)===i});
  content.innerHTML='<div class="product-detail-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start;padding:20px 6px"><div style="display:grid;gap:10px">'+photos.map(function(src,i){return '<img src="'+esc(src)+'" alt="'+esc(p.name)+' view '+(i+1)+'" data-fallback-label="'+esc(p.code+" "+p.name)+'" style="width:100%;max-height:370px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px">'}).join("")+'</div><div><div class="section-kicker">'+esc(p.category)+'</div><h2 style="color:var(--jmb);font-family:Manrope,sans-serif;font-size:27px;margin:12px 0">'+esc(p.name)+'</h2><p style="color:var(--muted);font-size:12px">Product code: <b>'+esc(p.code||"—")+'</b></p><p style="font-size:12px;color:var(--muted)">Size / length</p><b>'+esc(p.size||"Contact us for size")+'</b><p style="font-size:12px;color:var(--muted);margin:18px 0 5px">Available colours / finishes</p><p style="font-size:13px;line-height:1.7">'+esc(p.colors||"Please enquire for available finishes.")+'</p><div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:22px"><button class="btn" id="detailAdd">Add to enquiry list</button><a class="btn btn-outline" href="https://wa.me/'+phone+'?text='+encodeURIComponent("Hello Jay Ambe Profile, I would like to enquire about "+(p.code||"")+" "+p.name+".") + '" target="_blank" rel="noopener">Ask on WhatsApp ↗</a></div></div></div>';
  modal.classList.add("open");document.body.style.overflow="hidden";
  $("#detailAdd")?.addEventListener("click",function(){addCart(p);openCart();modal.classList.remove("open");document.body.style.overflow=""});
 }
 const render=function(){
  const shown=items.filter(function(p){return (category==="All products"||p.category===category)&&(!query||(p.name+" "+p.code+" "+p.category+" "+p.colors).toLowerCase().includes(query))});
  grid.innerHTML=shown.map(function(p){const idx=items.indexOf(p);return '<article class="product-card"><div class="product-photo" data-detail="'+idx+'"><img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" loading="lazy" data-fallback-label="'+esc(p.code+" "+p.name)+'">'+(p.code?'<span class="product-code">'+esc(p.code)+'</span>':'')+'</div><div class="product-info"><h3>'+esc(p.name)+'</h3><div class="product-meta">'+esc(p.code)+' · '+esc(p.size)+'</div><div class="product-meta">'+esc(p.category)+'</div><div class="product-actions"><button class="small-btn" data-detail="'+idx+'">View details</button><button class="small-btn light" data-add="'+idx+'">Add to list</button></div></div></article>'}).join("");
  $("#productCount").textContent=shown.length+" products";
  $("#productEmpty").style.display=shown.length?"none":"block";
 };
 cats.addEventListener("click",function(e){const b=e.target.closest("[data-category]");if(!b)return;category=b.dataset.category;$$(".category-btn",cats).forEach(function(x){x.classList.toggle("active",x===b)});render()});
 search?.addEventListener("input",function(){query=search.value.trim().toLowerCase();render()});
 grid.addEventListener("click",function(e){const d=e.target.closest("[data-detail]"),a=e.target.closest("[data-add]");if(d)showDetails(items[Number(d.dataset.detail)]);else if(a){addCart(items[Number(a.dataset.add)]);a.textContent="Added ✓";setTimeout(function(){a.textContent="Add to list"},1200)}});
 $("#productModalClose")?.addEventListener("click",function(){$("#productModal").classList.remove("open");document.body.style.overflow=""});
 $("#productModal")?.addEventListener("click",function(e){if(e.target.id==="productModal"){$("#productModal").classList.remove("open");document.body.style.overflow=""}});
 refreshCart();render();
}
getRemote().then(function(remote){const page=document.body.dataset.page;if(page==="home")initHome(remote);if(page==="gallery")initGallery(remote);if(page==="products")initProducts(remote)});
})();
