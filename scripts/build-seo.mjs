// Generează p/<COD>/index.html, categorie/<nume>/index.html, sitemap.xml și robots.txt din catalog.json.
// Rulează automat pe GitHub la modificarea catalogului; manual: node scripts/build-seo.mjs
import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
const BASE='https://www.ajparisfashion.ro/';
const catalog=JSON.parse(readFileSync('catalog.json','utf8'));
const products=catalog.products;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const path=p=>'p/'+encodeURIComponent(p.code)+'/';
const sizes=p=>(p.sizes||[]).map(s=>s==='TU'?'Talie universală (TU)':s).join(', ');
for(const p of products)if(!/^[A-Za-z0-9-]+$/.test(p.code))throw Error('Cod nepotrivit pentru adresă: '+p.code);

// Titluri formulate așa cum caută clienții pe Google.
const TITLES={'Compleuri':'Compleuri damă angro','Bluze și tricouri':'Bluze și tricouri damă angro','Pulovere și cardigane':'Pulovere și cardigane damă angro','Pantaloni și jeans':'Pantaloni și jeans damă angro','Rochii':'Rochii angro','Fuste':'Fuste angro','Veste și jachete':'Veste și jachete damă angro'};
const slug=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const catPath=c=>'categorie/'+slug(c)+'/';
const categories=[...new Set([...Object.keys(TITLES),...products.map(p=>p.category)])].filter(c=>products.some(p=>p.category===c));
const catTitle=c=>TITLES[c]||c+' angro';
const count=n=>n===1?'1 model':n+(n%100===0||n%100>19?' de':'')+' modele';
const frame=m=>m.frame?` style="object-fit:cover;object-position:${m.frame==='right'?'right':'left'} center"`:'';
const tile=(q,lazy=true)=>{const m=q.media[q.image];return `<li><a href="../../${path(q)}"><img src="../../${esc(m.small)}" alt="${esc(q.name)}" width="360" height="480"${lazy?' loading="lazy"':''}${frame(m)}>${esc(q.name)}<span class="muted">${esc(q.code)}</span></a></li>`;};
const FOOTER='<footer>AJ PARIS FASHION SRL · Dragonul Roșu 1, Stand 84–85, București · <a href="tel:+40722212459">0722 212 459</a></footer>';
const LOGO='<header><a href="../../"><img src="../../assets/ajparis-wordmark.webp" alt="AJ Paris Fashion" width="168" height="62"></a></header>';

