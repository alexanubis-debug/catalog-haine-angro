const $=s=>document.querySelector(s);let catalog;let selectedCategory="";const PAGE_SIZE=12;const PREVIEW_SIZE=4;const NEW_CATEGORY='__new';const CATEGORIES=['Compleuri','Bluze și tricouri','Pulovere și cardigane','Pantaloni și jeans','Rochii','Fuste','Veste și jachete'];let visibleCount=PAGE_SIZE;
// New arrivals expire 14 days after their first catalog addition.
const NEW_WINDOW_MS=14*24*60*60*1000;
function isNewProduct(product,now=Date.now()){
 const added=Date.parse(product.addedAt);
 return product.isNew!==false&&Number.isFinite(added)&&added<=now&&now-added<NEW_WINDOW_MS;
}
// Shuffle once per visit, then put recent items first; navigation reuses this order.
function discoveryOrder(products){
 const shuffled=[...products];
 for(let i=shuffled.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
 }
 return [...shuffled.filter(product=>isNewProduct(product)),...shuffled.filter(product=>!isNewProduct(product))];
}
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
// Afișarea listei: poze mari, normale sau mici. Alegerea se ține minte pe dispozitiv.
const VIEW_KEY='aj-list-view';
let listView='normal';try{const saved=localStorage.getItem(VIEW_KEY);if(['large','small'].includes(saved))listView=saved;}catch{}
document.documentElement.dataset.view=listView;
const previewSize=()=>listView==='small'?6:PREVIEW_SIZE,pageSize=()=>listView==='small'?PAGE_SIZE*2:PAGE_SIZE;
const VIEW_SIZES={large:'(max-width:760px) 100vw, 50vw',normal:'(max-width:700px) calc((100vw - 34px)/2), (max-width:1240px) calc((100vw - 96px)/3), 380px',small:'(max-width:760px) 28vw, 16vw'};
function setCardSources(img,media){
 img.sizes=VIEW_SIZES[listView];
 img.srcset=media.small+' 360w, '+media.card+' 640w'+(listView==='large'&&media.detail?', '+media.detail+' 1080w':'');
}
function setListView(view){
 listView=view;document.documentElement.dataset.view=view;
 try{localStorage.setItem(VIEW_KEY,view);}catch{}
 markListView();render();
}
function markListView(){for(const button of document.querySelectorAll('.view-switch button'))button.setAttribute('aria-pressed',String(button.dataset.view===listView));}
for(const button of document.querySelectorAll('.view-switch button'))button.onclick=()=>{if(button.dataset.view!==listView)setListView(button.dataset.view);};
markListView();
// Pozele din listă se încarcă dinainte, cu aproximativ două ecrane înainte de a fi văzute.
const nearPhotos='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.loading='eager';nearPhotos.unobserve(entry.target);}},{rootMargin:'1400px 0px'}):null;
function photo(p,src=p.image,mode='detail'){
 const img=el('img',null,'photo'),media=p.media?.[src];
 img.alt=p.name+' · '+p.code+((p.aiImages||[]).includes(src)?' · Vizualizare AI':'');img.decoding='async';img.loading=mode==='detail'?'eager':'lazy';
 if(media){
  img.width=media.width;img.height=media.height;
  if(media.frame){img.classList.add('studio-frame');img.style.objectFit='cover';img.style.objectPosition=media.frame==='right'?'right center':'left center';img.style.aspectRatio=media.width+' / '+media.height;img.alt+=' · '+(media.frameLabel||(media.frame==='right'?'Cadru suplimentar':'Vedere generală'));}
  if(mode==='thumb'){img.src=media.small;}
  else if(mode==='card'){img.dataset.source=src;setCardSources(img,media);img.src=media.card;nearPhotos?.observe(img);if(media.cardFit==='contain'){img.style.objectFit='contain';img.style.objectPosition='center';}}
  else{
   // Varianta optimizată, nu originalul de câțiva MB; până vine, se vede poza deja încărcată din listă.
   img.style.background='url("'+encodeURI(mode==='slide'?media.small:media.card)+'") '+(media.frame||'center')+' / '+(media.frame?'cover':'contain')+' no-repeat';
   img.addEventListener('load',()=>{img.style.background='';},{once:true});
   if(mode!=='slide')img.fetchPriority='high';img.src=media.detail||src.split('#')[0];
  }
 }else{img.src=src;}
 img.onerror=()=>{img.onerror=null;if(media&&img.getAttribute('src')!==src){img.removeAttribute('srcset');img.removeAttribute('sizes');img.src=src;return;}const box=el('div',null,'photo missing');box.append(el('strong',p.code),el('small','Fotografie indisponibilă'));img.replaceWith(box);};return img;
}
function sizeText(p){return (p.sizes||[]).map(size=>size==='TU'?'Talie universală (TU)':size).join(' · ');}
function info(p,parent){
 parent.append(el('p',(p.internalCode?'Cod intern: ':'Cod produs: ')+p.code,'code'),el('h2',p.name));
 if(p.limitedStock)parent.append(el('p','Culori disponibile · '+p.colors.join(', '),'available-shades'));
 if(p.referenceImages?.length){
  const references=el('div',null,'reference-photos');
  if(p.aiImages?.includes(p.image))references.append(el('span','Prezentare pe model generată cu AI'));
  const button=el('button',p.referenceImages.length===1?'Vezi fotografia originală':'Vezi fotografiile originale');
  button.type='button';
  button.setAttribute('aria-haspopup','dialog');
  button.onclick=()=>openPhotoViewer(p,p.referenceImages[0],button);
  references.append(button);
  parent.append(references);
 }
 const choices=el('div',null,'variant-options');
 const fields=[];
 for(const [label,items] of [['Mărime',p.sizes||[]],['Culoare',p.colors]]){
  const row=el('div',null,'variant-row'),value=el('span');
  const title=el('div',null,'variant-label');
  title.append(el('span',label),value);row.append(title);
  if(!items.length){
   const ask=el('button','Întreabă pe WhatsApp');
   ask.type='button';ask.onclick=()=>openWhatsApp(p,'Bună! Ce mărimi sunt disponibile pentru modelul '+p.code+'?');
   value.append(ask);
  }else if(items.length===1&&label==='Mărime')value.textContent=sizeText(p);
  else{
   const group=el('div',null,'variant-group');
   group.setAttribute('role','group');group.setAttribute('aria-label',label);
   const field={group,value,label,selected:''};fields.push(field);
   for(const option of items){
    const button=el('button');
    button.type='button';button.title=option;button.setAttribute('aria-label',option);
    button.setAttribute('aria-pressed','false');
    if(label==='Culoare')button.append(colorPreview([option]));
    else button.textContent=option;
    button.onclick=()=>{
     for(const other of group.children)other.setAttribute('aria-pressed',String(other===button));
     value.textContent=option;field.selected=option;
    };
    group.append(button);
   }
   if(items.length===1)group.firstElementChild.click();
   else value.textContent='Alege';
   row.append(group);
  }
  choices.append(row);
 }
 const purchase=el('div',null,'purchase'),qty=el('div',null,'stepper');
 const number=el('input');number.type='number';number.min='1';number.required=true;number.value='1';number.inputMode='numeric';
 number.setAttribute('aria-label','Cantitate');
 const minus=el('button','−'),plus=el('button','+');
 minus.type=plus.type='button';
 minus.setAttribute('aria-label','Scade cantitatea');plus.setAttribute('aria-label','Crește cantitatea');
 minus.onclick=()=>number.stepDown();plus.onclick=()=>number.stepUp();
 qty.append(minus,number,plus);
 const add=selectionControl(p,()=>{
  const missing=fields.find(field=>!field.selected);
  if(missing){
   missing.value.textContent='Alege o opțiune';
   missing.group.firstElementChild.focus({preventScroll:true});missing.group.scrollIntoView({block:'center'});
   return false;
  }
  if(!number.reportValidity()||!Number.isSafeInteger(number.valueAsNumber)){number.focus();return false;}
  const color=fields.find(f=>f.label==='Culoare')?.selected,size=fields.find(f=>f.label==='Mărime')?.selected||p.sizes?.[0];
  requestDetails.set(p.code,[cleanRequestLine(p,{color,size,quantity:number.value})]);
  return true;
 });
 purchase.append(qty,add);
 parent.append(choices,purchase);
 if(p.description)parent.append(el('p',p.description,'product-description'));
}
async function shareLink(title,url,copied){
 if(navigator.share){
  try{await navigator.share({title,url});return;}
  catch(error){if(error.name==='AbortError')return;}
 }
 try{
  await navigator.clipboard.writeText(url);
  copied();
 }catch{window.prompt('Copiază linkul',url);}
}
function shareProduct(p){
 const button=el('button',navigator.share?'Distribuie produsul':'Copiază linkul produsului','product-share');
 button.type='button';
 button.setAttribute('aria-live','polite');
 button.onclick=()=>shareLink(p.name+' · '+p.code,productLink(p),()=>{button.textContent='Link copiat';});
 return button;
}

