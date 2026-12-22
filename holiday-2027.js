(() => {
  // Midnight in Bucharest, immediately after January 7.
  const end = Date.parse('2027-01-08T00:00:00+02:00');
  const key = 'aj-holiday-2027-dismissed';
  if (Date.now() >= end) return;
  try { if (sessionStorage.getItem(key)) return; } catch {}

  const host = document.createElement('aside');
  host.setAttribute('aria-label', 'Urare de sărbători');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
:host{display:block;text-align:center;background:radial-gradient(ellipse at 50% 80%,#16483b,#062b23 65%,#041f1b)}
.wrap{container-type:inline-size;max-width:480px;margin:auto}
section{position:relative;max-width:480px;margin:auto;color:#fff7e2;isolation:isolate;overflow:hidden;padding:4.7cqw 0 5cqw}
svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
h1{font:400 8.85cqw/1.1 HolidayCG,Georgia,serif;margin:1.55cqw 0 1.8cqw;letter-spacing:-.24cqw}
p{font-size:max(12px,3.18cqw);line-height:1.56;margin:0;color:#fffbef}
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

<g id="snow" fill="#fffdf3"></g><g id="lights" fill="#ffe1a4"></g></svg>
<button id="close" aria-label="Închide urarea">×</button>
<div class="year">2027</div><h1>Sărbători fericite!</h1><p>Vă mulțumim că ne sunteți alături.<br>Un an nou cu bucurii și împliniri!</p>
</section></div>`;
  const el = id => root.getElementById(id);
  const close = () => {
    host.remove();
    clearTimeout(timer);
    window.removeEventListener('pageshow', checkExpiry);
  };
  let timer;
  function checkExpiry() {
    clearTimeout(timer);
    const remaining = end - Date.now();
    if (remaining <= 0) close();
    else timer = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
  }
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
for(let i=0;i<76;i++){let x=rand()*74,y=rand()*150;if(y>33&&y<117)x*=.68;if(i%2)x=390-x;lights+='<circle cx="'+x+'" cy="'+y+'" r="'+(.3+rand()*.95)+'" opacity="'+(.25+rand()*.65)+'"/>'}
for(let [x,y,r] of [[48,73,4],[12,92,3],[88,20,3],[313,22,4],[374,95,5],[340,119,3],[85,131,3],[294,135,2],[195,134,4]])lights+='<g transform="translate('+x+' '+y+') scale('+r/6+')"><path class="spark" style="animation-delay:-'+rand()*5+'s" d="M0-9Q.6-.6 6 0Q.6.6 0 9Q-.6.6-6 0Q-.6-.6 0-9"/></g>'
el('lights').innerHTML=lights;
  // Keep the snowfall along the edges, clear of the greeting.
  for (let i=0; i<26; i++) {
    const flake = document.createElementNS('http://www.w3.org/2000/svg','circle');
    const edge = 4 + rand()*54;
    const time = 5 + rand()*7;
    flake.setAttribute('class','flake');
    flake.setAttribute('cx', i%2 ? 390-edge : edge);
    flake.setAttribute('r', .55 + (12-time)*.15);
    flake.style.setProperty('--time', time+'s');
    flake.style.setProperty('--delay', -rand()*time+'s');
    flake.style.setProperty('--drift', (rand()-.5)*18+'px');
    el('snow').append(flake);
  }

  document.querySelector('.site-header').after(host);
  window.addEventListener('pageshow', checkExpiry);
  checkExpiry();
})();
