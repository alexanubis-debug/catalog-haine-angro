// Generează paginile pentru Google, în română (p/, categorie/) și engleză (en/), plus sitemap.xml și robots.txt.
// Rulează automat pe GitHub la modificarea catalogului; manual: node scripts/build-seo.mjs
import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {buildEnglish,slug} from './build-en.mjs';
const BASE='https://www.ajparisfashion.ro/';
const catalog=JSON.parse(readFileSync('catalog.json','utf8'));
for(const p of catalog.products)if(!/^[A-Za-z0-9-]+$/.test(p.code))throw Error('Cod nepotrivit pentru adresă: '+p.code);
const english=buildEnglish(catalog);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const code=p=>encodeURIComponent(p.code);

// Titluri formulate așa cum caută clienții pe Google.
const TITLES={'Compleuri':'Compleuri damă angro','Bluze și tricouri':'Bluze și tricouri damă angro','Pulovere și cardigane':'Pulovere și cardigane damă angro','Pantaloni și jeans':'Pantaloni și jeans damă angro','Rochii':'Rochii angro','Fuste':'Fuste angro','Veste și jachete':'Veste și jachete damă angro'};
const order=[...new Set([...Object.keys(TITLES),...catalog.products.map(p=>p.category)])].filter(c=>catalog.products.some(p=>p.category===c));
const enCategory=c=>english.dict.categories[c]||c;
const enCategories=order.map(enCategory);
const lower=(text,locale)=>text.toLocaleLowerCase(locale);

const RO={
 lang:'ro',ogLocale:'ro_RO',home:'',catDir:'categorie/',products:catalog.products,categories:order,
 title:c=>TITLES[c]||c+' angro',city:'București',tu:'Talie universală (TU)',
 count:n=>n===1?'1 model':n+(n%100===0||n%100>19?' de':'')+' modele',
 intro:(n,colors)=>`${RO.count(n)} la AJ Paris Fashion, în București, Dragonul Roșu 1. Culori frecvente: ${colors}. Vânzare exclusiv angro, cu comandă și preț pe WhatsApp.`,
 askCategory:c=>`Bună! Mă interesează ${lower(c,'ro')} angro.`,askProduct:p=>`Bună! Aș dori prețul pentru modelul ${p.code} – ${p.name}.`,
 codeWord:'Cod',colorWord:'Culori',sizeWord:'Mărimi',onlyCity:'Vânzare exclusiv angro, București',only:'Vânzare exclusiv angro.',
 catalog:'Catalog',all:'Tot catalogul',categoriesLabel:'Categorii',here:'Ești aici',filter:'Filtrează și comandă din catalog',ask:'Întreabă pe WhatsApp',
 internal:'Cod intern',product:'Cod produs',askSize:'întreabă pe WhatsApp',ai:'Prezentare pe model generată cu AI',open:'Vezi în catalog',price:'Cere preț pe WhatsApp',seeAll:'Vezi toate',language:'Limba',
};
const EN={
 lang:'en',ogLocale:'en_GB',home:'en/',catDir:'en/category/',products:english.catalog.products,categories:enCategories,
 title:c=>"Wholesale "+(c==='Dresses'||c==='Skirts'?'':"women's ")+lower(c,'en').replace('t-shirts','T-shirts'),city:'Bucharest',tu:'One size (TU)',
 count:n=>n+(n===1?' style':' styles'),
 intro:(n,colors)=>`${EN.count(n)} at AJ Paris Fashion, Dragonul Roșu 1, Bucharest, Romania. Popular colours: ${colors}. Wholesale only, with orders and prices on WhatsApp.`,
 askCategory:c=>`Hello! I am interested in your wholesale ${lower(c,'en').replace('t-shirts','T-shirts')}.`,askProduct:p=>`Hello! I would like the price for model ${p.code} – ${p.name}.`,
 codeWord:'Code',colorWord:'Colours',sizeWord:'Sizes',onlyCity:'Wholesale only, Bucharest, Romania',only:'Wholesale only.',
 catalog:'Catalogue',all:'Full catalogue',categoriesLabel:'Categories',here:'You are here',filter:'Filter and order in the catalogue',ask:'Ask on WhatsApp',
 internal:'Internal code',product:'Product code',askSize:'ask on WhatsApp',ai:'Model image generated with AI',open:'View in catalogue',price:'Ask for the price on WhatsApp',seeAll:'View all',language:'Language',
};
// Pagina echivalentă în cealaltă limbă.
const pair={
 home:{ro:'',en:'en/'},
 product:p=>({ro:`p/${code(p)}/`,en:`en/p/${code(p)}/`}),
 category:i=>({ro:`categorie/${slug(order[i])}/`,en:`en/category/${slug(enCategories[i])}/`}),
};