function similarProducts(p){
 const words=name=>new Set(searchText(name).split(/[^a-z0-9]+/).filter(word=>word.length>2));
 const terms=words(p.name),type=terms.values().next().value;
 const matches=catalog.products.filter(q=>q.category===p.category&&q.code!==p.code&&q.image!==p.image)
  .map(q=>{
   const other=words(q.name);
   let score=0;
   for(const term of terms)if(other.has(term))score+=term===type?3:2;
   if(p.colors?.some(color=>q.colors?.includes(color)))score++;
   return {q,score};
  }).sort((a,b)=>b.score-a.score).slice(0,4);
 const section=el('section',null,'similar-products');
 if(!matches.length)return section;
 section.append(el('h3','Modele similare'));
 for(const {q} of matches){
  const link=el('a'),img=photo(q,q.image,'thumb');
  link.href=productLink(q);
  img.alt='';
  const frame=el('div',null,'similar-frame');
  frame.append(img);
  link.append(frame,el('span',q.name),el('small',q.code));
  link.onclick=event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   detail(q);
   $('#detail').focus({preventScroll:true});
  };
  section.append(link);
 }
 return section;
}

function detail(p,{fromRoute=false,initialPhoto=0}={}){
 hideSuggestions();
 const c=$('#detailContent'),description=el('div',null,'detail-info'),gallery=el('div',null,'gallery'),images=[...new Set([p.image,...(p.images||[])])];let currentIndex=0;
 const thumbnails=el('div',null,'thumbnails'),position=el('span',null,'gallery-position');gallery.setAttribute('role','group');gallery.setAttribute('aria-label','Fotografii pentru '+p.code+'; săgeți stânga și dreapta pentru schimbare');position.setAttribute('aria-live','polite');
 // Pozele stau una lângă alta și se glisează nativ, sub deget; bara arată poziția.
 const track=el('div',null,'gallery-track'),progress=el('div',null,'gallery-progress'),bar=el('span');progress.append(bar);progress.setAttribute('aria-hidden','true');
 const slides=images.map((source,index)=>galleryPhoto(p,source,index===initialPhoto?'detail':'slide'));
 track.tabIndex=0;track.append(...slides);gallery.append(track);gallery.classList.toggle('single',images.length===1);
 function markPhoto(index){
  currentIndex=index;position.textContent=(index+1)+' / '+images.length;
  bar.style.width=100/images.length+'%';bar.style.transform='translateX('+index*100+'%)';
  thumbnails.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  // Vecinele se pregătesc înainte de glisare.
  for(const near of [slides[index],slides[index+1],slides[index-1]])if(near)near.loading='eager';
 }
 function showImage(index,behavior=matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'){
  index=(index+images.length)%images.length;
  track.scrollTo({left:slides[index].offsetLeft-slides[0].offsetLeft,behavior});
 }
 let queued=false;
 track.addEventListener('scroll',()=>{
  if(queued)return;queued=true;
  requestAnimationFrame(()=>{
   queued=false;
   const left=track.scrollLeft,atEnd=left>0&&left+track.clientWidth>=track.scrollWidth-2;
   const distance=slide=>Math.abs(slide.offsetLeft-slides[0].offsetLeft-left);
   const index=atEnd?slides.length-1:slides.reduce((best,slide,i)=>distance(slide)<distance(slides[best])?i:best,0);
   if(index!==currentIndex)markPhoto(index);
  });
 },{passive:true});
 if(images.length>1){
  const arrows=el('div',null,'gallery-arrows');
  for(const [direction,label,glyph] of [[-1,'Fotografia anterioară','←'],[1,'Fotografia următoare','→']]){const button=el('button',glyph);button.type='button';button.setAttribute('aria-label',label);button.onclick=()=>showImage(currentIndex+direction);arrows.append(button);}
  position.className='sr-only';gallery.append(arrows,progress,position);
  gallery.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();showImage(currentIndex+(event.key==='ArrowRight'?1:-1));}});
 }
 const enlarge=el('button',null,'photo-enlarge');enlarge.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M10.5 7.5v6m-3-3h6"/></svg>';enlarge.type='button';enlarge.setAttribute('aria-label','Mărește fotografia');enlarge.title='Mărește fotografia';enlarge.setAttribute('aria-haspopup','dialog');enlarge.setAttribute('aria-controls','photoViewer');enlarge.onclick=()=>openPhotoViewer(p,images[currentIndex]);gallery.append(enlarge);
 if(images.length>1){images.forEach((source,index)=>{const thumb=el('button');thumb.type='button';thumb.setAttribute('aria-label','Fotografia '+(index+1)+' pentru '+p.code);thumb.setAttribute('aria-pressed',String(index===0));thumb.append(photo(p,source,'thumb'));thumb.onclick=()=>showImage(index);thumbnails.append(thumb);});gallery.append(thumbnails);}
 if(p.colorVariantsImage){const variants=galleryPhoto(p,p.colorVariantsImage);variants.classList.add('color-variants');variants.alt='Variante de culoare pentru '+p.name+' · '+p.code;gallery.append(variants);}
 c.replaceChildren(gallery,description);productBadge(p,description);info(p,description);gallery.append(favoriteButton(p));description.append(el('p','Vânzare exclusiv angro.','wholesale'));
 if(catalog.whatsapp){const link=el('a','Cere preț pe WhatsApp','contact');link.href='https://wa.me/'+catalog.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(priceInquiryMessage(p));link.target='_blank';link.rel='noopener';link.setAttribute('aria-haspopup','dialog');link.onclick=event=>{event.preventDefault();openWhatsApp(p);};description.append(link);}
 description.append(shareProduct(p));
 c.append(similarProducts(p));
 description.querySelector('h2').id='productTitle';$('#detail').dataset.code=p.code;if(!$('#detail').open){$('#detail').showModal();$('#detail').focus({preventScroll:true});}$('#detail').scrollTop=0;document.body.style.overflow='hidden';
 markPhoto(initialPhoto);if(initialPhoto)showImage(initialPhoto,'instant');
 document.title=p.name+' · '+p.code+' · AJ Paris Fashion';
 if(!fromRoute&&new URL(location.href).searchParams.get('produs')!==p.code){const url=new URL(location.href);url.searchParams.set('produs',p.code);history.pushState(null,'',url);}
}
// Linkurile ?categorie=rochii vin din paginile categorie/.
function openCategoryFromLink(){
 const url=new URL(location.href),wanted=url.searchParams.get('categorie');
 if(!wanted)return;
 const slug=name=>name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
 const category=wanted==='noutati'?NEW_CATEGORY:CATEGORIES[wanted]||CATEGORIES.find(name=>slug(name)===wanted);
 url.searchParams.delete('categorie');history.replaceState(null,'',url);
 if(category)openCollection(category);
}
function syncProductRoute(){
 if(!catalog)return;
 const code=new URL(location.href).searchParams.get('produs'),product=catalog.products.find(p=>p.code===code);
 $('#productRouteStatus').hidden=!code||Boolean(product);
 if(product||$('#detail').open)for(const id of ['#photoViewer','#whatsappDialog','#selectionDialog','#menuDialog'])if($(id).open)$(id).close();
 if(product)detail(product,{fromRoute:true});
 else if($('#detail').open)$('#detail').close();
}
window.addEventListener('popstate',syncProductRoute);
function animateFeedback(node,frames,duration=360){
 if(node?.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  node.animate(frames,{duration,easing:'cubic-bezier(.22,.7,.32,1)'});
}
function enableSwipe(target,change){
 let start,swiped=false;
 target.addEventListener('dragstart',e=>e.preventDefault());
 target.addEventListener('pointerdown',e=>{
  swiped=false;
  start=e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
 });
 target.addEventListener('pointermove',e=>{
  if(start?.id===e.pointerId&&Math.abs(e.clientX-start.x)>10)
   target.setPointerCapture(e.pointerId);
 });
 target.addEventListener('pointercancel',()=>{start=null;});
 target.addEventListener('pointerup',e=>{
  if(start?.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  start=null;
  if(Math.abs(dx)>32&&Math.abs(dx)>1.35*Math.abs(dy)){
   swiped=true;
   change(dx<0?1:-1);
  }
 });
 target.addEventListener('click',event=>{
  if(swiped&&event.detail){event.stopImmediatePropagation();event.preventDefault();}
  swiped=false;
 },true);
}
const mobileLabels=['Compleuri','Bluze','Pulovere','Pantaloni','Rochii','Fuste','Jachete'];
function buildShowcase(){
 for(const index of [0,2,4,1,3,6,5]){
  const category=CATEGORIES[index],button=el('button',mobileLabels[index]);
  if(!catalog.products.some(p=>p.category===category))continue;
  button.type='button';
  button.dataset.category=category;
  button.onclick=()=>openCollection(category);
  $('#portraits').append(button);
 }
}
function renderCategories(){
 const categories=['',...CATEGORIES];
 const desktopLabels={'Pulovere și cardigane':'Pulovere','Pantaloni și jeans':'Pantaloni'};
 for(const target of ['#categories','#desktopCategories','#mobileCategories']){
  const mobile=target==='#mobileCategories';
  $(target).replaceChildren(...(mobile?['',NEW_CATEGORY,...CATEGORIES]:categories).map(category=>{
   const fullName=category===NEW_CATEGORY?'Noutăți':category||'Toate';
   const shortName=mobile?mobileLabels[CATEGORIES.indexOf(category)]:desktopLabels[category];
   const button=el('button',target==='#categories'?fullName:shortName||fullName,'category-button');
   button.type='button';
   button.dataset.category=category;
   button.setAttribute('aria-label',fullName);
   button.setAttribute('aria-pressed',String(category===selectedCategory));
   button.onclick=()=>openCollection(category);return button;
  }));
 }
}
// La schimbarea limbii se păstrează produsul, selecția sau categoria deschisă.
for(const link of document.querySelectorAll('.language-switch a'))link.onclick=()=>{
 const url=new URL(location.href);
 if(selectedCategory)url.searchParams.set('categorie',selectedCategory===NEW_CATEGORY?'noutati':CATEGORIES.indexOf(selectedCategory));
 link.search=url.search;
};
// Bara de categorii se oprește mereu la un cuvânt întreg, lângă „Toate” care stă fix.
function alignCategoryBar(){
 const nav=$('#mobileCategories'),tabs=[...nav.children].slice(1);
 if(!nav.clientWidth||!tabs.length)return;
 nav.style.setProperty('--tail','0px');
 const start=tabs[0].offsetLeft,max=nav.scrollWidth-nav.clientWidth;
 const stop=tabs.map(tab=>tab.offsetLeft-start).find(left=>left>=max-1);
 nav.style.setProperty('--tail',Math.max(0,(stop??max)-max)+'px');
 nav.style.scrollPaddingLeft=start-nav.offsetLeft+'px';
}
window.addEventListener('resize',alignCategoryBar);
document.fonts?.ready.then(alignCategoryBar);
function openCollection(category){
 onlyFavorites=false;updateFavorites();
 selectedCategory=category;leaveSharedSelection();
 $('#search').value='';
 hideSuggestions();
 if($('#menuDialog').open)$('#menuDialog').close();
 document.querySelectorAll('#categories button,#desktopCategories button,#mobileCategories button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.category===category)));
 render();
 window.scrollTo({top:0,behavior:'instant'});
 $('#collectionTitle').focus({preventScroll:true});
 const nav=$('#mobileCategories'),active=nav.querySelector('[aria-pressed=true]');
 alignCategoryBar();
 if(active&&nav.clientWidth){
  // Keep the preceding tab fully visible beside the pinned All tab.
  const previous=active.previousElementSibling;
  nav.scrollLeft=previous&&previous!==nav.firstElementChild?previous.offsetLeft-nav.children[1].offsetLeft:0;
 }
}
const favoriteCodes = new Set();
function restoreFavorites(){
 try {
  const saved = JSON.parse(localStorage.getItem('aj-favorites') || '[]');
  if(Array.isArray(saved)) for(const code of saved){
   if(catalog.products.some(p=>p.code===code))favoriteCodes.add(code);
  }
 } catch {}
 updateFavorites();
}
let onlyFavorites = false;
// Modelele dintr-un link ?selectie=COD,COD primit de client; null când se vede tot catalogul.
let sharedCodes=null;
function openSharedSelection(){
 const wanted=new URL(location.href).searchParams.get('selectie');
 if(!wanted)return;
 const codes=[...new Set(wanted.split(','))].filter(Boolean),known=codes.filter(code=>catalog.products.some(p=>p.code===code));
 const missing=codes.length-known.length;
 if(!known.length){leaveSharedSelection();$('#productRouteStatus').textContent='Modelele din acest link nu mai sunt în catalog. Vezi mai jos modelele disponibile.';$('#productRouteStatus').hidden=false;return;}
 sharedCodes=known;
 $('#sharedText').textContent='Modele alese pentru tine. Adaugă în coș ce îți place și trimite comanda pe WhatsApp.'+(missing?(missing===1?' Un model din link nu mai este':' '+missing+' modele din link nu mai sunt')+' în catalog.':'');
 render();
}
function leaveSharedSelection(){
 sharedCodes=null;$('#sharedNote').hidden=true;
 const url=new URL(location.href);
 if(url.searchParams.has('selectie')){url.searchParams.delete('selectie');history.replaceState(null,'',url);}
}
function selectionLink(products){const url=new URL(location.href);url.hash='';url.search='?selectie='+products.map(p=>p.code).join(',');return url.href;}
function updateFavorites(){
 for(const id of ['#headerFavorites','#dockFavorites']){
  $(id).setAttribute('aria-pressed',String(onlyFavorites));
  $(id).dataset.count=favoriteCodes.size||'';
 }
 $('#favorites').textContent = 'Favorite ('+favoriteCodes.size+')';
 $('#favorites').setAttribute('aria-pressed',String(onlyFavorites));
}
$('#favorites').onclick=()=>{
 leaveSharedSelection();
 onlyFavorites=!onlyFavorites;
 updateFavorites();
 render();
};
function favoriteButton(p){
 const button=el('button',null,'heart');
 button.type='button';
 button.dataset.code=p.code;
 button.setAttribute('aria-label','Favorite · '+p.code);
 button.setAttribute('aria-pressed',String(favoriteCodes.has(p.code)));
 button.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><path d="M12 21 3.6 12.6C-2 6.7 5.5-1.6 12 5.4 18.5-1.6 26 6.7 20.4 12.6Z"/></svg>';
 button.onclick=()=>{
  if(favoriteCodes.has(p.code))favoriteCodes.delete(p.code);
  else favoriteCodes.add(p.code);
  try{localStorage.setItem('aj-favorites',JSON.stringify([...favoriteCodes]));}catch{}
  updateFavorites();
  animateFeedback(button.querySelector('svg'),[
   {transform:'scale(1)'},{transform:'scale(.83)'},{transform:'scale(1.24)'},{transform:'scale(1)'}
  ]);
  if(onlyFavorites) render();
  for(const heart of document.querySelectorAll('.heart'))if(heart.dataset.code===p.code)heart.setAttribute('aria-pressed',String(favoriteCodes.has(p.code)));
 };
 return button;
}
updateFavorites();
function addPhotoControls(tile,card,p){
 const sources=[...new Set([p.image,...(p.images||[])])];
 if(sources.length<2)return;
 const next=el('button',null,'photo-next');
 next.type='button';
 let index=0;
 function change(step){
  index=(index+step+sources.length)%sources.length;
  if(step){
   const image=photo(p,sources[index],'card');
   image.loading='eager';
   card.querySelector('.photo').replaceWith(image);
   animateFeedback(image,[{transform:'translateX('+step*12+'%)',opacity:.45},{transform:'none',opacity:1}],270);
  }
  next.textContent=(index+1)+' / '+sources.length+'  ›';
  next.setAttribute('aria-label','Fotografia '+(index+1)+' din '+sources.length+' pentru '+p.code+'. Vezi următoarea');
 }
 change(0);
 card.onclick=()=>detail(p,{initialPhoto:index});
 next.onclick=()=>change(1);
 enableSwipe(card,change);
 card.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();
   change(e.key==='ArrowLeft'?-1:1);
  }
 });
 tile.append(next);
}
const swatchPalette={
 'Alb':'#fff','Negru':'#191919','Albastru':'#3065a4','Albastru deschis':'#94bce0','Albastru închis':'#223e68',
 'Bej':'#d7bfa2','Bej deschis':'#ebdac4','Bej ovăz':'#d8cbb1','Bej taupe':'#ab9787',
 'Bleu':'#90bcdc','Bleu deschis':'#c3dff1','Bleumarin':'#18253f','Bordo':'#751c36','Camel':'#bf8858',
 'Cappuccino':'#b28e78','Coffee':'#614135','Coffee închis':'#3e2a24','Crem':'#f6ead3',
 'Fucsia':'#cd2478','Galben':'#f0ca37','Galben pal':'#f6e5a1','Gri':'#99999b','Gri albăstrui':'#78899a',
 'Gri antracit':'#42454a','Gri deschis':'#c9c9c8','Gri taupe':'#918782','Gri închis':'#535355',
 'Indigo':'#404480','Khaki':'#77774e','Khaki închis':'#484e34','Lila':'#c5a1da',
 'Maro':'#795039','Maro mocha':'#886354','Maro taupe':'#897367','Maro tobacco':'#945b31','Maro închis':'#452d23',
 'Mov':'#885995','Mov prună':'#613351','Muștar':'#c39224','Portocaliu':'#ee8234','Roz':'#ecacbd',
 'Roșu':'#ce2e36','Roșu cărămiziu':'#ab4534','Verde':'#28724a','Verde deschis':'#a2c695',
 'Multicolor':'conic-gradient(#db9268,#64887e,#8574a2,#db9268)'
};
// Versiunea în engleză păstrează legătura cu numele românești, folosite în comenzi.
function roColor(color){return catalog.roColors?.[color]||color;}
function localColor(color){return Object.entries(catalog.roColors||{}).find(([,ro])=>ro===color)?.[0]||color;}
function colorPreview(colors){
 const row=el('span',null,'color-preview');
 for(const color of colors){
  const dot=el('span',null,'swatch');
  dot.title=color;
  for(const part of roColor(color).split(' / ')){
   const key=part.replace(/ (floral|melanj)$/,'').replace('Gri-albăstrui','Gri albăstrui');
   const segment=el('span');
   segment.style.background=swatchPalette[key]||'transparent';
   dot.append(segment);
  }
  row.append(dot);
 }
 return row;
}
function productBadge(product,parent){
 if(product.limitedStock){
  const label='Stoc limitat';
  parent.prepend(el('span',label,'new-badge limited-stock'));
  return label;
 }
 const restock=Date.parse(product.restockedAt),now=Date.now();
 const returned=product.inStock!==false&&restock<=now&&now-restock<NEW_WINDOW_MS;
 if(!returned&&!isNewProduct(product,now))return;
 const label=returned?'Revenit în stoc':'Nou';
 parent.prepend(el('span',label,returned?'new-badge restocked':'new-badge'));
 return label;
}
function productCard(p,priority=false){
 const card=el('button',null,'product');card.type='button';card.dataset.code=p.code;card.setAttribute('aria-label','Deschide '+p.name+' '+p.code);
 const body=el('span',null,'card-info');
 const meta=el('span',null,'model-meta');
 meta.append(el('span',p.code,'code'),colorPreview(p.colors));
 body.append(el('span',p.name,'name'),meta);
 const label=productBadge(p,body);

 card.setAttribute('aria-label',[card.getAttribute('aria-label'),label,...p.colors].filter(Boolean).join(', '));
 const image=photo(p,p.image,'card');if(priority){image.loading='eager';image.fetchPriority='high';}
 card.append(image,body);card.onclick=()=>detail(p);const tile=el('div',null,'product-tile');const actions=el('div',null,'tile-actions');
 actions.append(selectionControl(p),favoriteButton(p));
 tile.append(card,actions);addPhotoControls(tile,card,p);return tile;
}
function renderOverview(products){
 let cardIndex=0;
 function section(title,category,items,total){
  const block=el('section',null,'collection-section'),heading=el('h2',title),header=el('div',null,'collection-section-header'),grid=el('div',null,'grid category-preview');
  heading.id='collection-'+(category===NEW_CATEGORY?'new':CATEGORIES.indexOf(category));heading.tabIndex=-1;block.setAttribute('aria-labelledby',heading.id);block.dataset.category=category;
  header.append(heading,el('span',total+' '+(total===1?'model':'modele'),'collection-total'));
  grid.append(...items.slice(0,previewSize()).map(product=>productCard(product,cardIndex++<2)));
  const more=el('button','Vezi toate ('+total+') →','view-collection');more.type='button';more.setAttribute('aria-label',category===NEW_CATEGORY?'Vezi toate noutățile':'Vezi toate: '+title);more.onclick=()=>openCollection(category);
  block.append(header,grid,more);$('#products').append(block);
 }
 const newProducts=products.filter(product=>isNewProduct(product));
 if(newProducts.length)section('Noutăți',NEW_CATEGORY,newProducts,newProducts.length);
 for(const category of CATEGORIES){
  const members=products.filter(product=>product.category===category);
  if(members.length)section(category,category,members.filter(product=>!isNewProduct(product)),members.length);
 }
}
function searchText(value){return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('ro').trim();}
const compactCode = value => searchText(value).replace(/[\s‐‑‒–—−-]/g,'');
function searchProducts(){const query=searchText($('#search').value);return catalog.products.filter(p=>(!sharedCodes||sharedCodes.includes(p.code))&&(!onlyFavorites||favoriteCodes.has(p.code))&&(!selectedCategory||(selectedCategory===NEW_CATEGORY?isNewProduct(p):p.category===selectedCategory))&&(searchText(p.code+' '+p.name+' '+p.colors.join(' ')).includes(query)||(/\d/.test(query)&&compactCode(p.code).includes(compactCode(query))))&&matchesFilters(p));}
function hideSuggestions(){$('#searchSuggestions').hidden=true;}
function updateSuggestions(){
 const panel=$('#searchSuggestions'),query=searchText($('#search').value);panel.replaceChildren();
 if(!catalog||!query||$('#searchPanel').hidden||!$('#searchArea').contains(document.activeElement)){hideSuggestions();return;}
 const products=searchProducts().sort((a,b)=>{const rank=p=>searchText(p.code)===query?0:searchText(p.code).startsWith(query)?1:2;return rank(a)-rank(b);});
 if(products.length===1&&compactCode(products[0].code)===compactCode(query)){hideSuggestions();return;}
 if(!products.length)panel.append(el('p','Niciun produs găsit. Încearcă alt cod sau altă culoare.','suggestion-empty'));
 else{
  const list=el('ul');for(const p of products.slice(0,6)){const item=el('li'),button=el('button',null,'search-suggestion'),text=el('span');button.type='button';button.dataset.code=p.code;text.append(el('strong',p.name),el('small',p.code));button.append(photo(p,p.image,'thumb'),text);button.onclick=()=>detail(p);item.append(button);list.append(item);}panel.append(list);
  const all=el('button','Vezi toate rezultatele ('+products.length+')','search-all');all.type='button';all.onclick=()=>{hideSuggestions();$('#collectionTitle').focus({preventScroll:true});$('#collectionTitle').scrollIntoView({block:'center',behavior:'instant'});};panel.append(all);
 }
 panel.hidden=false;
}
function render(append=false){
 if(!catalog)return;
 const query=$('#search').value.trim().toLocaleLowerCase('ro');
 const products=searchProducts();
 updateSuggestions();
 if($('#sort').value==='code')products.sort((a,b)=>a.code.localeCompare(b.code,'ro',{numeric:true}));
 else if(sharedCodes)products.sort((a,b)=>sharedCodes.indexOf(a.code)-sharedCodes.indexOf(b.code));
 $('#sharedNote').hidden=!sharedCodes;
 syncFilterSummary();
 const overview=!sharedCodes&&!onlyFavorites&&!selectedCategory&&!query&&!filtersActive();
 $('#portraits').hidden=!overview;
 updateReorder();
 $('#mobileCategories').hidden=overview;
 $('#count').hidden=overview;
 $('#products').classList.toggle('grid',!overview);
 $('#products').classList.toggle('collections-overview',overview);
 $('#collectionTitle').textContent=overview?'Alina in Paris':sharedCodes?'Selecția ta':onlyFavorites?'Favorite':selectedCategory===NEW_CATEGORY?'Noutăți':selectedCategory||(query?'Rezultatele căutării':'Rezultatele filtrării');
 $('#pagination').hidden=overview;
 $('#count').replaceChildren(el('strong',String(products.length)),document.createTextNode(products.length===1?' model':' modele'));
 $('#empty').hidden=products.length!==0;
 $('#empty').textContent=onlyFavorites&&!favoriteCodes.size?'Apasă pe inimă pentru a păstra modelele preferate pe acest dispozitiv.':'Niciun produs găsit. Verifică filtrele sau caută alt cod.';
 if(!append){visibleCount=pageSize();$('#products').replaceChildren();}
 if(overview){
  renderOverview(products);
  const first=$('.collection-section')?.dataset.category;
  for(const tab of $('#portraits').children)tab.setAttribute('aria-pressed',String(tab.dataset.category===first));
 $('#loadMore').hidden=true;$('#pageStatus').textContent='';return;}
 const start=append?$('#products').children.length:0,batch=products.slice(start,visibleCount);
 $('#products').append(...batch.map((p,index)=>productCard(p,start===0&&index<2)));
 const shown=Math.min(visibleCount,products.length),remaining=products.length-shown;
 $('#loadMore').hidden=remaining===0;$('#loadMore').textContent='Vezi încă '+Math.min(pageSize(),remaining)+' produse →';$('#pageStatus').textContent=products.length?'Afișate '+shown+' din '+products.length+' produse':'';
 if(append&&remaining===0&&batch.length)$('#products').children[start].querySelector('.product')?.focus({preventScroll:true});
}
fetch('catalog.json?v=97').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{catalog={...data,products:discoveryOrder(data.products)};initFilters();restoreFavorites();restoreSelection();buildShowcase();renderCategories();render();updateSelection();openCategoryFromLink();syncProductRoute();openSharedSelection()}).catch(()=>{$('#products').textContent='Catalogul nu s-a putut încărca. Reîncarcă pagina.'});
$('#search').addEventListener('input',()=>{if(sharedCodes&&$('#search').value.trim())leaveSharedSelection();render();});$('#sort').addEventListener('change',()=>render());
$('#loadMore').addEventListener('click',()=>{visibleCount+=pageSize();render(true);});
const dialog=$('#detail');
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{if(dialog.open)return;document.body.style.overflow=document.querySelector('dialog[open]')?'hidden':'';document.title=catalog.name+' · Catalog';const url=new URL(location.href);if(url.searchParams.get('produs')===dialog.dataset.code){url.searchParams.delete('produs');history.replaceState(null,'',url);}});

