/* 콕콕 세차장 (Phaser 3 게임 엔진)
   손가락으로 문지르면 진흙이 지워지고, 거품이 칠해지고, 물로 헹구고, 바람으로 말리고, 반짝 닦아요.
   host: {speak, tone, noise, sweep, buzz, level, onDone, onStar} */
(function(){
'use strict';
const W=1280,H=720;
const I='#2B2D42';
/* ---------- 그림(SVG) ---------- */
const CARS=[
  {k:'sedan',col:'#F2545B',body:'M70 250 Q60 200 110 186 L250 170 Q300 104 380 96 L520 96 Q590 100 640 170 L700 182 Q752 192 754 240 L756 268 Q756 290 730 292 L90 292 Q66 290 70 250 Z',
   win:'M300 168 Q336 120 388 116 L460 116 L460 168 Z M482 116 L520 116 Q570 120 606 168 L482 168 Z',wheels:[[200,292],[610,292]],light:[742,214],tail:[78,222]},
  {k:'sports',col:'#FFB020',body:'M50 262 Q48 226 96 214 L290 190 Q360 132 460 128 L560 132 Q640 148 700 196 L744 206 Q770 214 770 248 L768 272 Q766 292 740 294 L84 294 Q52 292 50 262 Z',
   win:'M330 186 Q380 146 450 144 L540 146 Q590 156 630 190 Z',wheels:[[190,294],[630,294]],light:[756,228],tail:[58,238]},
  {k:'police',col:'#FFFFFF',body:'M70 250 Q60 200 110 186 L250 170 Q300 104 380 96 L520 96 Q590 100 640 170 L700 182 Q752 192 754 240 L756 268 Q756 290 730 292 L90 292 Q66 290 70 250 Z',
   win:'M300 168 Q336 120 388 116 L460 116 L460 168 Z M482 116 L520 116 Q570 120 606 168 L482 168 Z',wheels:[[200,292],[610,292]],light:[742,214],tail:[78,222],police:1},
  {k:'fire',col:'#E63946',body:'M40 280 L40 150 Q40 128 62 128 L500 128 L520 128 L560 128 Q600 128 620 160 L700 168 Q752 176 760 220 L764 272 Q764 294 740 296 L64 296 Q40 296 40 280 Z',
   win:'M560 142 L604 142 Q628 146 640 170 L560 170 Z',wheels:[[170,296],[420,296],[650,296]],light:[752,232],tail:[46,200],fire:1},
  {k:'bus',col:'#FFD93D',body:'M40 280 L40 110 Q40 84 70 84 L700 84 Q750 84 756 130 L764 272 Q764 296 738 296 L64 296 Q40 296 40 280 Z',
   win:'M80 108 L180 108 L180 176 L80 176 Z M200 108 L300 108 L300 176 L200 176 Z M320 108 L420 108 L420 176 L320 176 Z M440 108 L540 108 L540 176 L440 176 Z M600 108 L700 108 Q730 112 736 176 L600 176 Z',wheels:[[170,296],[620,296]],light:[750,236],tail:[46,220],bus:1}];
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=amt<0?0:255,p=Math.abs(amt);r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
const VB='0 0 820 340';
function carSVG(c){const top=shade(c.col,.45),bot=shade(c.col,-.25),edge=shade(c.col,-.45);
  const extra=c.police?`<path d="M90 200 L740 200 L742 252 L90 252 Z" fill="#2B2D42" opacity=".9"/><path d="M90 200 L740 200" stroke="#fff" stroke-width="6"/><rect x="390" y="72" width="110" height="26" rx="10" fill="#3D7BE0" stroke="${I}" stroke-width="5"/><rect x="390" y="72" width="55" height="26" rx="10" fill="#F2545B" stroke="${I}" stroke-width="5"/><text x="300" y="242" font-family="sans-serif" font-size="34" font-weight="900" fill="#fff">경찰</text>`:
    c.fire?`<rect x="70" y="100" width="420" height="20" rx="6" fill="#C9C9D6" stroke="${I}" stroke-width="5"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${90+i*50} 100 L${90+i*50} 120" stroke="${I}" stroke-width="4"/>`).join('')}<rect x="80" y="180" width="440" height="16" fill="#fff" opacity=".9"/><rect x="560" y="108" width="50" height="24" rx="8" fill="#3D7BE0" stroke="${I}" stroke-width="5"/>`+
      `<rect x="110" y="210" width="120" height="60" rx="10" fill="${shade(c.col,-.2)}" stroke="${I}" stroke-width="4"/><rect x="260" y="210" width="120" height="60" rx="10" fill="${shade(c.col,-.2)}" stroke="${I}" stroke-width="4"/>`:
    c.bus?`<rect x="40" y="200" width="724" height="18" fill="#2B2D42" opacity=".85"/><rect x="560" y="186" width="34" height="96" rx="6" fill="${shade(c.col,-.15)}" stroke="${I}" stroke-width="4"/>`:
    `<path d="M300 176 L300 284 M470 172 L470 284" stroke="${edge}" stroke-width="4" opacity=".7"/><rect x="400" y="190" width="40" height="10" rx="5" fill="${edge}"/><rect x="560" y="186" width="40" height="10" rx="5" fill="${edge}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" width="820" height="340"><defs>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".45" stop-color="${c.col}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8F7FF"/><stop offset=".5" stop-color="#9ED3EE"/><stop offset="1" stop-color="#5DA9D6"/></linearGradient></defs>
    <path d="${c.body}" fill="url(#b)" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>
    ${extra}<path d="${c.win}" fill="url(#g)" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M110 200 Q400 160 720 196" stroke="#fff" stroke-width="10" fill="none" opacity=".45" stroke-linecap="round"/>
    <circle cx="${c.light[0]}" cy="${c.light[1]}" r="14" fill="#FFF3B0" stroke="${I}" stroke-width="5"/><rect x="${c.tail[0]-6}" y="${c.tail[1]-12}" width="16" height="26" rx="6" fill="#F2545B" stroke="${I}" stroke-width="4"/>
    ${c.wheels.map(([x,y])=>`<path d="M${x-78} ${y} A78 78 0 0 1 ${x+78} ${y}" fill="${shade(c.col,-.55)}" stroke="${I}" stroke-width="6"/>`).join('')}</svg>`}
function wheelSVG(){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -70 140 140" width="140" height="140"><circle r="64" fill="#2B2D42"/><circle r="64" fill="none" stroke="#14151F" stroke-width="6"/><circle r="38" fill="#D7DCE6" stroke="#8E96A8" stroke-width="5"/>
  ${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M-7 -8 L-5 -34 L5 -34 L7 -8 Z" fill="#9AA3B5"/>`).join('')}<circle r="12" fill="#8E96A8" stroke="#2B2D42" stroke-width="4"/><path d="M-30 -40 A50 50 0 0 1 20 -48" stroke="#fff" stroke-width="5" fill="none" opacity=".25"/></svg>`}
function rnd(seed){let s=seed;return ()=>{s=(s*9301+49297)%233280;return s/233280}}
function dirtSVG(c,seed){const r=rnd(seed),bl=[];for(let i=0;i<34;i++){const x=60+r()*700,y=90+r()*210,s=18+r()*46;bl.push(`<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${s*(.6+r()*.5)}" fill="${['#8B5A2B','#7A4E2A','#9C6B3C','#6B4423'][i%4]}" transform="rotate(${r()*180} ${x} ${y})"/>`);
    if(i%3===0)bl.push(`<circle cx="${x+s}" cy="${y+s*.4}" r="${s*.25}" fill="#6B4423"/>`)}
  for(let i=0;i<10;i++){const x=80+r()*660,y=120+r()*150;bl.push(`<path d="M${x} ${y} q${10+r()*20} ${20+r()*40} ${-6+r()*12} ${50+r()*40}" stroke="#7A4E2A" stroke-width="${8+r()*8}" stroke-linecap="round" fill="none"/>`)}
  for(let i=0;i<5;i++){const x=120+r()*600,y=150+r()*120;bl.push(`<path d="M${x} ${y} l14 -4 l8 10 l-10 12 Z" fill="#E0A040" stroke="#8B5A2B" stroke-width="3"/>`)}
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" width="820" height="340"><defs><clipPath id="c"><path d="${c.body}"/></clipPath></defs><g clip-path="url(#c)" opacity=".92">${bl.join('')}</g></svg>`}
function dropsSVG(c,seed){const r=rnd(seed),d=[];for(let i=0;i<70;i++){const x=60+r()*720,y=90+r()*210,s=6+r()*10;d.push(`<g transform="translate(${x} ${y})"><path d="M0 ${-s*1.4} Q${s} 0 0 ${s} Q${-s} 0 0 ${-s*1.4} Z" fill="#BFE9FF" stroke="#5DA9D6" stroke-width="2" opacity=".9"/><circle cx="${-s*.3}" cy="${-s*.2}" r="${s*.25}" fill="#fff"/></g>`)}
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" width="820" height="340"><defs><clipPath id="c"><path d="${c.body}"/></clipPath></defs><g clip-path="url(#c)">${d.join('')}</g></svg>`}
const FOAM=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 120 120" width="120" height="120">${[[0,0,30],[-26,-8,20],[24,-12,22],[-10,24,18],[20,20,16],[-30,18,12],[4,-30,14]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" stroke="#B9DDF5" stroke-width="3"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.25}" fill="#E8F6FF"/>`).join('')}</svg>`;
const SOFT=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs><radialGradient id="r"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".6" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#r)"/></svg>`;
const DROP=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -14 20 26" width="20" height="26"><path d="M0 -12 Q9 0 0 10 Q-9 0 0 -12 Z" fill="#8FD3FF" stroke="#3D8FD0" stroke-width="2"/><circle cx="-3" cy="-1" r="2.5" fill="#fff"/></svg>`;
const BUB=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 40 40" width="40" height="40"><circle r="17" fill="#E8F7FF" fill-opacity=".35" stroke="#9FD8FF" stroke-width="2.5"/><path d="M-9 -6 A10 10 0 0 1 -2 -12" stroke="#fff" stroke-width="3" fill="none"/></svg>`;
const STAR=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-26 -26 52 52" width="52" height="52"><path d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z" fill="#FFF7C2" stroke="#FFD93D" stroke-width="3"/><circle r="5" fill="#fff"/></svg>`;
const PUFF=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -30 60 60" width="60" height="60"><circle r="26" fill="#EEF1F6" stroke="#C9D3E3" stroke-width="3"/></svg>`;
const WIND=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 20" width="80" height="20"><path d="M4 10 Q30 2 50 10 T76 10" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
const TOOLS={
  hose:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"><path d="M150 40 Q150 10 120 8" stroke="#2E8B57" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M118 30 L60 96" stroke="${I}" stroke-width="44" stroke-linecap="round"/><path d="M118 30 L60 96" stroke="#FFD93D" stroke-width="32" stroke-linecap="round"/><path d="M108 40 L84 68" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/><path d="M60 96 L24 136" stroke="${I}" stroke-width="26" stroke-linecap="round"/><path d="M60 96 L24 136" stroke="#3D7BE0" stroke-width="15" stroke-linecap="round"/><rect x="104" y="58" width="18" height="40" rx="8" fill="#F2545B" stroke="${I}" stroke-width="5" transform="rotate(-40 113 78)"/></svg>`,
  sponge:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"><rect x="22" y="48" width="116" height="70" rx="22" fill="#FFD93D" stroke="${I}" stroke-width="6"/><rect x="22" y="48" width="116" height="26" rx="13" fill="#5BC27A" stroke="${I}" stroke-width="6"/>${[[50,92],[80,100],[110,90],[64,108],[100,108]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#E0B020"/>`).join('')}${[[40,40],[70,30],[120,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="#9FD8FF" stroke-width="3"/>`).join('')}</svg>`,
  dryer:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"><path d="M130 40 L70 90" stroke="${I}" stroke-width="60" stroke-linecap="round"/><path d="M130 40 L70 90" stroke="#9B6BE0" stroke-width="48" stroke-linecap="round"/><path d="M70 90 L30 124" stroke="${I}" stroke-width="40" stroke-linecap="round"/><path d="M70 90 L30 124" stroke="#C9B6F2" stroke-width="28" stroke-linecap="round"/><circle cx="118" cy="50" r="16" fill="#fff" stroke="${I}" stroke-width="4"/><path d="M110 50 L126 50 M118 42 L118 58" stroke="#9B6BE0" stroke-width="4"/><path d="M128 74 L150 110" stroke="${I}" stroke-width="24" stroke-linecap="round"/><path d="M128 74 L150 110" stroke="#7A4FC4" stroke-width="14" stroke-linecap="round"/></svg>`,
  cloth:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"><path d="M30 60 Q60 30 100 44 Q140 56 132 100 Q120 140 80 128 Q36 116 30 60 Z" fill="#FF8FC1" stroke="${I}" stroke-width="6"/><path d="M50 70 Q80 56 112 70 M48 92 Q80 80 116 96" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/><path d="M118 34 L124 22 L130 34 L142 40 L130 46 L124 58 L118 46 L106 40 Z" fill="#FFD93D" stroke="${I}" stroke-width="3"/></svg>`};
function bgSVG(){const tiles=[];for(let y=0;y<9;y++)for(let x=0;x<17;x++)tiles.push(`<rect x="${x*80+(y%2?40:0)-40}" y="${y*60}" width="76" height="56" rx="8" fill="${(x+y)%3?'#D6F0FB':'#C7E8F7'}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"><defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9AA6BA"/><stop offset="1" stop-color="#6E7A90"/></linearGradient>
    <linearGradient id="pl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3D7BE0"/><stop offset=".5" stop-color="#6FA2F0"/><stop offset="1" stop-color="#2F62B8"/></linearGradient><radialGradient id="lt" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <rect width="1280" height="720" fill="#E4F5FC"/>${tiles.join('')}
    <rect x="0" y="0" width="1280" height="70" fill="#3D7BE0"/><rect x="0" y="62" width="1280" height="12" fill="#FFD93D"/>${[...Array(16)].map((_,i)=>`<circle cx="${40+i*80}" cy="34" r="12" fill="${i%2?'#FFD93D':'#fff'}" opacity=".9"/>`).join('')}
    ${[60,1160].map(x=>`<rect x="${x}" y="110" width="60" height="420" rx="24" fill="url(#pl)" stroke="${I}" stroke-width="6"/>${[0,1,2,3,4,5].map(k=>`<rect x="${x-14}" y="${140+k*66}" width="88" height="40" rx="18" fill="${['#F2545B','#FFD93D','#5BC27A','#FF8FC1','#9B6BE0','#6EC6F0'][k]}" stroke="${I}" stroke-width="5"/>`).join('')}`).join('')}
    <path d="M0 560 L1280 560 L1280 720 L0 720 Z" fill="url(#fl)"/><path d="M0 560 L1280 560" stroke="#5A6378" stroke-width="6"/>${[...Array(9)].map((_,i)=>`<path d="M${i*160} 560 L${i*160-60} 720" stroke="#5A6378" stroke-width="3" opacity=".5"/>`).join('')}
    <rect x="560" y="640" width="160" height="22" rx="10" fill="#4A5466"/>${[0,1,2,3,4,5,6].map(i=>`<rect x="${574+i*20}" y="645" width="10" height="12" rx="3" fill="#2B2D42"/>`).join('')}
    <ellipse cx="300" cy="640" rx="90" ry="16" fill="#9ED8FF" opacity=".6"/><ellipse cx="1000" cy="670" rx="70" ry="12" fill="#9ED8FF" opacity=".6"/>
    <rect width="1280" height="560" fill="url(#lt)"/></svg>`}
function stepIcon(k){const s=TOOLS[k];return s}
const B64=s=>'data:image/svg+xml;base64,'+btoa(s.replace(/[^\x00-\x7F]/g,c=>'&#'+c.codePointAt(0)+';'));

/* ---------- 장면 ---------- */
let game=null,host=null;
const STEPS_ALL=[{k:'mud',tool:'hose',say:'물을 뿌려서 진흙을 씻어요! 손가락으로 쓱쓱',need:.82},{k:'foam',tool:'sponge',say:'거품을 칠해요! 쓱쓱 문질러요',need:.75},{k:'rinse',tool:'hose',say:'물로 거품을 깨끗이 헹궈요',need:.82},{k:'dry',tool:'dryer',say:'바람으로 물방울을 말려요! 슝슝',need:.8},{k:'shine',tool:'cloth',say:'반짝반짝 닦아요!',need:.7}];
class Wash extends Phaser.Scene{
  constructor(){super('wash')}
  preload(){const L=this.load;L.svg('bg',B64(bgSVG()),{width:1280,height:720});L.svg('wheel',B64(wheelSVG()),{width:140,height:140});
    CARS.forEach((c,i)=>{L.svg('car'+i,B64(carSVG(c)),{width:820,height:340});L.svg('dirt'+i,B64(dirtSVG(c,i*7+3)),{width:820,height:340});L.svg('drops'+i,B64(dropsSVG(c,i*11+5)),{width:820,height:340})});
    L.svg('foam',B64(FOAM),{width:120,height:120});L.svg('soft',B64(SOFT),{width:100,height:100});L.svg('drop',B64(DROP),{width:20,height:26});L.svg('bub',B64(BUB),{width:40,height:40});L.svg('star',B64(STAR),{width:52,height:52});
    L.svg('puff',B64(PUFF),{width:60,height:60});L.svg('wind',B64(WIND),{width:80,height:20});Object.keys(TOOLS).forEach(k=>L.svg('t_'+k,B64(TOOLS[k]),{width:160,height:160}));
    const bar=this.add.graphics();L.on('progress',v=>{bar.clear();bar.fillStyle(0xffffff,1).fillRoundedRect(440,350,400,24,12);bar.fillStyle(0x3D7BE0,1).fillRoundedRect(444,354,392*v,16,8)});L.on('complete',()=>bar.destroy())}
  create(){this.add.image(640,360,'bg');this.round=0;this.input.addPointer(3);
    this.steps=(host.level===0?STEPS_ALL.filter(s=>s.k!=='shine'):STEPS_ALL).map(s=>Object.assign({},s,{need:s.need-(host.level===0?.12:0)}));
    this.ui=this.add.container(0,0).setDepth(50);this.fx=this.add.container(0,0).setDepth(40);
    this.hoseAng=110;this.waterE=this.add.particles(0,0,'drop',{angle:{onEmit:()=>this.hoseAng+Phaser.Math.Between(-6,6)},speed:{min:380,max:520},lifespan:260,scale:{start:1.1,end:.6},quantity:3,frequency:16,emitting:false,gravityY:900}).setDepth(45);
    this.bubE=this.add.particles(0,0,'bub',{speed:{min:30,max:110},angle:{min:220,max:320},lifespan:1300,scale:{start:.5,end:1.1},alpha:{start:1,end:0},quantity:1,frequency:60,emitting:false,gravityY:-60}).setDepth(46);
    this.windE=this.add.particles(0,0,'wind',{angle:{min:110,max:140},rotate:{onEmit:(p)=>125},speed:{min:500,max:700},lifespan:380,alpha:{start:.9,end:0},scale:{start:.6,end:1.2},quantity:1,frequency:30,emitting:false}).setDepth(45);
    this.starE=this.add.particles(0,0,'star',{speed:{min:40,max:160},lifespan:700,scale:{start:.9,end:0},rotate:{min:0,max:360},quantity:1,frequency:45,emitting:false}).setDepth(46);
    this.burstE=this.add.particles(0,0,'star',{speed:{min:200,max:500},lifespan:900,scale:{start:1.2,end:0},rotate:{min:0,max:360},emitting:false,gravityY:300}).setDepth(60);
    this.puffE=this.add.particles(0,0,'puff',{speed:{min:20,max:60},angle:{min:160,max:200},lifespan:900,scale:{start:.4,end:1.4},alpha:{start:.8,end:0},frequency:80,emitting:false}).setDepth(9);
    this.tool=this.add.image(0,0,'t_hose').setDepth(55).setVisible(false).setScale(.9);
    this.input.on('pointerdown',p=>this.onDown(p));this.input.on('pointermove',p=>this.onMove(p));this.input.on('pointerup',p=>this.onUp(p));this.input.on('pointerupoutside',p=>this.onUp(p));
    this.chooseCar()}
  /* 차 고르기 */
  chooseCar(){this.clearCar();const box=this.add.container(0,0).setDepth(70);this.chooser=box;const pal=[0,1,2,3,4];const sc=.24;
    box.add(this.add.rectangle(640,360,1280,720,0x2B2D42,.25));
    pal.forEach((ci,i)=>{const x=170+i*235,y=380;const card=this.add.container(x,y);const bgc=this.add.graphics();bgc.fillStyle(0xffffff,1).fillRoundedRect(-108,-110,216,220,36);bgc.lineStyle(6,0x2B2D42,1).strokeRoundedRect(-108,-110,216,220,36);
      const im=this.add.image(0,0,'car'+ci).setScale(sc);const wh=CARS[ci].wheels.map(([wx,wy])=>this.add.image((wx-410)*sc,(wy-170)*sc,'wheel').setScale(sc*1.06));
      card.add([bgc,im,...wh]);card.setSize(216,220).setInteractive({useHandCursor:true});card.on('pointerup',()=>{this.sfx('pick');box.destroy();this.chooser=null;this.startCar(ci)});
      this.tweens.add({targets:card,y:y-12,duration:700+i*90,yoyo:true,repeat:-1,ease:'Sine.inOut'});box.add(card)});
    host.speak(this.round?'다음 차를 골라요!':'세차할 차를 골라요!')}
  clearCar(){if(this.car){this.car.destroy();this.car=null}this.ui.removeAll(true)}
  startCar(ci){this.ci=ci;const c=CARS[ci];this.cdef=c;const car=this.add.container(-500,410).setDepth(10);this.car=car;
    this.shadow=this.add.ellipse(0,150,760,40,0x000000,.18);this.body=this.add.image(0,0,'car'+ci);
    const mk=key=>{const rt=this.add.renderTexture(0,0,820,340);rt.draw(key,0,0);return rt};
    this.dirt=mk('dirt'+ci);this.foam=this.add.renderTexture(0,0,820,340);this.drops=this.add.renderTexture(0,0,820,340);
    this.shine=this.add.image(0,0,'car'+ci).setTintFill(0xffffff).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    this.wheels=c.wheels.map(([x,y])=>this.add.image(x-410,y-170,'wheel').setScale(1.12));
    car.add([this.shadow,this.body,this.dirt,this.foam,this.drops,this.shine,...this.wheels]);
    /* 진행도 점: 차 몸통 안쪽 점들 */
    const src=this.textures.get('car'+ci).getSourceImage(),cv=document.createElement('canvas');cv.width=820;cv.height=340;const cx=cv.getContext('2d');cx.drawImage(src,0,0,820,340);const px=cx.getImageData(0,0,820,340).data;
    this.pts=[];for(let y=90;y<330;y+=20)for(let x=40;x<790;x+=20){if(px[(y*820+x)*4+3]>200)this.pts.push({x:x-410,y:y-170,d:false})}
    this.puffE.startFollow(car,-430,110);this.puffE.emitting=true;this.sfx('engine');
    this.tweens.add({targets:car,x:640,duration:1700,ease:'Cubic.out',onUpdate:()=>this.spin(car.x),onComplete:()=>{this.puffE.emitting=false;this.bounce();this.sfx('brake');this.si=-1;this.nextStep()}})}
  spin(x){if(this.lastX!=null)this.wheels.forEach(w=>w.rotation+=(x-this.lastX)/62);this.lastX=x}
  bounce(){this.tweens.add({targets:this.car,scaleY:.94,scaleX:1.03,duration:110,yoyo:true,repeat:1,ease:'Sine.inOut'})}
  /* 단계 */
  nextStep(){this.si++;if(this.si>=this.steps.length){this.finish();return}const s=this.steps[this.si];this.step=s;this.pts.forEach(p=>p.d=false);this.prog=0;
    if(s.k==='foam'){}if(s.k==='rinse'){}if(s.k==='dry'){this.drops.clear();this.drops.draw('drops'+this.ci,0,0);this.drops.setAlpha(1)}
    this.tool.setTexture('t_'+s.tool).setOrigin(.5).setVisible(true).setPosition(1130,620).setAlpha(1);this.toolHome=true;this.tweens.add({targets:this.tool,scale:{from:.4,to:.9},duration:400,ease:'Back.out'});
    this.toolBob=this.tweens.add({targets:this.tool,y:600,duration:600,yoyo:true,repeat:-1,ease:'Sine.inOut'});this.drawUI();host.speak(s.say);this.idleT=this.time.now;
    if(this.hintEv)this.hintEv.remove();this.hintEv=this.time.addEvent({delay:1000,loop:true,callback:()=>this.hint()})}
  drawUI(){this.ui.removeAll(true);const n=this.steps.length,x0=640-(n-1)*62;
    const panel=this.add.graphics();panel.fillStyle(0xffffff,.92).fillRoundedRect(x0-70,86,(n-1)*124+140,104,40);panel.lineStyle(5,0x2B2D42,1).strokeRoundedRect(x0-70,86,(n-1)*124+140,104,40);this.ui.add(panel);
    this.steps.forEach((s,i)=>{const x=x0+i*124,y=128,done=i<this.si,cur=i===this.si;const g=this.add.graphics();g.fillStyle(done?0xC8F2D2:cur?0xFFF3B0:0xEEF1F6,1).fillCircle(x,y,cur?40:32);g.lineStyle(5,cur?0xF2545B:0x2B2D42,1).strokeCircle(x,y,cur?40:32);
      const ic=this.add.image(x,y,'t_'+s.tool).setScale(cur?.42:.34);if(!done&&!cur)ic.setAlpha(.45);this.ui.add([g,ic]);if(cur)this.tweens.add({targets:[ic],scale:.5,duration:500,yoyo:true,repeat:-1});
      if(done){const ck=this.add.text(x+22,y+10,'✓',{fontSize:'34px',fontStyle:'900',color:'#2E8B3E',stroke:'#fff',strokeThickness:6}).setOrigin(.5);this.ui.add(ck)}});
    const bar=this.add.graphics();this.bar=bar;this.ui.add(bar);this.drawBar()}
  drawBar(){const b=this.bar;if(!b)return;b.clear();b.fillStyle(0x2B2D42,1).fillRoundedRect(440,200,400,30,15);b.fillStyle(0x5BC27A,1).fillRoundedRect(445,205,Math.max(20,390*Math.min(1,this.prog/this.step.need)),20,10);b.fillStyle(0xffffff,.45).fillRoundedRect(452,207,Math.max(10,370*Math.min(1,this.prog/this.step.need)),6,3)}
  hint(){if(!this.step||this.busy)return;if(this.time.now-this.idleT>7000){this.idleT=this.time.now;const left=this.pts.filter(p=>!p.d);if(!left.length)return;const p=left[Math.floor(Math.random()*left.length)];
      const ring=this.add.circle(this.car.x+p.x,this.car.y+p.y,50).setStrokeStyle(8,0xFF8FC1).setDepth(58);this.tweens.add({targets:ring,scale:1.6,alpha:0,duration:900,repeat:2,onComplete:()=>ring.destroy()});host.speak('여기도 쓱쓱!')}}
  /* 손가락 */
  onDown(p){if(!this.step||this.busy||this.chooser)return;this.active=this.active||{};this.active[p.id]={x:p.x,y:p.y};if(this.toolBob){this.toolBob.stop();this.toolBob=null}this.toolHome=false;this.apply(p,true)}
  onMove(p){if(!this.active||!this.active[p.id]||this.busy)return;this.apply(p,false)}
  onUp(p){if(!this.active||!this.active[p.id])return;delete this.active[p.id];if(!Object.keys(this.active).length){this.waterE.emitting=false;this.bubE.emitting=false;this.windE.emitting=false;this.starE.emitting=false}}
  apply(p,first){const s=this.step,t=s.tool,car=this.car;this.idleT=this.time.now;
    /* 도구는 손가락 위쪽에 (손가락에 가리지 않게) */
    const noz=t==='hose'||t==='dryer',tx=p.x+(noz?46:0),ty=p.y-(noz?64:70);this.tool.setOrigin(noz?.15:.5,noz?.85:.5).setPosition(tx,ty);
    const lx=p.x-car.x+410,ly=p.y-car.y+170,R=t==='hose'||t==='dryer'?62:54;
    if(t==='hose'){this.waterE.setPosition(tx,ty);this.hoseAng=Phaser.Math.RadToDeg(Math.atan2(p.y-ty,p.x-tx));this.waterE.emitting=true}
    if(t==='sponge'){this.bubE.setPosition(p.x,p.y);this.bubE.emitting=true}
    if(t==='dryer'){this.windE.setPosition(tx,ty);this.windE.emitting=true}
    if(t==='cloth'){this.starE.setPosition(p.x,p.y);this.starE.emitting=true}
    const inCar=lx>20&&lx<800&&ly>60&&ly<330;if(!inCar){this.loopSnd(t);return}
    if(s.k==='mud')this.dirt.erase('soft',lx-50,ly-50).erase('soft',lx-50+(Math.random()-.5)*30,ly-50+(Math.random()-.5)*30);
    if(s.k==='foam'){const ok=this.pts.some(q=>Math.abs(q.x+410-lx)<26&&Math.abs(q.y+170-ly)<26);if(ok){this.foam.stamp('foam',null,lx+(Math.random()-.5)*16,ly+(Math.random()-.5)*16,{scale:.8+Math.random()*.5,angle:Math.random()*360})}}
    if(s.k==='rinse'){this.foam.erase('soft',lx-50,ly-50).erase('soft',lx-50+(Math.random()-.5)*30,ly-50+(Math.random()-.5)*30);if(Math.random()<.35)this.drops.draw('drop',lx-10+(Math.random()-.5)*80,ly-13+(Math.random()-.5)*60)}
    if(s.k==='dry')this.drops.erase('soft',lx-50,ly-50).erase('soft',lx-50+(Math.random()-.5)*30,ly-50+(Math.random()-.5)*30);
    if(s.k==='shine'){this.shine.setAlpha(Math.min(.35,this.prog/s.need*.3))}
    let hit=0;for(const q of this.pts){if(!q.d&&Math.hypot(q.x+410-lx,q.y+170-ly)<R){q.d=true;hit++}}
    if(hit){this.prog=this.pts.filter(q=>q.d).length/this.pts.length;this.drawBar();if(host.buzz&&Math.random()<.15)host.buzz(8)}
    this.loopSnd(t);if(this.prog>=s.need&&!this.busy)this.stepDone()}
  loopSnd(t){const n=this.time.now;if(this.sndT&&n-this.sndT<110)return;this.sndT=n;
    if(t==='hose')host.noise(.14,1800,'bandpass',.35);else if(t==='sponge'){host.noise(.08,2600,'bandpass',.18);if(Math.random()<.35)host.sweep(900+Math.random()*500,1500,.06,0,.05)}
    else if(t==='dryer')host.noise(.14,700,'lowpass',.4);else if(t==='cloth'){if(Math.random()<.5)host.tone(1400+Math.random()*900,.06,0,.06)}}
  stepDone(){this.busy=true;this.active={};['waterE','bubE','windE','starE'].forEach(k=>this[k].emitting=false);const s=this.step;
    const fade=o=>this.tweens.add({targets:o,alpha:0,duration:500,onComplete:()=>{o.clear&&o.clear();o.setAlpha(1)}});
    if(s.k==='mud')fade(this.dirt);if(s.k==='rinse'){fade(this.foam)}if(s.k==='dry')fade(this.drops);
    if(s.k==='shine'){this.tweens.add({targets:this.shine,alpha:.55,duration:250,yoyo:true,onComplete:()=>this.shine.setAlpha(0)})}
    this.tweens.add({targets:this.tool,x:1130,y:620,scale:.5,alpha:0,duration:400});this.prog=s.need;this.drawBar();
    this.burstE.explode(18,this.car.x,this.car.y-40);this.bounce();this.sfx('good');host.speak(['깨끗해졌어요!','와, 잘했어요!','좋아요!','최고예요!'][this.si%4]);
    this.time.delayedCall(1300,()=>{this.busy=false;this.nextStep()})}
  finish(){this.step=null;if(this.hintEv)this.hintEv.remove();this.tool.setVisible(false);this.ui.removeAll(true);this.sfx('honk');host.speak('반짝반짝 깨끗해졌어요! 빵빵, 출발!');
    const sw=this.add.image(this.car.x-500,this.car.y,'soft').setScale(1.5,5).setAlpha(.8).setBlendMode(Phaser.BlendModes.ADD).setDepth(20);this.tweens.add({targets:sw,x:this.car.x+500,duration:700,onComplete:()=>sw.destroy()});
    for(let i=0;i<4;i++)this.time.delayedCall(i*180,()=>this.burstE.explode(14,this.car.x+(Math.random()-.5)*600,this.car.y-60+(Math.random()-.5)*120));
    this.round++;host.onStar&&host.onStar();
    this.time.delayedCall(1500,()=>{this.lastX=this.car.x;this.puffE.startFollow(this.car,-430,110);this.puffE.emitting=true;this.sfx('engine');this.tweens.add({targets:this.car,x:1900,duration:1600,ease:'Cubic.in',onUpdate:()=>this.spin(this.car.x),
      onComplete:()=>{this.puffE.emitting=false;this.lastX=null;if(this.round>=3)host.onDone&&host.onDone(this.round);else this.chooseCar()}})})}
  sfx(k){const h=host;if(k==='engine'){[0,.15,.3,.45].forEach(w=>h.sweep(90,140,.14,w,.12,'sawtooth'))}else if(k==='brake')h.sweep(900,500,.25,0,.08,'triangle');
    else if(k==='good')[784,988,1175,1568].forEach((f,i)=>h.tone(f,.12,i*.08,.13));else if(k==='honk'){h.tone(440,.18,0,.16);h.tone(554,.18,0,.12);h.tone(440,.22,.26,.16);h.tone(554,.22,.26,.12)}else if(k==='pick')h.tone(700,.08,0,.12)}
}
window.CarWash={start(parent,h){host=h;if(game){game.destroy(true);game=null}
    game=new Phaser.Game({type:Phaser.AUTO,parent,width:W,height:H,backgroundColor:'#E4F5FC',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true,roundPixels:false},audio:{noAudio:true},input:{activePointers:4},banner:false,scene:[Wash]});return game},
  stop(){if(game){try{game.destroy(true)}catch(e){}game=null}},get game(){return game}};
})();