function shell(L,urls,{title,description,ogTitle,ogDescription,image,imageAlt,data,nav,body}){
 const depth=urls[L.lang].split('/').length-1,root='../'.repeat(depth),url=BASE+urls[L.lang];
 const link=(target)=>root+target;
 return `<!doctype html>
<html lang="${L.lang}"><head><meta charset="utf-8"><script>if(location.protocol==='http:'&&/ajparisfashion\\.ro$/.test(location.hostname))location.replace('https:'+location.href.slice(5))</script><link rel="icon" href="/assets/icon-48.png" type="image/png"><link rel="apple-touch-icon" href="/assets/icon-180.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ro" href="${BASE+urls.ro}"><link rel="alternate" hreflang="en" href="${BASE+urls.en}"><link rel="alternate" hreflang="x-default" href="${BASE+urls.ro}">
<meta property="og:type" content="website"><meta property="og:locale" content="${L.ogLocale}"><meta property="og:site_name" content="AJ Paris Fashion">
<meta property="og:title" content="${esc(ogTitle)}"><meta property="og:description" content="${esc(ogDescription)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${esc(BASE+image.replace(/^\//,''))}"><meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json(data)}</script>
<link rel="stylesheet" href="${root}product-page.css?v=2"></head>
<body><header><a href="${link(L.home)||'./'}"><img src="${root}assets/ajparis-wordmark.webp" alt="AJ Paris Fashion" width="168" height="62"></a><nav class="lang" aria-label="${L.language}">${['ro','en'].map(l=>l===L.lang?`<span lang="${l}" aria-current="true">${l.toUpperCase()}</span>`:`<a href="${link(urls[l])}" lang="${l}" hreflang="${l}" aria-label="${l==='ro'?'RO – Română':'EN – English'}">${l.toUpperCase()}</a>`).join('')}</nav></header>
${nav(link)}
${body(link)}
<footer>AJ PARIS FASHION SRL · Dragonul Roșu 1, Stand 84–85, ${L.city} · <a href="tel:+40722212459">0722 212 459</a></footer></body></html>
`;}
const photo=(link,file)=>esc(link(file.replace(/^\//,'')));
const frame=m=>m.frame?` style="object-fit:cover;object-position:${m.frame==='right'?'right':'left'} center"`:'';
const tile=(L,link,q,lazy=true)=>{const m=q.media[q.image];return `<li><a href="${link(pair.product(q)[L.lang])}"><img src="${photo(link,m.small)}" alt="${esc(q.name)}" width="360" height="480"${lazy?' loading="lazy"':''}${frame(m)}>${esc(q.name)}<span class="muted">${esc(q.code)}</span></a></li>`;};
const whatsapp=text=>'https://wa.me/'+catalog.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(text);
const crumbs=items=>({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});

function categoryPage(L,i){
 const c=L.categories[i],urls=pair.category(i),url=BASE+urls[L.lang],title=L.title(c);
 const items=L.products.filter(p=>p.category===c).sort((a,b)=>Date.parse(b.addedAt)-Date.parse(a.addedAt));
 const tally=new Map();for(const p of items)for(const color of p.colors)if(!color.includes('/'))tally.set(color,(tally.get(color)||0)+1);
 const intro=L.intro(items.length,[...tally].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([color])=>lower(color,L.lang)).join(', '));
 const list={'@context':'https://schema.org','@type':'ItemList',name:title,numberOfItems:items.length,itemListElement:items.map((p,n)=>({'@type':'ListItem',position:n+1,url:BASE+pair.product(p)[L.lang]}))};
 return shell(L,urls,{title:`${title} ${L.city} · AJ Paris Fashion`,description:title+': '+intro,ogTitle:title,ogDescription:intro,image:items[0].media[items[0].image].card,imageAlt:items[0].name,
  data:[crumbs([[L.catalog,BASE+L.home],[c,url]]),list],
  nav:link=>`<nav class="cats" aria-label="${L.categoriesLabel}"><a href="${link(L.home)}">${L.all}</a>${L.categories.map((o,n)=>`<a href="${link(pair.category(n)[L.lang])}"${o===c?' aria-current="page"':''}>${esc(o)}</a>`).join('')}</nav>`,
  body:link=>`<main class="category"><h1>${esc(title)}</h1><p>${esc(intro)}</p>
<div class="actions"><a class="button" href="${link(L.home)}?categorie=${slug(c)}">${L.filter}</a><a class="button light" href="${esc(whatsapp(L.askCategory(c)+'\n'+url))}" rel="noopener">${L.ask}</a></div>
<ul>${items.map((p,n)=>tile(L,link,p,n>3)).join('')}</ul></main>`});
}
function productPage(L,p){
 const m=p.media[p.image],urls=pair.product(p),url=BASE+urls[L.lang],i=L.categories.indexOf(p.category),category=pair.category(i)[L.lang];
 const sizes=(p.sizes||[]).map(s=>s==='TU'?L.tu:s).join(', ');
 const description=[p.name,L.codeWord+' '+p.code,L.colorWord+': '+p.colors.join(', '),sizes&&L.sizeWord+': '+sizes,L.onlyCity].filter(Boolean).join('. ')+'.';
 const same=L.products.filter(q=>q.category===p.category),at=same.indexOf(p);
 const related=[1,2,3,4].map(n=>same[(at+n)%same.length]).filter((q,n,a)=>q!==p&&a.indexOf(q)===n);
 return shell(L,urls,{title:`${p.name} · ${p.code} · AJ Paris Fashion`,description,ogTitle:p.name+' · '+p.code,ogDescription:description,image:m.card,imageAlt:p.name,
  data:crumbs([[L.catalog,BASE+L.home],[p.category,BASE+category],[p.name,url]]),
  nav:link=>`<nav class="crumbs" aria-label="${L.here}"><a href="${link(L.home)}">${L.catalog}</a> › <a href="${link(category)}">${esc(p.category)}</a></nav>`,
  body:link=>`<main><img class="main" src="${photo(link,m.card)}" alt="${esc(p.name+' · '+p.code)}">
<div><p class="muted">${p.internalCode?L.internal:L.product}: ${esc(p.code)}</p><h1>${esc(p.name)}</h1>
${p.description?`<p>${esc(p.description)}</p>`:''}
<p><strong>${L.colorWord}:</strong> ${esc(p.colors.join(', '))}</p>
<p><strong>${L.sizeWord}:</strong> ${esc(sizes||L.askSize)}</p>
${(p.aiImages||[]).includes(p.image)?`<p class="muted">${L.ai}</p>`:''}
<p>${L.only}</p>
<a class="button" href="${link(L.home)}?produs=${code(p)}">${L.open}</a>
<a class="button light" href="${esc(whatsapp(L.askProduct(p)+'\n'+url))}" rel="noopener">${L.price}</a></div></main>
${related.length?`<section aria-labelledby="similare"><h2 id="similare">${esc(p.category)}</h2><ul>${related.map(q=>tile(L,link,q)).join('')}</ul><p><a href="${link(category)}">${L.seeAll}: ${esc(L.title(p.category))} →</a></p></section>`:''}`});
}

for(const dir of ['p','categorie','en/p','en/category'])rmSync(dir,{recursive:true,force:true});
const save=(dir,html)=>{mkdirSync(dir,{recursive:true});writeFileSync(dir+'index.html',html);};
const urls=[pair.home];
order.forEach((c,i)=>{urls.push(pair.category(i));for(const L of [RO,EN])save(pair.category(i)[L.lang],categoryPage(L,i));});
catalog.products.forEach((p,i)=>{urls.push(pair.product(p));save(pair.product(p).ro,productPage(RO,RO.products[i]));save(pair.product(p).en,productPage(EN,EN.products[i]));});
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['ro','en'].flatMap(lang=>urls.map(u=>`<url><loc>${BASE+u[lang]}</loc></url>`)).join('\n')+'\n</urlset>\n');
writeFileSync('robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`${catalog.products.length} pagini de produs și ${order.length} de categorie, în română și engleză`);
if(english.missing.length)console.log(`::warning::Texte netraduse în engleză (adaugă-le în i18n/en.json): ${english.missing.join(' | ')}`);