const whatsappDialog=$('#whatsappDialog');
function productLink(product){const url=new URL(location.href);url.search='';url.hash='';return new URL('p/'+encodeURIComponent(product.code)+'/',url).href;}
function priceInquiryMessage(product){return 'Bună! Aș dori prețul pentru modelul '+product.code+' – '+product.name+'. Îmi confirmați și disponibilitatea și condițiile pentru angro?\n'+productLink(product);}
function openWhatsApp(product,customMessage){
 const cart=$('#contactCart');
 cart.hidden=!!product||!selectedCodes.size;
 cart.textContent='Continuă comanda ('+selectedCodes.size+') →';
 let message=customMessage||(Array.isArray(product)?selectionMessage(product):product?priceInquiryMessage(product):'Bună! Mă interesează produsele din catalogul AJ Paris Fashion.');
 if(product&&!Array.isArray(product)&&!message.includes(productLink(product)))message+='\n'+productLink(product);
 whatsappDialog.querySelectorAll('.contact-list a').forEach(link=>{link.href='https://wa.me/'+link.dataset.phone+'?text='+encodeURIComponent(message);});
 whatsappDialog.querySelector('.contact-intro').textContent=Array.isArray(product)?'Trimite selecția de '+product.length+' '+(product.length===1?'model':'modele')+' persoanei cu care vrei să vorbești.':'Alege persoana cu care vrei să vorbești.';
 whatsappDialog.showModal();whatsappDialog.focus({preventScroll:true});document.body.style.overflow='hidden';
}
$('.header-contact').onclick=event=>{event.preventDefault();openWhatsApp();};
$('#contactCart').onclick=()=>{
 whatsappDialog.close();
 $('#reviewSelection').click();
};
$('#whatsappClose').onclick=()=>whatsappDialog.close();
whatsappDialog.addEventListener('close',()=>{document.body.style.overflow=document.querySelector('dialog[open]')?'hidden':'';});
whatsappDialog.addEventListener('click',event=>{if(event.target===whatsappDialog){const r=whatsappDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)whatsappDialog.close();}});

