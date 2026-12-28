// Generează p/<COD>/index.html, sitemap.xml și robots.txt din catalog.json.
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

function page(p){
 const m=p.media[p.image],url=BASE+path(p),title=`${p.name} · ${p.code} · AJ Paris Fashion`;
 const desc=[p.name,'Cod '+p.code,'Culori: '+p.colors.join(', '),sizes(p)&&'Mărimi: '+sizes(p),'Vânzare exclusiv angro, București'].filter(Boolean).join('. ')+'.';
 const wa='https://wa.me/'+catalog.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(`Bună! Aș dori prețul pentru modelul ${p.code} – ${p.name}.\n${url}`);
 const same=products.filter(q=>q.category===p.category),at=same.indexOf(p);
 const related=[1,2,3,4].map(i=>same[(at+i)%same.length]).filter((q,i,a)=>q!==p&&a.indexOf(q)===i);
 const crumbs={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Catalog',item:BASE},{'@type':'ListItem',position:2,name:p.name,item:url}]};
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
<body><header><a href="../../"><img src="../../assets/ajparis-wordmark.svg?v=73" alt="AJ Paris Fashion" width="168" height="60"></a></header>
<main><img class="main" src="../../${esc(m.card)}" alt="${esc(p.name+' · '+p.code)}">
<div><p class="muted">${p.internalCode?'Cod intern':'Cod produs'}: ${esc(p.code)}</p><h1>${esc(p.name)}</h1>
${p.description?`<p>${esc(p.description)}</p>`:''}
<p><strong>Culori:</strong> ${esc(p.colors.join(', '))}</p>
<p><strong>Mărimi:</strong> ${esc(sizes(p)||'întreabă pe WhatsApp')}</p>
${(p.aiImages||[]).includes(p.image)?'<p class="muted">Prezentare pe model generată cu AI</p>':''}
<p>Vânzare exclusiv angro.</p>
<a class="button" href="../../?produs=${encodeURIComponent(p.code)}">Vezi în catalog</a>
<a class="button light" href="${esc(wa)}" rel="noopener">Cere preț pe WhatsApp</a></div></main>
${related.length?`<section><h2>${esc(p.category)}</h2><ul>${related.map(q=>`<li><a href="../../${path(q)}"><img src="../../${esc(q.media[q.image].small)}" alt="" loading="lazy">${esc(q.name)}</a></li>`).join('')}</ul></section>`:''}
<footer>AJ PARIS FASHION SRL · Dragonul Roșu 1, Stand 84–85, București · <a href="tel:+40722212459">0722 212 459</a></footer></body></html>
`;}
rmSync('p',{recursive:true,force:true});
for(const p of products){mkdirSync('p/'+p.code,{recursive:true});writeFileSync(`p/${p.code}/index.html`,page(p));}
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[BASE,...products.map(p=>BASE+path(p))].map(u=>`<url><loc>${u}</loc></url>`).join('\n')+'\n</urlset>\n');
writeFileSync('robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(products.length+' pagini de produs generate');
