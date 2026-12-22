(() => {
  // Midnight in Bucharest, immediately after January 8.
  const end = Date.parse('2027-01-09T00:00:00+02:00');
  const key = 'aj-holiday-2027-dismissed';
  if (Date.now() >= end) return;
  // Dismissing the greeting does not remove the seasonal logo.
  document.documentElement.classList.add('aj-winter');
  // The posted shop hours cover January 4 inclusive, in Bucharest.
  const hoursEnd = Date.parse('2027-01-05T00:00:00+02:00');
  const hours = document.createElement('details');
  hours.className = 'holiday-hours';
  hours.innerHTML = `
    <summary>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>
      </svg>
      Program de sărbători
    </summary>
    <div>
      <p>Magazin AJ Paris · Dragonul Roșu</p>
      <dl>
        <dt>24 decembrie</dt><dd>07:00–12:00</dd>
        <dt>25–27 decembrie</dt><dd class="closed">Închis</dd>
        <dt>28–30 decembrie</dt><dd>07:00–14:00</dd>
        <dt>31 dec. – 3 ian.</dt><dd class="closed">Închis</dd>
        <dt>4 ianuarie</dt><dd>07:00–14:00</dd>
      </dl>
    </div>`;
  const menuHours = hours.cloneNode(true);
  if (Date.now() < hoursEnd) {
    document.querySelector('.site-header').after(hours);
    document.addEventListener('DOMContentLoaded', () => {
      if (hours.isConnected) document.querySelector('#menuDialog #categories').before(menuHours);
    }, {once:true});
  }
  let timer;
  function checkExpiry() {
    clearTimeout(timer);
    const now = Date.now();
    if (now >= hoursEnd) {
      hours.remove();
      menuHours.remove();
    }
    const remaining = (now < hoursEnd ? hoursEnd : end) - now;
    if (remaining <= 0) {
      document.documentElement.classList.remove('aj-winter');
      window.removeEventListener('pageshow', checkExpiry);
      close();
    } else timer = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
  }

  const host = document.createElement('aside');
  host.setAttribute('aria-label', 'Urare de sărbători');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
:host{display:block;text-align:center;background:radial-gradient(ellipse at 50% 80%,#16483b,#062b23 65%,#041f1b)}
.wrap{container-type:inline-size;max-width:480px;margin:auto}
section{position:relative;max-width:480px;margin:auto;color:#fff7e2;isolation:isolate;overflow:hidden;padding:4.7cqw 0 5cqw}
svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
h1{font:400 8.85cqw/1.1 HolidayCG,Georgia,serif;margin:1.55cqw 0 1.8cqw;letter-spacing:-.24cqw}
p{font:400 clamp(13px,3.55cqw,16px)/1.44 Manrope,sans-serif;margin:0 auto;width:76%;text-wrap:balance;color:#fffbef}
p+p{margin-top:5px}
.signature{font:400 clamp(17px,5cqw,22px)/1.2 HolidayCG,Georgia,serif;color:#ffda92;margin-top:8px}
@media(max-width:760px){
  section{padding:14px 0 23px}

  svg > .pendant{transform-origin:var(--pin) 0;scale:1 var(--ratio)}
  #branches{transform-origin:0 100%;scale:1 var(--ratio)}
}
.year{font:3.1cqw Georgia;letter-spacing:1cqw;display:flex;align-items:center;justify-content:center;gap:2cqw;color:#f5d399}
.year:before,.year:after{content:'';background:linear-gradient(90deg,transparent,#e5bc7b);width:10cqw;height:1px}.year:after{transform:rotate(180deg)}
#close{position:absolute;right:0;top:0;width:44px;height:44px;font:200 5cqw/1 Arial;color:#ecdcbf;padding:0 0 8px 8px;cursor:pointer;background:none;border:0}
#snow{display:none}
@media (prefers-reduced-motion:no-preference) {
  .spark{animation:light 2.7s ease-in-out infinite alternate}
  @keyframes light{from{opacity:.34;transform:scale(.7)}to{opacity:1;transform:scale(1.12)}}
  .pendant{animation:sway var(--period) ease-in-out infinite alternate;transform-origin:var(--pin) 0}
  @keyframes sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
  #snow{display:inline}
  .flake{animation:fall var(--time) linear infinite;animation-delay:var(--delay)}
  @keyframes fall{
    0%{transform:translate(0,-4px);opacity:0}
    15%{opacity:.82}
    45%{transform:translate(var(--drift),67px)}
    80%{opacity:.62}
    100%{transform:translate(0,154px);opacity:0}
  }
  @supports ((background-clip:text) or (-webkit-background-clip:text)){
    h1{
      background:linear-gradient(110deg,#fff7e2 38%,#f2c573 46%,#fffef7 50%,#f2c573 54%,#fff7e2 62%) 100% 0 / 300% 100%;
      -webkit-background-clip:text;background-clip:text;color:transparent;
      animation:gild 8s ease-in-out infinite;
    }
    @keyframes gild{0%{background-position:100% 0}42%,100%{background-position:0 0}}
  }
}
@media (min-width:761px) {
  .wrap{max-width:none}
  section{max-width:none;min-height:174px;box-sizing:border-box;padding:12px 0;display:grid;align-content:center}
  h1{font-size:44px;letter-spacing:-1px;margin:3px auto 5px;padding:0 12px}
  p{width:min(740px,100% - 310px);font-size:16px;line-height:1.4}
  p+p{margin-top:2px}
  .signature{font-size:23px;margin-top:6px}
  .year{font-size:15px;letter-spacing:5px;gap:12px}
  .year:before,.year:after{width:64px}
  #close{font-size:24px;padding:0;right:6px;top:3px}
}
@media (prefers-reduced-motion:reduce){.flake{display:none}}
@media (forced-colors:active){h1{color:CanvasText}}
</style><div class="wrap"><section id="banner"><svg viewBox="0 0 390 150" preserveAspectRatio="none" aria-hidden="true">
<defs>
<radialGradient id="gold" cx=".28" cy=".22" r=".82"><stop stop-color="#fff5ce"/><stop offset=".26" stop-color="#e6c084"/><stop offset=".6" stop-color="#ac7540"/><stop offset=".88" stop-color="#694124"/><stop offset="1" stop-color="#efc981"/></radialGradient>
<linearGradient id="thread"><stop stop-color="#b7854a"/><stop offset=".5" stop-color="#ffebbc"/><stop offset="1" stop-color="#b28751"/></linearGradient>
<g id="ball"><path d="M0 -21V-100" stroke="#eac38a" stroke-width=".65"/><rect x="-3.6" y="-22" width="7.2" height="6" rx="1" fill="url(#thread)"/><circle r="17" fill="url(#gold)" stroke="#ffdfa1" stroke-width=".55"/><g stroke="#fff1ce" stroke-width=".55" fill="none" opacity=".8"><ellipse rx="6" ry="17"/><ellipse rx="12" ry="17"/><path d="M0 -17V17"/></g></g>
</defs>
<g id="branches"></g>
<g class="pendant" style="--pin:24px;--period:2.4s;animation-delay:-1s"><use href="#ball" transform="translate(24 52) scale(.91)"/></g>
<g class="pendant" style="--pin:51px;--period:1.7s;animation-delay:-2.6s"><use href="#ball" transform="translate(51 20) scale(.47)"/></g>
<g class="pendant" style="--pin:352px;--period:2.8s;animation-delay:-4s"><use href="#ball" transform="translate(352 65) scale(.72)"/></g>

<g id="snow" fill="#fffdf3"></g><g id="lights" fill="#ffe1a4"></g><g id="panorama" fill="#ffe1a4"></g></svg>
<button id="close" aria-label="Închide urarea">×</button>
<div class="year">2027</div><h1>Sărbători fericite!</h1><p>Vă mulțumim pentru încrederea acordată și pentru că faceți parte din povestea noastră.</p>
<p>Vă dorim sărbători pline de magie, sănătate și un&nbsp;2027 cu bucurii, prosperitate și succes!</p>
<div class="signature">Cu drag, echipa AJ PARIS <span aria-hidden="true">♡</span></div>
</section></div>`;
  const el = id => root.getElementById(id);
  const close = () => {
    observer.disconnect();
    host.remove();
  };
  el('close').onclick = () => {
    try { sessionStorage.setItem(key, '1'); } catch {}
    close();
  };
let seed=2027;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
let sprigs='';
for(const [x,y,angle,length] of [[-8,157,-66,78],[-10,153,-40,76],[-8,156,-18,100],[0,152,-4,128],[395,154,-108,66],[397,154,-137,83],[397,156,-159,99],[395,155,-173,119]]){
sprigs+='<g transform="translate('+x+' '+y+') rotate('+angle+')"><path d="M0 0Q40 -4 '+length+' 0" stroke="#a78b59" fill="none"/>';
for(let i=0;i<length-9;i+=1.25)for(let s of [-1,1]){
const h=(1-i/length)*16+3+rand()*5,w=8+rand()*9;
sprigs+='<path d="M'+i+' -1.5 q7 '+s*h*.32+' '+w+' '+s*h+' q-7 '+(-s*h*.43)+' -'+w+' '+(-s*h)+'" fill="'+['#559477','#38785f','#24614c','#a0af76','#d8b874'][Math.floor(rand()*4.25)]+'"/>'}
sprigs+='</g>'}
el('branches').innerHTML=sprigs;
let lights='';
for(let i=0;i<76;i++){let x=rand()*74,y=rand()*150;if(y>33&&y<117)x*=.5;if(i%2)x=390-x;lights+='<circle cx="'+x+'" cy="'+y+'" r="'+(.3+rand()*.95)+'" opacity="'+(.25+rand()*.65)+'"/>'}
for(let [x,y,r] of [[27,73,4],[12,92,3],[88,20,3],[313,22,4],[374,95,5],[340,119,3],[32,129,3],[355,128,2]])lights+='<g transform="translate('+x+' '+y+') scale('+r/6+')"><path class="spark" style="animation-delay:-'+rand()*5+'s" d="M0-9Q.6-.6 6 0Q.6.6 0 9Q-.6.6-6 0Q-.6-.6 0-9"/></g>'
el('lights').innerHTML=lights;
  // Keep the snowfall along the edges, clear of the greeting.
  for (let i=0; i<26; i++) {
    const flake = document.createElementNS('http://www.w3.org/2000/svg','circle');
    const edge = 4 + rand()*34;
    const time = 5 + rand()*7;
    flake.setAttribute('class','flake');
    flake.setAttribute('cx', i%2 ? 390-edge : edge);
    flake.setAttribute('r', .55 + (12-time)*.15);
    flake.style.setProperty('--time', time+'s');
    flake.style.setProperty('--delay', -rand()*time+'s');
    flake.style.setProperty('--drift', (rand()-.5)*18+'px');
    el('snow').append(flake);
  }

  // Desktop uses a full-width SVG with square units so the ornaments stay round.
  const svg = root.querySelector('svg');
  const desktop = el('panorama');
  const rightSprigs = document.createElementNS(svg.namespaceURI,'g');
  rightSprigs.append(...[...el('branches').children].slice(4));
  el('branches').append(rightSprigs);
  const mobileArt = [...svg.children].filter(g => g.matches('.pendant,#lights,#snow'));
  function layout() {
    const wide = matchMedia('(min-width:761px)').matches;
    const width = wide ? svg.clientWidth * 150 / svg.clientHeight : 390;
    if (!Number.isFinite(width)) return;
    svg.setAttribute('viewBox', '0 0 '+width+' 150');
    for (const g of mobileArt) g.style.visibility = wide ? 'hidden' : '';
    rightSprigs.setAttribute('transform','translate('+(width-390)+' 0)');
    desktop.replaceChildren();
    if (!wide) {
      svg.style.setProperty('--ratio', svg.clientWidth * 150 / (390 * svg.clientHeight));
      return;
    }

    seed = 2027;
    const textWidth = root.querySelector('p').getBoundingClientRect().width;
    const clearance = (textWidth/2 + 10) * 150 / svg.clientHeight;
    const side = width/2 - clearance;
    let art = '';
    for (const mirror of [false,true]) {
      const slots = side > 320 ? [[.22,43,.62],[.43,79,1.04],[.79,31,.49]]
                               : [[.32,39,.55],[.73,67,.77]];
      for (const [pos,y,scale] of slots) {
        const x = mirror ? width-side*pos : side*pos;
        const height = mirror ? y+9 : y;
        art += `<g class="pendant" style="--pin:${x}px;--period:${1.6+scale}s;animation-delay:-${rand()*5}s">
          <use href="#ball" transform="translate(${x} ${height}) scale(${scale})"/>
        </g>`;
      }
      const count = Math.ceil(side/72);
      for (let i=0;i<count;i++) {
        const x = (i+.27+rand()*.45)*side/count;
        const y = 22+((i%3)*43)+rand()*23;
        if (mirror && x < 55 && y < 50) continue;
        if (slots.some(([pos,h]) => Math.abs(x-side*pos)<30 && y<h+35)) continue;
        art += `<g transform="translate(${mirror?width-x:x} ${y}) scale(${.38+rand()*.5})">
          <path class="spark" style="animation-delay:-${rand()*5}s" d="M0-9Q.6-.6 6 0Q.6.6 0 9Q-.6.6-6 0Q-.6-.6 0-9"/>
        </g>`;
      }
    }
    for (let i=0;i<width/6;i++) {
      const x=rand()*width, y=rand()*150;
      if (Math.abs(x-width/2)>clearance)
        art += `<circle cx="${x}" cy="${y}" r="${.25+rand()*.9}" opacity="${.25+rand()*.6}"/>`;
    }
    for (let i=0;i<Math.min(140,width/15);i++) {
      const x=rand()*width, time=5+rand()*7;
      art += `<g opacity="${Math.abs(x-width/2) < clearance ? .18 : 1}">
        <circle class="flake" cx="${x}" fill="#fffdf3" r="${.55+(12-time)*.15}"
          style="--time:${time}s;--delay:-${rand()*time}s;--drift:${rand()*20-10}px"/>
      </g>`;
    }
    desktop.innerHTML=art;
  }
  const observer = new ResizeObserver(layout);
  window.addEventListener('pageshow', checkExpiry);
  checkExpiry();
  try { if (sessionStorage.getItem(key)) return; } catch {}
  document.querySelector('.site-header').after(host);
  observer.observe(host);
  layout();
})();