const backToTop=$('#backToTop');
function updateBackToTop(){backToTop.hidden=window.scrollY<400;}
const mobileDock=matchMedia('(max-width:760px)');
let dockAnchor=window.scrollY;
function updateDock(){
 if(!mobileDock.matches||document.querySelector('dialog[open]'))return;
 const y=Math.max(0,window.scrollY);
 const bottom=y+innerHeight>=document.documentElement.scrollHeight-4;
 const delta=y-dockAnchor;
 if(y>80&&!bottom){
  const hidden=document.body.classList.contains('dock-hidden');
  if(hidden&&delta>0||!hidden&&delta<0)dockAnchor=y;
  if(hidden?delta>-10:delta<36)return;
 }
 document.body.classList.toggle('dock-hidden',y>80&&!bottom&&delta>0);
 dockAnchor=y;
}
window.addEventListener('scroll',updateDock,{passive:true});
$('#dock').addEventListener('focusin',()=>document.body.classList.remove('dock-hidden'));
mobileDock.addEventListener('change',()=>document.body.classList.remove('dock-hidden'));
window.addEventListener('scroll',updateBackToTop,{passive:true});updateBackToTop();
backToTop.onclick=()=>{window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};

const menuDialog=$('#menuDialog');
const shopMap=$('footer .shop-map');
$('#categories').before(shopMap.cloneNode(true));
$('#whatsappDialog').append(shopMap.cloneNode(true));
$('#menuToggle').onclick=()=>{menuDialog.showModal();menuDialog.focus({preventScroll:true});document.body.style.overflow='hidden';};
$('#menuClose').onclick=()=>menuDialog.close();
menuDialog.addEventListener('close',()=>{document.body.style.overflow=(whatsappDialog.open||dialog.open)?'hidden':'';});
$('#menuContact').onclick=()=>{menuDialog.close();openWhatsApp();};
function setSearchOpen(open){
 $('#searchPanel').hidden=!open;
 for(const id of ['#dockSearch','#searchToggle'])$(id).setAttribute('aria-expanded',String(open));
}
function visibleSearchButton(){
 return $('#dockSearch').offsetWidth?$('#dockSearch'):$('#searchToggle');
}
$('#dockSearch').onclick=$('#searchToggle').onclick=()=>{
 const opening=$('#searchPanel').hidden;
 setSearchOpen(opening);
 if(opening){render();window.scrollTo(0,0);$('#search').focus();}else{$('#search').value='';hideSuggestions();render();}
};
$('#search').addEventListener('focus',updateSuggestions);
$('#searchArea').addEventListener('focusout',event=>{if(!$('#searchArea').contains(event.relatedTarget))hideSuggestions();});
document.addEventListener('click',event=>{if(!$('#searchArea').contains(event.target))hideSuggestions();});
$('#searchArea').addEventListener('keydown',event=>{
 const buttons=[...$('#searchSuggestions').querySelectorAll('button')],index=buttons.indexOf(document.activeElement);
 if(event.key==='Escape'&&!$('#searchSuggestions').hidden){event.preventDefault();hideSuggestions();$('#search').focus();hideSuggestions();return;}
 if(event.key==='ArrowDown'&&buttons.length&&!$('#searchSuggestions').hidden){event.preventDefault();buttons[(index+1)%buttons.length].focus();}
 if(event.key==='ArrowUp'&&index>=0){event.preventDefault();if(index===0)$('#search').focus();else buttons[index-1].focus();}
 if(event.key==='Enter'&&event.target===$('#search')){event.preventDefault();hideSuggestions();$('#search').blur();}
 if(event.key==='Escape'){setSearchOpen(false);$('#search').value='';hideSuggestions();render();visibleSearchButton().focus();}
});