function categoryPage(c){
 const items=products.filter(p=>p.category===c).sort((a,b)=>Date.parse(b.addedAt)-Date.parse(a.addedAt)),url=BASE+catPath(c),title=catTitle(c);
 const tally=new Map();for(const p of items)for(const color of p.colors)if(!color.includes('/'))tally.set(color,(tally.get(color)||0)+1);
 const colors=[...tally].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([color])=>color.toLocaleLowerCase('ro'));
 const intro=`${count(items.length)} la AJ Paris Fashion, în București, Dragonul Roșu 1. Culori frecvente: ${colors.join(', ')}. Vânzare exclusiv angro, cu comandă și preț pe WhatsApp.`;
 const wa='https://wa.me/'+catalog.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(`Bună! Mă interesează ${c.toLocaleLowerCase('ro')} angro.\n${url}`);
 const ld=[{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Catalog',item:BASE},{'@type':'ListItem',position:2,name:c,item:url}]},{'@context':'https://schema.org','@type':'ItemList',name:title,numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:i+1,url:BASE+path(p)}))}];
 return `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff">
<title>${esc(title)} București · AJ Paris Fashion</title>
<meta name="description" content="${esc(title+': '+intro)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ro_RO"><meta property="og:site_name" content="AJ Paris Fashion">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(intro)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${esc(BASE+items[0].media[items[0].image].card)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json(ld)}</script>
<link rel="stylesheet" href="../../product-page.css"></head>
<body>${LOGO}
<nav class="cats" aria-label="Categorii"><a href="../../">Tot catalogul</a>${categories.map(o=>`<a href="../../${catPath(o)}"${o===c?' aria-current="page"':''}>${esc(o)}</a>`).join('')}</nav>
<section class="category"><h1>${esc(title)}</h1><p>${esc(intro)}</p>
<div class="actions"><a class="button" href="../../?categorie=${slug(c)}">Filtrează și comandă din catalog</a><a class="button light" href="${esc(wa)}" rel="noopener">Întreabă pe WhatsApp</a></div>
<ul>${items.map((p,i)=>tile(p,i>3)).join('')}</ul></section>
${FOOTER}</body></html>
`;}
function page(p){
 const m=p.media[p.image],url=BASE+path(p),title=`${p.name} · ${p.code} · AJ Paris Fashion`;
 const desc=[p.name,'Cod '+p.code,'Culori: '+p.colors.join(', '),sizes(p)&&'Mărimi: '+sizes(p),'Vânzare exclusiv angro, București'].filter(Boolean).join('. ')+'.';
 const wa='https://wa.me/'+catalog.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(`Bună! Aș dori prețul pentru modelul ${p.code} – ${p.name}.\n${url}`);
 const same=products.filter(q=>q.category===p.category),at=same.indexOf(p);
 const related=[1,2,3,4].map(i=>same[(at+i)%same.length]).filter((q,i,a)=>q!==p&&a.indexOf(q)===i);
 const crumbs={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Catalog',item:BASE},{'@type':'ListItem',position:2,name:p.category,item:BASE+catPath(p.category)},{'@type':'ListItem',position:3,name:p.name,item:url}]};
 return `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ro_RO"><meta property="og:site_name" content="AJ Paris Fashion">
<meta property="og:title" content="${esc(p.name+' · '+p.code)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${esc(BASE+m.card)}"><meta property="og:image:alt" content="${esc(p.name)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json(crumbs)}</script>
<link rel="stylesheet" href="../../product-page.css"></head>
<body>${LOGO}
<nav class="crumbs" aria-label="Ești aici"><a href="../../">Catalog</a> › <a href="../../${catPath(p.category)}">${esc(p.category)}</a></nav>
<main><img class="main" src="../../${esc(m.card)}" alt="${esc(p.name+' · '+p.code)}">
<div><p class="muted">${p.internalCode?'Cod intern':'Cod produs'}: ${esc(p.code)}</p><h1>${esc(p.name)}</h1>
${p.description?`<p>${esc(p.description)}</p>`:''}
<p><strong>Culori:</strong> ${esc(p.colors.join(', '))}</p>
<p><strong>Mărimi:</strong> ${esc(sizes(p)||'întreabă pe WhatsApp')}</p>
${(p.aiImages||[]).includes(p.image)?'<p class="muted">Prezentare pe model generată cu AI</p>':''}
<p>Vânzare exclusiv angro.</p>
<a class="button" href="../../?produs=${encodeURIComponent(p.code)}">Vezi în catalog</a>
<a class="button light" href="${esc(wa)}" rel="noopener">Cere preț pe WhatsApp</a></div></main>
${related.length?`<section><h2>${esc(p.category)}</h2><ul>${related.map(q=>tile(q)).join('')}</ul><p><a href="../../${catPath(p.category)}">Vezi toate: ${esc(catTitle(p.category))} →</a></p></section>`:''}
${FOOTER}</body></html>
`;}
for(const dir of ['p','categorie'])rmSync(dir,{recursive:true,force:true});
for(const c of categories){mkdirSync(catPath(c),{recursive:true});writeFileSync(catPath(c)+'index.html',categoryPage(c));}
for(const p of products){mkdirSync('p/'+p.code,{recursive:true});writeFileSync(`p/${p.code}/index.html`,page(p));}
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[BASE,...categories.map(c=>BASE+catPath(c)),...products.map(p=>BASE+path(p))].map(u=>`<url><loc>${u}</loc></url>`).join('\n')+'\n</urlset>\n');
writeFileSync('robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(products.length+' pagini de produs și '+categories.length+' de categorie generate');
