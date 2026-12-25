
(function(){
const $=id=>document.getElementById(id);
const status=(id,msg,type)=>{const e=$(id);if(e){e.textContent=msg;e.className="status "+type}};
const configured=window.supabase&&window.supabase.createClient&&window.JMB_SUPABASE_URL&&window.JMB_SUPABASE_ANON_KEY;
let db=null,user=null;
if(configured){try{db=window.supabase.createClient(window.JMB_SUPABASE_URL,window.JMB_SUPABASE_ANON_KEY)}catch(e){}}
const catalogue=window.JMB_PRODUCTS||[];
const unique=[...new Map(catalogue.filter(p=>p.code).map(p=>[p.code,p])).values()];
const mode=$("uploadMode");
function choose(p){$("uploadCode").value=p.code||"";$("uploadName").value=p.name||"";$("uploadSize").value=p.size||"";$("uploadColors").value=p.colors||"";Array.from($("uploadCategory").options).forEach(o=>o.selected=o.value===p.category)}
$("replaceCode").innerHTML=unique.map(p=>'<option value="'+String(p.code).replace(/"/g,"&quot;")+'">'+p.code+" — "+p.name+'</option>').join("");
const galleryItems=window.JMB_GALLERY||[];
$("replaceGallerySource").innerHTML=galleryItems.map((p,i)=>'<option value="'+String(p.image).replace(/"/g,"&quot;")+'" data-title="'+String(p.name).replace(/"/g,"&quot;")+'">'+(i+1)+". "+p.name+'</option>').join("");
if(unique[0])choose(unique[0]);
mode?.addEventListener("change",function(){
 const replace=mode.value==="replace-product",replaceGallery=mode.value==="replace-gallery";
 $("replaceField").hidden=!replace;$("replaceGalleryField").hidden=!replaceGallery;
 ["uploadCode","uploadName","uploadSize","uploadColors"].forEach(id=>$(id).readOnly=replace||replaceGallery);
 if(replace){const p=unique.find(x=>x.code===$("replaceCode").value);if(p)choose(p)}
 if(replaceGallery){const opt=$("replaceGallerySource").selectedOptions[0];$("uploadName").value=opt?.dataset.title||"";$("uploadCode").value="";$("uploadSize").value="";$("uploadColors").value=""}
 if(mode.value==="gallery"){$("uploadCode").value="";$("uploadSize").value="";$("uploadColors").value="";$("uploadName").value="";$("uploadName").placeholder="Gallery image title";$("uploadName").readOnly=false}
 else if(mode.value==="new-product"){$("uploadName").placeholder="Enter product name";$("uploadName").readOnly=false}
});
$("replaceCode")?.addEventListener("change",function(){const p=unique.find(x=>x.code===$("replaceCode").value);if(p)choose(p)});
$("replaceGallerySource")?.addEventListener("change",function(){const opt=this.selectedOptions[0];$("uploadName").value=opt?.dataset.title||""});
$("uploadFile")?.addEventListener("change",function(){
 const f=this.files[0];if(!f)return;const url=URL.createObjectURL(f);
 $("uploadPreview").innerHTML='<div style="display:flex;gap:14px;align-items:center"><img src="'+url+'" alt="Selected image preview" style="max-width:120px;max-height:90px;object-fit:contain;background:#fff;border:1px solid #dfe8df;border-radius:8px;padding:5px"><span>'+f.name+' · '+(f.size/1048576).toFixed(2)+' MB<br>Original image colours preserved.</span></div>';
});
function workspace(logged){$("adminLoginCard").hidden=logged;$("adminWorkspace").hidden=!logged}
async function refreshList(){
 const el=$("adminUploads");if(!db||!el)return;
 const a=await db.from("catalog_items").select("*").order("created_at",{ascending:false}).limit(40);
 const b=await db.from("product_image_overrides").select("*").order("updated_at",{ascending:false}).limit(40);
 const g=await db.from("gallery_image_overrides").select("*").order("updated_at",{ascending:false}).limit(40);
 if(a.error){el.textContent="Unable to list uploaded media: "+a.error.message;return}
 const rows=(a.data||[]).map(x=>Object.assign({},x,{kind:x.item_type})).concat((b.data||[]).map(x=>Object.assign({},x,{kind:"Replacement",name:x.code+" image replacement",id:x.code})),(g.data||[]).map(x=>Object.assign({},x,{kind:"Gallery replacement",name:"Original gallery image replaced",id:x.source_url})));
 el.innerHTML=rows.length?rows.map(x=>'<div class="admin-row"><img src="'+x.image_url+'" alt=""><div class="admin-row-info"><b>'+String(x.name||x.code||"Upload").replace(/[&<>"]/g,"")+'</b><span>'+x.kind+'</span></div><button data-kind="'+x.kind+'" data-id="'+x.id+'" data-path="'+(x.storage_path||"")+'">Remove</button></div>').join(""):"No uploads yet.";
}
async function check(){
 if(!db){status("loginStatus","Complete the Supabase connection first: add your project URL and public anon/publishable key in config.js, then refresh.","error");return}
 const s=await db.auth.getSession();if(s.data.session){user=s.data.session.user;const a=await db.from("catalog_admins").select("user_id").eq("user_id",user.id).maybeSingle();if(a.data){workspace(true);refreshList()}else{await db.auth.signOut();status("loginStatus","This user is not authorised in catalog_admins. Add this user using the SQL setup guide.","error")}}
}
$("adminLoginForm")?.addEventListener("submit",async e=>{
 e.preventDefault();if(!db){status("loginStatus","Finish the Supabase setup first.","error");return}
 status("loginStatus","Signing in…","");
 const r=await db.auth.signInWithPassword({email:$("adminEmail").value,password:$("adminPassword").value});
 if(r.error){status("loginStatus",r.error.message,"error");return}
 user=r.data.user;const a=await db.from("catalog_admins").select("user_id").eq("user_id",user.id).maybeSingle();
 if(a.error||!a.data){await db.auth.signOut();status("loginStatus","Login succeeded, but this account is not in catalog_admins. Follow the SQL instructions.","error");return}
 workspace(true);status("loginStatus","Signed in successfully.","ok");await refreshList();
});
$("adminSignOut")?.addEventListener("click",async()=>{await db?.auth.signOut();user=null;workspace(false)});
$("adminUploads")?.addEventListener("click",async e=>{
 const b=e.target.closest("[data-kind]");if(!b)return;if(!confirm("Remove this uploaded image from the website?"))return;
 const path=b.dataset.path;if(path)await db.storage.from("jmb-media").remove([path]);
 const q=b.dataset.kind==="Replacement"?await db.from("product_image_overrides").delete().eq("code",b.dataset.id):b.dataset.kind==="Gallery replacement"?await db.from("gallery_image_overrides").delete().eq("source_url",b.dataset.id):await db.from("catalog_items").delete().eq("id",b.dataset.id);
 if(q.error)alert(q.error.message);else await refreshList();
});
$("uploadForm")?.addEventListener("submit",async e=>{
 e.preventDefault();if(!db||!user){status("uploadStatus","Please connect storage and sign in first.","error");return}
 const file=$("uploadFile").files[0],action=mode.value;
 if(!file){status("uploadStatus","Choose a product photograph first.","error");return}
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)){status("uploadStatus","Only JPG, PNG and WebP files are supported.","error");return}
 if(file.size>10*1024*1024){status("uploadStatus","Image exceeds the 10 MB limit.","error");return}
 const code=$("uploadCode").value.trim(),name=$("uploadName").value.trim();
 if(action==="replace-product"&&!code){status("uploadStatus","Select a product code first.","error");return}
 if(action==="replace-gallery"&&!$("replaceGallerySource").value){status("uploadStatus","Select an original gallery image to replace.","error");return}
 if(action!=="replace-product"&&action!=="replace-gallery"&&!name){status("uploadStatus","Enter a product or gallery title.","error");return}
 const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
 const slug=(code||name||"gallery").toLowerCase().replace(/[^a-z0-9]+/g,"-");
 const path=user.id+"/"+Date.now()+"-"+slug+"."+ext;
 const button=$("uploadSubmit");button.disabled=true;button.textContent="Uploading…";
 try{
  const up=await db.storage.from("jmb-media").upload(path,file,{contentType:file.type,upsert:false});if(up.error)throw up.error;
  const publicUrl=db.storage.from("jmb-media").getPublicUrl(path).data.publicUrl;
  let write;
  if(action==="replace-product"){
   write=await db.from("product_image_overrides").upsert({code:code,image_url:publicUrl,storage_path:path},{onConflict:"code"});
  }else if(action==="replace-gallery"){
   write=await db.from("gallery_image_overrides").upsert({source_url:$("replaceGallerySource").value,image_url:publicUrl,storage_path:path},{onConflict:"source_url"});
  }else{
   const row={item_type:action==="gallery"?"gallery":"product",category:action==="gallery"?"Gallery":$("uploadCategory").value,name:name,code:action==="gallery"?"":code,size:action==="gallery"?"":$("uploadSize").value.trim(),colors:action==="gallery"?"":$("uploadColors").value.trim(),image_url:publicUrl,storage_path:path,active:true};
   write=await db.from("catalog_items").insert(row);
  }
  if(write.error)throw write.error;
  status("uploadStatus","Upload saved. Refresh the public page to see the new image.","ok");
  $("uploadFile").value="";$("uploadPreview").textContent="Upload complete. Select another image when ready.";
  if(action!=="replace-product"&&action!=="replace-gallery"){$("uploadForm").reset();$("replaceField").hidden=true;$("replaceGalleryField").hidden=true}
  await refreshList();
 }catch(err){status("uploadStatus","Upload failed: "+(err.message||String(err)),"error")}
 finally{button.disabled=false;button.textContent="Upload and publish ↗"}
});
check();
})();