$('#desktopContact').onclick=()=>openWhatsApp();

// Product selection stays in this browser tab; only an explicit link opens WhatsApp.
const selectedCodes=new Set(),requestDetails=new Map();
function cleanRequestLine(product,line={}){
 const quantity=String(line?.quantity??'');
 return {image:[product.image,...(product.images||[])].includes(line?.image)?line.image:product.image,color:product.colors.includes(line?.color)?line.color:(line?.color===undefined&&product.colors.length===1?product.colors[0]:''),size:product.sizes?.length?(product.sizes.includes(line?.size)?line.size:(line?.size===undefined&&product.sizes.length===1?product.sizes[0]:'')):String(line?.size??'').replace(/[\r\n\t]+/g,' ').slice(0,40),quantity:quantity&&Number.isSafeInteger(Number(quantity))&&Number(quantity)>0?String(Number(quantity)):''};
}
function requestLines(product){
 if(!requestDetails.has(product.code)){
  const single=product.colors.length===1 && !(product.sizes?.length>1);
  requestDetails.set(product.code,[cleanRequestLine(product,{quantity:single?'1':''})]);
 }
 return requestDetails.get(product.code);
}
function persistSelection(){
 window.invalidateOrderPdf?.();
 try{sessionStorage.setItem('ajparis-selection',JSON.stringify([...selectedCodes]));sessionStorage.setItem('ajparis-request-details',JSON.stringify(Object.fromEntries([...selectedCodes].map(code=>[code,(requestDetails.get(code)||[]).map(line=>({...line,color:roColor(line.color)}))]))));}catch{}
}
function restoreSelection(){
 try{const saved=JSON.parse(sessionStorage.getItem('ajparis-selection')||'[]');if(Array.isArray(saved))saved.forEach(code=>{if(catalog.products.some(p=>p.code===code))selectedCodes.add(code);});}catch{}
 let details;try{details=JSON.parse(sessionStorage.getItem('ajparis-request-details')||'{}');}catch{}
 for(const product of selectedProducts()){const lines=details?.[product.code];requestDetails.set(product.code,Array.isArray(lines)&&lines.length?lines.map(line=>cleanRequestLine(product,{...line,color:localColor(line?.color)})):[cleanRequestLine(product)]);}
}
function selectedProducts(){return [...selectedCodes].map(code=>catalog.products.find(p=>p.code===code)).filter(Boolean);}
function syncCartButton(button){
 const code=button.dataset.selectCode,added=selectedCodes.has(code);
 button.classList.remove('confirmed');
 button.classList.toggle('added',added);
 button.textContent=added?'✓ Vezi coșul':'+ Adaugă în coș';
 button.setAttribute('aria-label',button.textContent+' · '+code);
 button.title=button.textContent;
 if(!button.classList.contains('detail-add')){
  button.replaceChildren(added?el('span','✓'):$('#dockBag svg').cloneNode(true));
 }else button.append($('#dockBag svg').cloneNode(true));
}
function selectionControl(product,prepare){
 const button=el('button',null,'selection-toggle');
 button.type='button';
 if(prepare)button.classList.add('detail-add');
 button.dataset.selectCode=product.code;
 syncCartButton(button);
 button.onclick=()=>{
  if(selectedCodes.has(product.code)){$('#reviewSelection').click();return;}
  if(prepare&&!prepare())return;
  selectedCodes.add(product.code);
  updateSelection();
  document.body.classList.remove('dock-hidden');
  button.textContent=button.classList.contains('detail-add')?'✓ Adăugat în coș':'✓';
  button.classList.add('confirmed');
  animateFeedback(button,[{transform:'scale(.96)'},{transform:'scale(1.02)'},{transform:'scale(1)'}]);
  animateFeedback($('#dockBag svg'),[{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}]);
  setTimeout(()=>{if(button.isConnected)syncCartButton(button);},1100);
  $('#selectionStatus').textContent=product.code+' a fost adăugat în coș.';
 };
 return button;
}
function updateSelection(){
 for(const product of selectedProducts())requestLines(product);
 persistSelection();
 document.querySelectorAll('[data-select-code]').forEach(syncCartButton);
 for(const id of ['#headerBag','#dockBag'])$(id).dataset.count=selectedCodes.size||'';
 $('#bagHint').hidden=true;
 updateReorder();
 $('#selectionBar').hidden=!selectedCodes.size;$('#selectionCount').textContent=selectedCodes.size;document.body.classList.toggle('has-selection',!!selectedCodes.size);
 if($('#selectionDialog').open){if(selectedCodes.size)renderSelection();else $('#selectionDialog').close();}
}
function renderSelection(){
 $('#selectionList').replaceChildren(...selectedProducts().map(product=>{
  const row=el('li'),text=el('div'),remove=el('button','Elimină');row.dataset.code=product.code;remove.type='button';remove.className='remove-product';remove.setAttribute('aria-label','Elimină '+product.code+' din selecție');
  const preview=el('button',null,'selection-photo');preview.type='button';preview.setAttribute('aria-label','Vezi modelul și culorile: '+product.name+' · '+product.code);preview.title='Vezi modelul și culorile';preview.setAttribute('aria-haspopup','dialog');preview.setAttribute('aria-controls','photoViewer');
  const icon=el('span','⌕','selection-photo-icon');icon.setAttribute('aria-hidden','true');preview.append(photo(product,product.image,'thumb'),icon);preview.onclick=()=>openPhotoViewer(product,product.image,preview);
  text.append(el('strong',product.code),el('span',product.name));row.append(preview,text,remove,requestEditor(product));
  remove.onclick=()=>{const index=[...$('#selectionList').children].indexOf(row);selectedCodes.delete(product.code);requestDetails.delete(product.code);updateSelection();$('#selectionStatus').textContent='Eliminat: '+product.code+'. '+selectedCodes.size+' modele selectate.';if($('#selectionDialog').open){const buttons=$('#selectionList').querySelectorAll('.remove-product');(buttons[Math.min(index,buttons.length-1)]||$('#selectionSend')).focus();}};return row;
 }));
 updateCartTotal();
}
$('#reviewSelection').onclick=()=>{if(!selectedCodes.size)return;renderSelection();$('#selectionDialog').showModal();$('#selectionDialog').scrollTop=0;document.body.style.overflow='hidden';};
$('#selectionClose').onclick=()=>{
 $('#selectionDialog').close();
 if($('#detail').open)$('#detail').close();
};
$('#selectionDialog').addEventListener('close',()=>{document.body.style.overflow=document.querySelector('dialog[open]')?'hidden':'';if(!selectedCodes.size)visibleSearchButton().focus({preventScroll:true});});
const shareLabel=navigator.share?'Trimite modelele ca link':'Copiază linkul cu modelele';
$('#selectionShare').textContent=shareLabel;
$('#selectionShare').onclick=()=>shareLink('Selecție AJ Paris Fashion',selectionLink(selectedProducts()),()=>{
 $('#selectionShare').textContent='✓ Link copiat';
 setTimeout(()=>{$('#selectionShare').textContent=shareLabel;},2500);
});
// Ultima comandă rămâne numai în browserul clientului: coduri, culori în română, mărimi și cantități.
const LAST_ORDER_KEY='aj-last-order';
function orderSnapshot(){return {date:new Date().toISOString(),items:selectedProducts().map(p=>({code:p.code,lines:orderRequestLines(p).map(l=>({color:roColor(l.color),size:l.size||'',quantity:Number(l.quantity)}))}))};}
function saveLastOrder(order){try{localStorage.setItem(LAST_ORDER_KEY,JSON.stringify(order));}catch{}}
function readLastOrder(){
 try{
  const order=JSON.parse(localStorage.getItem(LAST_ORDER_KEY)||'null');
  if(!Number.isFinite(Date.parse(order?.date))||!Array.isArray(order.items))return null;
  const items=order.items.filter(i=>typeof i?.code==='string'&&Array.isArray(i.lines));
  return items.some(i=>catalog.products.some(p=>p.code===i.code))?{date:order.date,items}:null;
 }catch{return null;}
}
function updateReorder(){
 const order=!selectedCodes.size&&!$('#portraits').hidden?readLastOrder():null;
 $('#reorderNote').hidden=!order;
 if(!order)return;
 const pieces=order.items.reduce((n,i)=>n+i.lines.reduce((m,l)=>m+(Number(l?.quantity)||0),0),0),count=order.items.length;
 $('#reorderText').textContent='Ultima ta comandă: '+new Date(order.date).toLocaleDateString(document.documentElement.lang==='ro'?'ro-RO':'en-GB',{day:'numeric',month:'long',year:'numeric'})+' · '+count+(count===1?' model':' modele')+', '+pieces+(pieces===1?' bucată':' bucăți');
}
function reorder(){
 const order=readLastOrder();
 if(!order)return;
 const gone=[],changed=[];
 for(const item of order.items){
  const product=catalog.products.find(p=>p.code===item.code);
  if(!product){gone.push(item.code);continue;}
  const lines=item.lines.flatMap(l=>{
   const color=product.colors.find(c=>roColor(c)===l?.color),sizeOk=!l?.size||!product.sizes?.length||product.sizes.includes(l.size);
   return color&&sizeOk?[cleanRequestLine(product,{color,size:l.size||undefined,quantity:l.quantity})]:[];
  });
  if(lines.length<item.lines.length)changed.push(product.code);
  selectedCodes.add(product.code);
  requestDetails.set(product.code,lines.length?lines:[cleanRequestLine(product)]);
 }
 updateSelection();
 $('#reviewSelection').click();
 $('#reorderResult').textContent='Am pus în coș ultima comandă. Verifică și schimbă cantitățile, apoi trimite.'+(gone.length?' Nu mai sunt în catalog: '+gone.join(', ')+'.':'')+(changed.length?' Alege din nou culoarea sau mărimea la: '+changed.join(', ')+'.':'');
 $('#reorderResult').hidden=false;
}
$('#reorderButton').onclick=reorder;
$('#reorderForget').onclick=()=>{try{localStorage.removeItem(LAST_ORDER_KEY);}catch{}updateReorder();};
$('#selectionDialog').addEventListener('close',()=>{$('#reorderResult').hidden=true;});
$('#selectionClear').onclick=()=>{if(!confirm('Elimini toate produsele din coș?'))return;selectedCodes.clear();requestDetails.clear();updateSelection();$('#selectionStatus').textContent='Selecția a fost golită.';};
$('#selectionSend').onclick=()=>{const products=selectedProducts();if(products.length&&validateRequest())openWhatsApp(products);};

// Originalul, la rezoluție maximă, se descarcă numai când clientul mărește poza.
function loadOriginalPhoto(){
 const image=photoFrame.firstElementChild,source=viewerImages[viewerIndex]?.split('#')[0];
 if(!source||!viewerProduct.media?.[viewerImages[viewerIndex]]?.detail||image.dataset.original)return;
 image.dataset.original='1';
 const original=new Image();
 original.onload=()=>{if(photoFrame.firstElementChild===image)image.src=source;};
 original.src=source;
}
// The viewer preserves left/right studio frames.
function galleryPhoto(product,source,mode){const img=photo(product,source,mode);img.classList.add('zoomable-photo');
 img.draggable=false;
 img.onclick=()=>openPhotoViewer(product,source,$('.gallery .photo-enlarge'));
 return img;}
const photoViewer=$('#photoViewer'),photoStage=$('#photoStage'),photoFrame=$('#photoFrame');
let viewerProduct,viewerImages=[],viewerIndex=0,viewerScale=1,viewerX=0,viewerY=0,viewerWidth=0,viewerHeight=0;
let viewerSourceWidth=1200,viewerSourceHeight=1600,viewerReady=false;
const viewerPointers=new Map();let viewerSwipe;
function fitPhotoViewer(){
 if(!photoViewer.open||!viewerProduct)return;
 const viewport=window.visualViewport;photoViewer.style.width=(viewport?.width||innerWidth)+'px';photoViewer.style.height=(viewport?.height||innerHeight)+'px';photoViewer.style.left=(viewport?.offsetLeft||0)+'px';photoViewer.style.top=(viewport?.offsetTop||0)+'px';
 const width=viewerSourceWidth,height=viewerSourceHeight;
 const fit=Math.min(photoStage.clientWidth/width,photoStage.clientHeight/height);
 viewerWidth=width*fit;viewerHeight=height*fit;photoFrame.style.width=viewerWidth+'px';photoFrame.style.height=viewerHeight+'px';
 resetPhotoZoom();
}
function applyPhotoZoom(){
 const maxX=Math.max(0,(viewerWidth*viewerScale-photoStage.clientWidth)/2),maxY=Math.max(0,(viewerHeight*viewerScale-photoStage.clientHeight)/2);
 viewerX=Math.max(-maxX,Math.min(maxX,viewerX));viewerY=Math.max(-maxY,Math.min(maxY,viewerY));
 photoFrame.style.transform='translate3d('+viewerX+'px,'+viewerY+'px,0) scale('+viewerScale+')';
 photoStage.classList.toggle('is-zoomed',viewerScale>1);
}
function zoomPhoto(value,clientX,clientY){
 if(!viewerReady)return;
 const next=Math.max(1,Math.min(5,value)),rect=photoStage.getBoundingClientRect(),x=clientX===undefined?0:clientX-rect.left-rect.width/2,y=clientY===undefined?0:clientY-rect.top-rect.height/2,ratio=next/viewerScale;
 viewerX=x-(x-viewerX)*ratio;viewerY=y-(y-viewerY)*ratio;viewerScale=next;applyPhotoZoom();if(next>1)loadOriginalPhoto();
}
function resetPhotoZoom(){viewerScale=1;viewerX=0;viewerY=0;applyPhotoZoom();}
function loadViewerPhoto(){
 const source=viewerImages[viewerIndex],meta=viewerProduct.media?.[source],image=el('img',null,'photo');image.alt=viewerProduct.name+' · '+viewerProduct.code+((viewerProduct.aiImages||[]).includes(source)?' · Vizualizare AI':'');image.decoding='async';image.loading='eager';image.draggable=false;image.fetchPriority='high';
 if(meta?.frame){image.classList.add('studio-frame');image.style.objectFit='cover';image.style.objectPosition=meta.frame==='right'?'right center':'left center';}
 viewerReady=false;viewerSourceWidth=meta?.width||1200;viewerSourceHeight=meta?.height||1600;
 function ready(){if(viewerReady||photoFrame.firstElementChild!==image||!photoViewer.open||!image.naturalWidth)return;viewerSourceWidth=image.naturalWidth/(meta?.frame?2:1);viewerSourceHeight=image.naturalHeight;viewerReady=true;fitPhotoViewer();}
 image.onload=ready;image.onerror=()=>{if(photoFrame.firstElementChild!==image)return;const file=source.split('#')[0];if(image.getAttribute('src')!==file){image.src=file;return;}viewerReady=false;photoFrame.replaceChildren(el('div','Fotografie indisponibilă','photo missing'));};
 photoFrame.replaceChildren(image);
  viewerPointers.clear();fitPhotoViewer();image.src=meta?.detail||source.split('#')[0];if(image.complete)ready();
}
const thumbs=$('#viewerThumbs');
let lastTap=null,tapTimer;
function cancelTap(){
 clearTimeout(tapTimer);
 lastTap=null;
}
function showControls(visible){
 photoViewer.classList.toggle('clean-view',!visible);
}
function choosePhoto(index){
 cancelTap();
 viewerSwipe=null;
 viewerIndex=(index+viewerImages.length)%viewerImages.length;
 loadViewerPhoto();
 for(const [i,button] of Array.from(thumbs.children).entries()){
  button.setAttribute('aria-pressed',String(i===viewerIndex));
  if(i===viewerIndex)thumbs.scrollLeft=button.offsetLeft-(thumbs.clientWidth-button.offsetWidth)/2;
 }
}
let viewerOpener=null;
function openPhotoViewer(product,source,opener=document.activeElement){
 viewerOpener=opener;
 viewerProduct=product;
 viewerImages=product.referenceImages?.includes(source)?product.referenceImages:[...new Set([product.image,...(product.images||[]),product.colorVariantsImage,source].filter(Boolean))];
 photoViewer.setAttribute('aria-label',product.name+' · '+product.code);
 thumbs.replaceChildren();
 thumbs.hidden=viewerImages.length===1;
 if(!thumbs.hidden)viewerImages.forEach((src,i)=>{
  const button=el('button');
  button.type='button';
  button.setAttribute('aria-label','Fotografia '+(i+1)+' din '+viewerImages.length);
  button.append(photo(product,src,'thumb'));
  button.onclick=()=>choosePhoto(i);
  thumbs.append(button);
 });
 showControls(true);
 photoViewer.showModal();
 document.body.style.overflow='hidden';
 choosePhoto(viewerImages.indexOf(source));
}
$('#photoViewerClose').onclick=()=>photoViewer.close();
photoViewer.addEventListener('close',()=>{
 cancelTap();
 viewerPointers.clear();viewerSwipe=null;
 photoFrame.replaceChildren();thumbs.replaceChildren();
 document.body.style.overflow=document.querySelector('dialog[open]')?'hidden':'';
 if(viewerOpener?.isConnected)viewerOpener.focus({preventScroll:true});
 viewerOpener=null;
});
function tapPhoto(x,y){
 const now=performance.now();
 if(lastTap&&now-lastTap.time<320&&Math.hypot(lastTap.x-x,lastTap.y-y)<40){
  cancelTap();
  zoomPhoto(viewerScale>1?1:2.5,x,y);
 }else{
  cancelTap();
  lastTap={x,y,time:now};
  tapTimer=setTimeout(()=>{
   showControls(photoViewer.classList.contains('clean-view'));
   lastTap=null;
  },320);
 }
}
photoStage.addEventListener('wheel',e=>{
 e.preventDefault();
 zoomPhoto(viewerScale*Math.exp(-e.deltaY*.002),e.clientX,e.clientY);
},{passive:false});
photoStage.addEventListener('pointerdown',e=>{
 if(e.button!==0||viewerPointers.size>=2)return;
 const point={x:e.clientX,y:e.clientY};
 if(!viewerPointers.size)viewerSwipe={...point,scale:viewerScale,moved:false};
 else{viewerSwipe=null;cancelTap();}
 viewerPointers.set(e.pointerId,point);
 photoStage.setPointerCapture(e.pointerId);
});
function pinch(){
 const [a,b]=viewerPointers.values();
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)};
}
photoStage.addEventListener('pointermove',e=>{
 const old=viewerPointers.get(e.pointerId);
 if(!old)return;
 const before=viewerPointers.size===2?pinch():null;
 const x=e.clientX,y=e.clientY;
 viewerPointers.set(e.pointerId,{x,y});
 if(before){
  const after=pinch();
  if(before.distance>0){
   // Move the image with the pinch midpoint, then zoom around that point.
   viewerX+=after.x-before.x;viewerY+=after.y-before.y;
   zoomPhoto(viewerScale*after.distance/before.distance,after.x,after.y);
  }
  return;
 }
 if(viewerSwipe&&Math.hypot(x-viewerSwipe.x,y-viewerSwipe.y)>9){
  viewerSwipe.moved=true;
  cancelTap();
 }
 if(viewerScale>1){
  viewerX+=x-old.x;viewerY+=y-old.y;
  applyPhotoZoom();
 }
});
photoStage.addEventListener('pointerup',e=>{
 if(!viewerPointers.delete(e.pointerId))return;
 const start=viewerSwipe;
 viewerSwipe=null;
 if(!start||viewerPointers.size)return;
 const dx=e.clientX-start.x,dy=e.clientY-start.y;
 if(!start.moved&&Math.hypot(dx,dy)<10)tapPhoto(e.clientX,e.clientY);
 else if(start.scale===1&&viewerScale===1){
  if(dy>72&&dy>Math.abs(dx)*1.3)photoViewer.close();
  else if(viewerImages.length>1&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)
   choosePhoto(viewerIndex+(dx<0?1:-1));
 }
});
for(const type of ['pointercancel','lostpointercapture'])photoStage.addEventListener(type,e=>{
 if(viewerPointers.delete(e.pointerId)){viewerSwipe=null;cancelTap();}
});
photoViewer.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Tab'){showControls(true);return;}
 if(e.key==='+'||e.key==='=')zoomPhoto(viewerScale+.5);
 else if(e.key==='-')zoomPhoto(viewerScale-.5);
 else if(e.key==='0'||e.key==='Home')resetPhotoZoom();
 else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  const dx=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0;
  const dy=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;
  if(viewerScale===1&&dx&&viewerImages.length>1)choosePhoto(viewerIndex-dx);
  else{viewerX+=dx*45;viewerY+=dy*45;applyPhotoZoom();}
 }else return;
 e.preventDefault();
});
window.addEventListener('resize',fitPhotoViewer);
window.visualViewport?.addEventListener('resize',fitPhotoViewer);
window.visualViewport?.addEventListener('scroll',()=>{if(photoViewer.open){photoViewer.style.left=window.visualViewport.offsetLeft+'px';photoViewer.style.top=window.visualViewport.offsetTop+'px';}});

function orderRequestLines(product){
 const groups=new Map(),invalid=[];
 requestLines(product).forEach((line,index)=>{
  if(!String(line.quantity??'').trim()||Number(line.quantity)===0)return;
  const color=product.colors.length===1?product.colors[0]:line.color,quantity=Number(line.quantity),copy={...line,color};
  if(!Number.isSafeInteger(quantity)||quantity<1){invalid.push(copy);return;}
  const key=JSON.stringify([color,line.size||'']);
  if(groups.has(key))groups.get(key).quantity=String(Number(groups.get(key).quantity)+quantity);else groups.set(key,{...copy,quantity:String(quantity)});
 });
 return [...groups.values(),...invalid].sort((a,b)=>product.colors.indexOf(a.color)-product.colors.indexOf(b.color));
}
function updateCartTotal(){
 const items=selectedProducts();
 const pieces=items.flatMap(orderRequestLines).reduce((sum,line)=>{
  const qty=Number(line.quantity);
  return Number.isSafeInteger(qty)&&qty>0 ? sum+qty : sum;
 },0);
 $('#cartTotal').textContent=items.length+(items.length===1?' model':' modele')+' · '+pieces+(pieces===1?' bucată':' bucăți');
}
function requestEditor(product){
 const editor=el('div',null,'request-editor compact-color-editor'),options=el('div',null,'color-options'),quantities=el('div',null,'chosen-quantities');
 const colors=product.colors.length?product.colors:[''];
 const sizes=product.sizes?.length?product.sizes:[''];
 const multiple=sizes.length>1;

 const error=el('p',null,'cart-error');
 error.hidden=true;
 error.setAttribute('role','alert');
 options.setAttribute('role','group');
 options.setAttribute('aria-label','Culori pentru '+product.code);
 function save(){
  error.hidden=true;
  persistSelection();
  updateCartTotal();
 }
 function draw(){
  options.replaceChildren();
  quantities.replaceChildren();
  for(const color of colors){
   const lines=requestLines(product);
   const active=colors.length===1||lines.some(l=>l.color===color);
   if(colors.length>1){
    const button=el('button',(active?'✓ ':'')+color,'color-option');
    button.type='button';
    button.prepend(colorPreview([color]));
    button.setAttribute('aria-pressed',String(active));
    button.onclick=()=>{
     const next=requestLines(product).filter(l=>l.color&&l.color!==color);
     if(!active)next.push(cleanRequestLine(product,{color,quantity:multiple?'':'1'}));
     requestDetails.set(product.code,next);
     draw();save();
     options.children[colors.indexOf(color)].focus({preventScroll:true});
    };
    options.append(button);
   }
   if(!active)continue;
   // Keep previously saved quantities without a size visible until edited.
   const hasUnspecified=multiple&&lines.some(line=>line.color===color&&!line.size&&Number(line.quantity)>0);
   const available=hasUnspecified?['',...sizes]:sizes;
   for(const size of available){
    const label=[color||'Cantitate',size||(multiple?'Mărime de confirmat':'')].filter(Boolean).join(' · ');
    const row=el('div',null,'chosen-quantity'),input=el('input');
    const minus=el('button','−'),plus=el('button','+');
    const matches=lines.filter(l=>l.color===color&&l.size===size);
    input.type='number';input.min=multiple?'0':'1';input.step='1';input.inputMode='numeric';
    input.value=matches.reduce((n,l)=>n+Number(l.quantity||0),0)||'';
    input.placeholder=multiple?'0':'Cant.';
    input.dataset.requestField='quantity';
    input.dataset.requestCode=product.code;
    input.dataset.requestColor=color;
    input.setAttribute('aria-label','Cantitate '+label+' pentru '+product.code);
    function sync(){
     minus.disabled=Number(input.value)<=Number(input.min);
    }
    input.oninput=()=>{
     const remaining=requestLines(product).filter(l=>l.color!==color||l.size!==size);
     remaining.push({...cleanRequestLine(product,{color,size,image:matches[0]?.image}),quantity:input.value});
     requestDetails.set(product.code,remaining);
     sync();save();
    };
    for(const [button,delta] of [[minus,-1],[plus,1]]){
     button.type='button';
     button.setAttribute('aria-label',(delta>0?'Adaugă':'Scade')+' o bucată · '+label+' · '+product.code);
     button.onclick=()=>{
      input.value=String(Math.max(Number(input.min),Math.floor(Number(input.value))+delta));
      input.oninput();
     };
    }
    sync();
    row.append(el('span',label),minus,input,plus);
    quantities.append(row);
   }
  }
 }
 if(colors.length>1){
  const picker=el('details',null,'cart-colors'),summary=el('summary','Alege culorile');
  picker.open=!requestLines(product).some(line=>line.color);
  picker.append(summary,options);
  editor.append(picker);
 }
 else if(multiple)editor.append(el('p','Adaugă cantitatea pentru fiecare mărime dorită.','color-order-hint'));
 editor.append(quantities,error);
 draw();
 return editor;
}

function validateRequest(){
 for(const row of $('#selectionList').children){
  const inputs=[...row.querySelectorAll('input')];
  const colors=new Set(inputs.map(input=>input.dataset.requestColor));
  let problem=inputs.find(input=>!input.validity.valid);
  let message='Introdu o cantitate întreagă pozitivă.';
  if(!inputs.length){
   problem=row.querySelector('.color-option');
   if(problem)problem.closest('details').open=true;
   message='Alege o culoare pentru acest model.';
  }else if(!problem){
   for(const color of colors){
    const group=inputs.filter(input=>input.dataset.requestColor===color);
    if(group.some(input=>Number(input.value)>0))continue;
    problem=group[0];
    message='Adaugă cel puțin o bucată pentru '+(color||'acest model')+'.';
    break;
   }
  }
  if(problem){
   const error=row.querySelector('.cart-error');
   error.textContent=message;
   error.hidden=false;
   problem.focus({preventScroll:true});
   problem.scrollIntoView({block:'center'});
   return false;
  }
 }
 return true;
}
function selectionMessage(products){
 const lines=products.map(product=>'- '+product.code+'\n'+productLink(product)+'\n'+orderRequestLines(product).map((line,index)=>'  Varianta '+(index+1)+': culoare '+(roColor(line.color)||'de confirmat')+'; mărime '+(line.size?(line.size==='TU'?'Talie universală (TU)':line.size).replace(/[\r\n\t]+/g,' '):'de confirmat')+'; cantitate dorită '+(line.quantity?String(Number(line.quantity)):'de precizat')).join('\n'));
 return 'Bună! Mă interesează următoarele modele pentru angro:\n'+lines.join('\n')+'\nÎmi comunicați prețurile și îmi confirmați disponibilitatea variantelor și cantităților solicitate, precum și condițiile pentru angro?';
}
function filterValues(){return {size:$('#filterSize').value,color:$('#filterColor').value,newOnly:$('#filterNew').checked};}
function filtersActive(){const f=filterValues();return !!(f.size||f.color||f.newOnly);}
function matchesFilters(product){
 const f=filterValues();
 if(f.size&&!(product.sizes||[]).includes(f.size))return false;
 if(f.color&&!product.colors.includes(f.color))return false;
 if(f.newOnly&&!isNewProduct(product))return false;
 return true;
}
function syncFilterSummary(){
 const f=filterValues(),parts=[];if(f.size)parts.push('Mărime: '+(f.size==='TU'?'Talie universală (TU)':f.size));if(f.color)parts.push('Culoare: '+f.color);
 if(f.newOnly)parts.push('Doar noutăți');$('#filterCount').textContent=parts.length?'('+parts.length+')':'';$('#activeFilters').hidden=!parts.length;$('#filterSummary').textContent=parts.join(' · ');
}
const filters=$('#filterPanel');
$('#filtersToggle').onclick=()=>{filters.open=!filters.open;};
filters.ontoggle=()=>$('#filtersToggle').setAttribute('aria-expanded',String(filters.open));
function initFilters(){
 const sort=values=>[...new Set(values)].sort((a,b)=>a.localeCompare(b,'ro',{numeric:true}));
 for(const [id,values] of [['#filterSize',sort(catalog.products.flatMap(p=>p.sizes||[]))],['#filterColor',sort(catalog.products.flatMap(p=>p.colors))]])for(const value of values){const option=el('option',value==='TU'?'Talie universală (TU)':value);option.value=value;$(id).append(option);}
}
for(const id of ['#filterSize','#filterColor','#filterNew'])$(id).addEventListener('change',()=>render());
$('#clearFilters').onclick=()=>{$('#filterSize').value='';$('#filterColor').value='';$('#filterNew').checked=false;render();$('#filtersToggle').focus({preventScroll:true});};

function syncThemeControls(){
 const dark=document.documentElement.dataset.theme==='dark';
 $('meta[name="theme-color"]').content=dark?'#0b0b0b':'#ffffff';
 document.querySelectorAll('.theme-toggle').forEach(button=>{button.setAttribute('aria-pressed',String(dark));button.title=dark?'Activează tema albă':'Activează tema neagră';});}
for(const button of document.querySelectorAll('.theme-toggle'))button.onclick=()=>{const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('ajparis-theme',theme);}catch{}syncThemeControls();};
syncThemeControls();

function resetView(){
 $('#filterSize').value='';
 $('#filterColor').value='';
 $('#filterNew').checked=false;
 $('#filterPanel').open=false;
 setSearchOpen(false);
 openCollection('');
}

$('#dockHome').onclick=$('#sharedExit').onclick=resetView;
$('#dockMenu').onclick=()=>$('#menuToggle').click();
$('#headerFavorites').onclick=$('#dockFavorites').onclick=()=>{
 const wasOpen=onlyFavorites;
 resetView();
 if(!wasOpen)$('#favorites').click();
};
let hintTimeout;
$('#headerBag').onclick=$('#dockBag').onclick=()=>{
 if(selectedCodes.size){$('#reviewSelection').click();return;}
 clearTimeout(hintTimeout);
 $('#bagHint').hidden=false;
 hintTimeout=setTimeout(()=>$('#bagHint').hidden=true,3200);
};
// Pozele deja văzute se păstrează pe dispozitiv (sw.js), ca la revenire să apară imediat.
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
// Un tab rămas deschis de la o versiune mai veche se reîncarcă singur; coșul se păstrează.
let versionCheckedAt=0;
async function refreshOldPage(){
 if(document.visibilityState!=='visible'||Date.now()-versionCheckedAt<300000)return;
 versionCheckedAt=Date.now();
 try{
  const files=page=>[...page.querySelectorAll('script[src],link[rel=stylesheet]')].map(node=>node.getAttribute('src')||node.getAttribute('href')).filter(file=>/\?v=\d+$/.test(file));
  const response=await fetch(location.pathname+location.search,{cache:'no-cache'});
  if(!response.ok)return;
  const current=new Set(files(document)),latest=files(new DOMParser().parseFromString(await response.text(),'text/html')),key=latest.join();
  if(!latest.length||latest.every(file=>current.has(file)))return;
  // Nu întrerupe un produs deschis, coșul sau scrisul; încearcă din nou la următoarea revenire.
  if(document.querySelector('dialog[open]')||document.activeElement?.matches('input,textarea,select')){versionCheckedAt=0;return;}
  // O singură reîncărcare pentru fiecare versiune.
  if(sessionStorage.getItem('aj-versiune')===key)return;
  sessionStorage.setItem('aj-versiune',key);
  location.reload();
 }catch{}
}
document.addEventListener('visibilitychange',refreshOldPage);
window.addEventListener('pageshow',refreshOldPage);
