/* 콕콕 신호등 (Phaser 3)
   신호등을 콕 → 노란불 → 빨간불(자동차 멈춤) → 초록 사람(동물 친구들이 건너요). 구급차가 오면 초록불로 비켜 줘요.
   host: {speak, tone, noise, sweep, buzz, level, onDone, onStar} */
(function(){
'use strict';
const W=1280,H=720,I='#2B2D42';
const B64=s=>'data:image/svg+xml;base64,'+btoa(s.replace(/[^\x00-\x7F]/g,c=>'&#'+c.codePointAt(0)+';'));
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=amt<0?0:255,p=Math.abs(amt);r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
/* ---------- 탈것 ---------- */
const SHAPES={
  sedan:{body:'M70 250 Q60 200 110 186 L250 170 Q300 104 380 96 L520 96 Q590 100 640 170 L700 182 Q752 192 754 240 L756 268 Q756 290 730 292 L90 292 Q66 290 70 250 Z',win:'M300 168 Q336 120 388 116 L460 116 L460 168 Z M482 116 L520 116 Q570 120 606 168 L482 168 Z',wh:[200,610],light:[742,214]},
  sports:{body:'M50 262 Q48 226 96 214 L290 190 Q360 132 460 128 L560 132 Q640 148 700 196 L744 206 Q770 214 770 248 L768 272 Q766 292 740 294 L84 294 Q52 292 50 262 Z',win:'M330 186 Q380 146 450 144 L540 146 Q590 156 630 190 Z',wh:[190,630],light:[756,228]},
  bus:{body:'M40 280 L40 110 Q40 84 70 84 L700 84 Q750 84 756 130 L764 272 Q764 296 738 296 L64 296 Q40 296 40 280 Z',win:'M80 108 L180 108 L180 176 L80 176 Z M200 108 L300 108 L300 176 L200 176 Z M320 108 L420 108 L420 176 L320 176 Z M440 108 L540 108 L540 176 L440 176 Z M600 108 L700 108 Q730 112 736 176 L600 176 Z',wh:[170,620],light:[750,236]},
  van:{body:'M40 280 L40 120 Q40 92 70 92 L520 92 Q580 92 620 150 L720 176 Q760 188 762 230 L764 272 Q764 296 738 296 L64 296 Q40 296 40 280 Z',win:'M540 112 Q580 116 604 164 L540 164 Z',wh:[170,640],light:[752,226]},
  truck:{body:'M40 280 L40 100 L470 100 L470 280 Z M480 280 L480 150 L600 150 Q640 150 660 190 L740 204 Q762 210 762 240 L764 272 Q764 296 738 296 L480 296 Z',win:'M520 166 L592 166 Q620 168 634 200 L520 200 Z',wh:[150,360,650],light:[752,236]}};
function vehSVG(kind,col,extra){const s=SHAPES[kind],top=shade(col,.45),bot=shade(col,-.25);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 340" width="820" height="340"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8F7FF"/><stop offset=".5" stop-color="#9ED3EE"/><stop offset="1" stop-color="#5DA9D6"/></linearGradient></defs>
    <path d="${s.body}" fill="url(#b)" stroke="${I}" stroke-width="8" stroke-linejoin="round"/>${extra||''}<path d="${s.win}" fill="url(#g)" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M110 205 Q400 168 720 200" stroke="#fff" stroke-width="10" fill="none" opacity=".4" stroke-linecap="round"/><circle cx="${s.light[0]}" cy="${s.light[1]}" r="15" fill="#FFF3B0" stroke="${I}" stroke-width="5"/>
    ${s.wh.map(x=>`<path d="M${x-80} 292 A80 80 0 0 1 ${x+80} 292" fill="${shade(col,-.55)}" stroke="${I}" stroke-width="6"/>`).join('')}</svg>`}
const VEH=[['sedan','#F2545B'],['sedan','#3D7BE0'],['sports','#FFB020'],['sports','#5BC27A'],['bus','#FFD93D'],['van','#9B6BE0'],['truck','#FF8C42'],['sedan','#FF8FC1'],['sedan','#FFD93D','<text x="360" y="250" font-family="sans-serif" font-size="40" font-weight="900" fill="#2B2D42">TAXI</text>']];
const AMB=['van','#FFFFFF','<rect x="40" y="200" width="580" height="22" fill="#F2545B"/><path d="M270 130 L310 130 L310 160 L340 160 L340 200 L310 200 L310 230 L270 230 L270 200 L240 200 L240 160 L270 160 Z" fill="#F2545B" stroke="#2B2D42" stroke-width="4"/><rect x="420" y="70" width="90" height="24" rx="10" fill="#F2545B" stroke="#2B2D42" stroke-width="5"/>'];
const FIRE=['truck','#E63946','<rect x="60" y="80" width="400" height="18" rx="6" fill="#C9C9D6" stroke="#2B2D42" stroke-width="5"/><rect x="80" y="180" width="370" height="14" fill="#fff"/><rect x="520" y="128" width="60" height="22" rx="8" fill="#3D7BE0" stroke="#2B2D42" stroke-width="5"/>'];
function wheelSVG(){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -70 140 140" width="140" height="140"><circle r="64" fill="#2B2D42"/><circle r="38" fill="#D7DCE6" stroke="#8E96A8" stroke-width="5"/>${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M-7 -8 L-5 -34 L5 -34 L7 -8 Z" fill="#9AA3B5"/>`).join('')}<circle r="12" fill="#8E96A8" stroke="#2B2D42" stroke-width="4"/></svg>`}
/* ---------- 동물 친구 ---------- */
const ANI=[['rabbit','#FFFFFF','#FF8FA3'],['bear','#C98A5B','#5BC27A'],['dog','#F4C98E','#3D7BE0'],['cat','#FFB347','#9B6BE0'],['panda','#FFFFFF','#F2545B'],['chick','#FFE066','#6EC6F0']];
function aniSVG(k,fur,shirt){const ears={rabbit:`<ellipse cx="-14" cy="-118" rx="9" ry="26" fill="${fur}" stroke="${I}" stroke-width="5"/><ellipse cx="14" cy="-118" rx="9" ry="26" fill="${fur}" stroke="${I}" stroke-width="5"/><ellipse cx="-14" cy="-116" rx="4" ry="16" fill="#FFB3C6"/><ellipse cx="14" cy="-116" rx="4" ry="16" fill="#FFB3C6"/>`,
    bear:`<circle cx="-26" cy="-102" r="12" fill="${fur}" stroke="${I}" stroke-width="5"/><circle cx="26" cy="-102" r="12" fill="${fur}" stroke="${I}" stroke-width="5"/>`,dog:`<path d="M-30 -100 Q-46 -84 -38 -62 Q-28 -66 -24 -88 Z" fill="#8B5A2B" stroke="${I}" stroke-width="5"/><path d="M30 -100 Q46 -84 38 -62 Q28 -66 24 -88 Z" fill="#8B5A2B" stroke="${I}" stroke-width="5"/>`,
    cat:`<path d="M-30 -96 L-24 -126 L-8 -104 Z" fill="${fur}" stroke="${I}" stroke-width="5" stroke-linejoin="round"/><path d="M30 -96 L24 -126 L8 -104 Z" fill="${fur}" stroke="${I}" stroke-width="5" stroke-linejoin="round"/>`,panda:`<circle cx="-26" cy="-102" r="12" fill="#2B2D42"/><circle cx="26" cy="-102" r="12" fill="#2B2D42"/>`,chick:`<path d="M0 -118 Q6 -132 12 -122" stroke="${I}" stroke-width="4" fill="none"/>`}[k];
  const face=k==='panda'?`<ellipse cx="-13" cy="-80" rx="9" ry="11" fill="#2B2D42"/><ellipse cx="13" cy="-80" rx="9" ry="11" fill="#2B2D42"/><circle cx="-12" cy="-80" r="3.5" fill="#fff"/><circle cx="14" cy="-80" r="3.5" fill="#fff"/>`:`<circle cx="-12" cy="-80" r="5.5" fill="${I}"/><circle cx="12" cy="-80" r="5.5" fill="${I}"/><circle cx="-10" cy="-82" r="2" fill="#fff"/><circle cx="14" cy="-82" r="2" fill="#fff"/>`;
  const nose=k==='chick'?`<path d="M-8 -70 L8 -70 L0 -60 Z" fill="#FF9F1C" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>`:`<ellipse cx="0" cy="-68" rx="6" ry="4.5" fill="${I}"/><path d="M-6 -60 Q0 -55 6 -60" stroke="${I}" stroke-width="3" fill="none"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -140 120 150" width="120" height="150">${ears}
    <ellipse cx="-14" cy="0" rx="12" ry="8" fill="${shade(fur,-.3)}" stroke="${I}" stroke-width="4"/><ellipse cx="14" cy="0" rx="12" ry="8" fill="${shade(fur,-.3)}" stroke="${I}" stroke-width="4"/>
    <path d="M-30 -6 Q-34 -46 0 -48 Q34 -46 30 -6 Z" fill="${shirt}" stroke="${I}" stroke-width="5" stroke-linejoin="round"/><path d="M-18 -40 Q0 -34 18 -40" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>
    <ellipse cx="-34" cy="-28" rx="8" ry="14" fill="${fur}" stroke="${I}" stroke-width="4" transform="rotate(20 -34 -28)"/><ellipse cx="34" cy="-28" rx="8" ry="14" fill="${fur}" stroke="${I}" stroke-width="4" transform="rotate(-20 34 -28)"/>
    <circle cx="0" cy="-80" r="34" fill="${fur}" stroke="${I}" stroke-width="5"/><ellipse cx="-12" cy="-96" rx="8" ry="5" fill="#fff" opacity=".35"/>${face}${nose}<ellipse cx="-22" cy="-66" rx="6" ry="4" fill="#FF8FA3" opacity=".8"/><ellipse cx="22" cy="-66" rx="6" ry="4" fill="#FF8FA3" opacity=".8"/></svg>`}
/* ---------- 거리 ---------- */
function bgSVG(){const shops=[[60,'#FFB3C6','빵집','#F2545B'],[330,'#BFE6FA','장난감','#3D7BE0'],[870,'#FFF3B0','아이스크림','#FF9F43'],[1100,'#C8F2D2','꽃집','#2E8B3E']];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3FF"/><stop offset="1" stop-color="#DFF4FF"/></linearGradient>
    <linearGradient id="rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B7385"/><stop offset="1" stop-color="#565D6E"/></linearGradient></defs>
    <rect width="1280" height="720" fill="url(#sky)"/><circle cx="1180" cy="70" r="40" fill="#FFE27A" stroke="#F4B400" stroke-width="5"/>
    <path d="M0 230 Q160 180 320 220 T640 210 T960 220 T1280 200 L1280 320 L0 320 Z" fill="#A8E07F"/>
    ${shops.map(([x,c,n,r])=>`<g><rect x="${x}" y="110" width="200" height="200" rx="10" fill="${c}" stroke="${I}" stroke-width="6"/><path d="M${x-10} 120 L${x+210} 120 L${x+190} 80 L${x+10} 80 Z" fill="${r}" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>
      ${[0,1,2,3,4].map(i=>`<path d="M${x+i*40} 120 L${x+i*40+40} 120 L${x+i*40+40} 140 Q${x+i*40+20} 156 ${x+i*40} 140 Z" fill="${i%2?'#fff':r}" stroke="${I}" stroke-width="3"/>`).join('')}
      <rect x="${x+20}" y="170" width="70" height="70" rx="8" fill="#BFE6FA" stroke="${I}" stroke-width="5"/><rect x="${x+120}" y="200" width="60" height="110" rx="6" fill="${shade(c,-.25)}" stroke="${I}" stroke-width="5"/><circle cx="${x+132}" cy="258" r="5" fill="${I}"/>
      <text x="${x+100}" y="108" text-anchor="middle" font-family="sans-serif" font-size="26" font-weight="900" fill="#fff" stroke="${I}" stroke-width="5" paint-order="stroke">${n}</text></g>`).join('')}
    <rect x="600" y="140" width="220" height="170" rx="10" fill="#E9D3F7" stroke="${I}" stroke-width="6"/>${[0,1,2].map(i=>[0,1].map(j=>`<rect x="${620+i*66}" y="${158+j*70}" width="48" height="50" rx="6" fill="#BFE6FA" stroke="${I}" stroke-width="4"/>`).join('')).join('')}
    <rect x="0" y="300" width="1280" height="64" fill="#E9DCC6"/>${[...Array(33)].map((_,i)=>`<path d="M${i*40} 300 L${i*40} 364" stroke="#CDBFA5" stroke-width="3"/>`).join('')}<rect x="0" y="356" width="1280" height="10" fill="#B9AC94"/>
    <rect x="0" y="366" width="1280" height="236" fill="url(#rd)"/>${[...Array(16)].map((_,i)=>`<rect x="${i*90}" y="478" width="50" height="10" rx="5" fill="#FFD93D"/>`).join('')}
    ${[...Array(7)].map((_,i)=>`<rect x="${566+i*24}" y="370" width="14" height="228" fill="#fff" opacity=".95"/>`).join('')}
    <rect x="528" y="492" width="12" height="104" fill="#fff"/><rect x="742" y="370" width="12" height="104" fill="#fff"/>
    <rect x="0" y="600" width="1280" height="120" fill="#E9DCC6"/>${[...Array(33)].map((_,i)=>`<path d="M${i*40} 600 L${i*40} 720" stroke="#CDBFA5" stroke-width="3"/>`).join('')}<rect x="0" y="596" width="1280" height="10" fill="#B9AC94"/>
    ${[200,1000].map(x=>`<g><rect x="${x-8}" y="230" width="16" height="80" fill="#8B5A2B"/><circle cx="${x}" cy="220" r="40" fill="#4CAF6A" stroke="#1E6B2C" stroke-width="5"/><circle cx="${x-14}" cy="206" r="14" fill="#8EE08F"/></g>`).join('')}
    ${[120,1180].map(x=>`<g><rect x="${x-7}" y="620" width="14" height="80" rx="6" fill="#4A5466"/><circle cx="${x}" cy="690" r="22" fill="#8B5A2B" opacity=".2"/></g>`).join('')}</svg>`}
function lightSVG(){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 380" width="140" height="380"><rect x="62" y="200" width="16" height="180" rx="6" fill="#4A5466" stroke="${I}" stroke-width="4"/>
  <rect x="14" y="6" width="112" height="250" rx="34" fill="#3A3F52" stroke="${I}" stroke-width="7"/>${[52,130,208].map(y=>`<circle cx="70" cy="${y}" r="32" fill="#22252F" stroke="#14151F" stroke-width="4"/><path d="M38 ${y-34} Q70 ${y-50} 102 ${y-34}" stroke="#3A3F52" stroke-width="10" fill="none"/>`).join('')}</svg>`}
function pedSVG(){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 300" width="110" height="300"><rect x="47" y="150" width="16" height="150" rx="6" fill="#4A5466" stroke="${I}" stroke-width="4"/><rect x="8" y="6" width="94" height="160" rx="18" fill="#3A3F52" stroke="${I}" stroke-width="6"/><rect x="18" y="16" width="74" height="66" rx="10" fill="#22252F"/><rect x="18" y="90" width="74" height="66" rx="10" fill="#22252F"/>
  <rect x="30" y="200" width="50" height="46" rx="10" fill="#FFD93D" stroke="${I}" stroke-width="5"/><circle cx="55" cy="223" r="12" fill="#F2545B" stroke="${I}" stroke-width="3"/></svg>`}
const MAN=(c,walk)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="60" height="60"><circle cx="30" cy="11" r="7" fill="${c}"/>${walk?`<path d="M30 20 L26 38 L18 54 M26 38 L36 54 M28 24 L18 34 M30 24 L40 30" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`:`<path d="M30 20 L30 40 L24 56 M30 40 L36 56 M30 24 L20 38 M30 24 L40 38" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`}</svg>`;
const GLOW=c=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs><radialGradient id="r"><stop offset="0" stop-color="${c}" stop-opacity="1"/><stop offset=".35" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#r)"/></svg>`;
const HAND=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 90" width="80" height="90"><path d="M30 80 Q12 70 10 50 L10 34 Q10 28 16 28 Q22 28 22 34 L22 46 L22 14 Q22 8 28 8 Q34 8 34 14 L34 40 L34 10 Q34 4 40 4 Q46 4 46 10 L46 40 L46 16 Q46 10 52 10 Q58 10 58 16 L58 44 L58 26 Q58 20 64 20 Q70 20 70 26 L70 56 Q70 78 50 84 Z" fill="#FFE0C2" stroke="${I}" stroke-width="5" stroke-linejoin="round"/></svg>`;
const STAR=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-26 -26 52 52" width="52" height="52"><path d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z" fill="#FFF7C2" stroke="#FFD93D" stroke-width="3"/></svg>`;
const PUFF=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -30 60 60" width="60" height="60"><circle r="26" fill="#EEF1F6" stroke="#C9D3E3" stroke-width="3"/></svg>`;
const MOON=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="44" fill="#2E3A66" stroke="${I}" stroke-width="6"/><path d="M58 22 A28 28 0 1 0 74 66 A22 22 0 1 1 58 22 Z" fill="#FFE27A"/></svg>`;
const SUN=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="44" fill="#BFE6FA" stroke="${I}" stroke-width="6"/><circle cx="50" cy="50" r="18" fill="#FFD93D" stroke="#E0852F" stroke-width="4"/>${[...Array(8)].map((_,i)=>`<path transform="rotate(${i*45} 50 50)" d="M50 20 L50 28" stroke="#E0852F" stroke-width="5" stroke-linecap="round"/>`).join('')}</svg>`;

let game=null,host=null;
const LANE={f:{y:556,dir:1,sc:.3,stop:520,depth:300},b:{y:452,dir:-1,sc:.25,stop:760,depth:200}};
class Sig extends Phaser.Scene{
  constructor(){super('sig')}
  preload(){const L=this.load;L.svg('bg',B64(bgSVG()),{width:1280,height:720});L.svg('wheel',B64(wheelSVG()),{width:140,height:140});L.svg('light',B64(lightSVG()),{width:140,height:380});L.svg('ped',B64(pedSVG()),{width:110,height:300});
    VEH.forEach((v,i)=>L.svg('v'+i,B64(vehSVG(v[0],v[1],v[2])),{width:820,height:340}));L.svg('amb',B64(vehSVG(...AMB)),{width:820,height:340});L.svg('fire',B64(vehSVG(...FIRE)),{width:820,height:340});
    ANI.forEach((a,i)=>L.svg('a'+i,B64(aniSVG(...a)),{width:120,height:150}));['#F2545B','#FFD93D','#5BC27A','#FFF3B0','#6EC6F0'].forEach((c,i)=>L.svg('glow'+i,B64(GLOW(c)),{width:100,height:100}));
    L.svg('manR',B64(MAN('#F2545B',0)),{width:60,height:60});L.svg('manG',B64(MAN('#5BC27A',1)),{width:60,height:60});L.svg('hand',B64(HAND),{width:80,height:90});L.svg('star',B64(STAR),{width:52,height:52});L.svg('puff',B64(PUFF),{width:60,height:60});
    L.svg('moon',B64(MOON),{width:100,height:100});L.svg('sun',B64(SUN),{width:100,height:100});
    const bar=this.add.graphics();L.on('progress',v=>{bar.clear();bar.fillStyle(0xffffff,1).fillRoundedRect(440,350,400,24,12);bar.fillStyle(0x5BC27A,1).fillRoundedRect(444,354,392*v,16,8)});L.on('complete',()=>bar.destroy())}
  create(){const lv=host.level;this.goalA=[3,5,6][lv]||5;this.goalC=[5,8,10][lv]||8;this.walkDur=[11000,9000,8000][lv]||9000;
    this.add.image(640,360,'bg').setDepth(0);this.cars=[];this.anis=[];this.crossed=0;this.passed=0;this.state='G';this.night=false;this.doneShown=false;this.lastHelp=0;
    /* 신호등 */
    this.lt=this.add.container(1010,250).setDepth(330);const li=this.add.image(0,0,'light');this.lamps={R:this.add.image(0,-138,'glow0').setScale(.8),Y:this.add.image(0,-60,'glow1').setScale(.8),G:this.add.image(0,18,'glow2').setScale(.8)};
    this.lt.add([li,this.lamps.R,this.lamps.Y,this.lamps.G]);li.setInteractive({useHandCursor:true});li.on('pointerdown',()=>this.tapLight());
    this.ltRing=this.add.circle(1010,180,110).setStrokeStyle(10,0xFFD93D).setDepth(329).setAlpha(0);
    /* 보행 신호 */
    this.pd=this.add.container(800,500).setDepth(620);const pi=this.add.image(0,0,'ped');this.manR=this.add.image(0,-101,'manR').setScale(1.05);this.manG=this.add.image(0,-33,'manG').setScale(1.05);
    this.walkBar=this.add.graphics();this.pd.add([pi,this.manR,this.manG,this.walkBar]);pi.setInteractive({useHandCursor:true});pi.on('pointerdown',()=>this.tapLight());
    this.hand=this.add.image(560,430,'hand').setDepth(640).setScale(.8).setAlpha(0);
    /* 밤낮 */
    this.nightLayer=this.add.rectangle(640,360,1280,720,0x0B1A3A,0).setDepth(700);this.glowL=this.add.container(0,0).setDepth(710);
    this.dn=this.add.image(1210,70,'moon').setScale(.8).setDepth(800).setInteractive({useHandCursor:true});this.dn.on('pointerdown',()=>this.toggleNight());
    this.winGlows=[[90,205],[180,205],[360,205],[640,183],[706,183],[772,183],[640,253],[706,253],[900,205],[1130,205]].map(([x,y])=>this.add.image(x,y,'glow3').setScale(.42).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD).setDepth(711));
    /* 점수판 */
    this.score=this.add.container(24,20).setDepth(820);this.drawScore();
    this.starE=this.add.particles(0,0,'star',{speed:{min:150,max:420},lifespan:900,scale:{start:1.1,end:0},rotate:{min:0,max:360},emitting:false,gravityY:300}).setDepth(900);
    this.puffs=this.add.particles(0,0,'puff',{speed:{min:20,max:50},angle:{min:160,max:200},lifespan:700,scale:{start:.25,end:.8},alpha:{start:.7,end:0},emitting:false}).setDepth(250);
    this.setLights();this.time.addEvent({delay:1600,loop:true,callback:()=>this.spawnCar()});this.time.addEvent({delay:2600,loop:true,callback:()=>this.spawnAni()});
    this.time.addEvent({delay:1000,loop:true,callback:()=>this.helper()});this.time.addEvent({delay:lv===0?26000:20000,loop:true,callback:()=>this.spawnSpecial()});
    for(let i=0;i<2;i++)this.time.delayedCall(300+i*900,()=>this.spawnAni());host.speak('신호등을 콕 눌러서 동물 친구들이 길을 건너게 도와줘요!')}
  drawScore(){const s=this.score;s.removeAll(true);const g=this.add.graphics();g.fillStyle(0xffffff,.92).fillRoundedRect(0,0,300,70,30).lineStyle(5,0x2B2D42,1).strokeRoundedRect(0,0,300,70,30);
    const a=this.add.image(46,38,'a0').setScale(.42),c=this.add.image(176,40,'v0').setScale(.09);const st={fontFamily:'sans-serif',fontSize:'34px',fontStyle:'900',color:'#2B2D42',stroke:'#fff',strokeThickness:6};
    s.add([g,a,this.add.text(76,16,`${this.crossed}/${this.goalA}`,st),c,this.add.text(214,16,`${Math.min(this.passed,99)}`,st)])}
  /* 신호 */
  setLights(){const s=this.state;this.lamps.R.setAlpha(s==='R'?1:.12);this.lamps.Y.setAlpha(s==='Y'||s==='Y2'?1:.12);this.lamps.G.setAlpha(s==='G'?1:.12);
    [this.lamps.R,this.lamps.Y,this.lamps.G].forEach(l=>l.setBlendMode(Phaser.BlendModes.ADD));const walk=s==='R';this.manG.setAlpha(walk?1:.15);this.manR.setAlpha(walk?.15:1);if(!walk)this.walkBar.clear()}
  tapLight(){if(this.busyLight)return;host.tone(660,.06,0,.1);host.buzz&&host.buzz(12);this.tweens.add({targets:this.lt,scaleX:1.06,scaleY:.95,duration:90,yoyo:true});
    if(this.state==='G'){this.busyLight=true;this.state='Y';this.setLights();host.speak('노란불! 자동차가 멈춰요');this.time.delayedCall(1500,()=>{this.state='R';this.setLights();this.busyLight=false;this.walkStart()})}
    else if(this.state==='R'){this.endWalk(true)}}
  walkStart(){this.walkT0=this.time.now;host.speak(['초록 사람! 친구들아, 건너가요','이제 건너도 돼요! 손 들고 건너요'][Math.floor(Math.random()*2)]);if(this.beepEv)this.beepEv.remove();
    this.beepEv=this.time.addEvent({delay:500,loop:true,callback:()=>{if(this.state!=='R')return;const left=this.walkDur-(this.time.now-this.walkT0);host.tone(left<2500?1320:990,.05,0,.07);if(left<2500)this.manG.setAlpha(this.manG.alpha>.5?.25:1);if(left<=0)this.endWalk(false)}})}
  endWalk(byKid){if(this.state!=='R')return;this.state='G';this.setLights();if(this.beepEv){this.beepEv.remove();this.beepEv=null}
    const onCross=this.anis.some(a=>a.st==='cross');host.speak(onCross?'초록불! 자동차는 친구가 다 건널 때까지 기다려요':byKid?'초록불! 자동차 출발!':'초록불로 바뀌었어요! 자동차 출발');if(onCross)this.anis.forEach(a=>{if(a.st==='cross')a.spd=1.8})}
  crossBusy(){return this.anis.some(a=>a.st==='cross'&&a.c.y<610&&a.c.y>360)}
  /* 자동차 */
  spawnCar(kind){const lane=Math.random()<.5?'f':'b',L=LANE[lane],q=this.cars.filter(c=>c.lane===lane);if(q.length>=5&&!kind)return;
    const ent=L.dir>0?-200:1480;if(q.some(c=>Math.abs(c.c.x-ent)<300))return;
    const key=kind||('v'+Math.floor(Math.random()*VEH.length)),sh=kind==='amb'?SHAPES.van:kind==='fire'?SHAPES.truck:SHAPES[VEH[+key.slice(1)][0]],c=this.add.container(ent,L.y).setDepth(L.depth);
    const body=this.add.image(0,-170,key).setOrigin(.5,0),wh=sh.wh.map(x=>this.add.image(x-410,122,'wheel').setScale(1.12));const sha=this.add.ellipse(0,190,740,40,0x000000,.2);
    c.add([sha,body,...wh]);c.setScale(L.dir*L.sc,L.sc);const head=this.add.image(0,0,'glow3').setScale(1.6,.8).setAlpha(this.night?.9:0).setBlendMode(Phaser.BlendModes.ADD).setDepth(712);
    body.setInteractive({useHandCursor:true});const car={c,body,wh,lane,v:0,vmax:(kind?260:180+Math.random()*80),half:410*L.sc,kind,head,passed:false,stopped:false};
    body.on('pointerdown',()=>this.honk(car));if(kind){car.siren=[this.add.image(0,0,'glow0').setScale(.6).setBlendMode(Phaser.BlendModes.ADD).setDepth(713),this.add.image(0,0,'glow4').setScale(.6).setBlendMode(Phaser.BlendModes.ADD).setDepth(713)]}
    this.cars.push(car);return car}
  spawnSpecial(){if(this.cars.some(c=>c.kind))return;const k=Math.random()<.5?'amb':'fire';const car=this.spawnCar(k);if(!car)return;this.specialT=this.time.now;
    host.speak(k==='amb'?'삐뽀삐뽀! 구급차가 와요. 초록불로 비켜 줘요':'애앵애앵! 소방차가 와요. 초록불로 바꿔 줘요');this.sirenEv=this.time.addEvent({delay:420,loop:true,callback:()=>{if(!this.cars.includes(car)){this.sirenEv.remove();return}const on=Math.floor(this.time.now/420)%2;host.tone(on?960:720,.3,0,.07)}})}
  honk(car){host.tone(440,.14,0,.14);host.tone(554,.14,0,.1);this.tweens.add({targets:car.c,scaleY:car.c.scaleY*.92,duration:90,yoyo:true});if(Math.random()<.3)host.speak(['빵빵!','부릉부릉!','안녕!'][Math.floor(Math.random()*3)])}
  /* 동물 */
  spawnAni(){const wait=this.anis.filter(a=>a.st==='walkin'||a.st==='wait').length;if(wait>=4)return;const i=Math.floor(Math.random()*ANI.length),side=Math.random()<.5?-1:1;
    const c=this.add.container(side<0?-60:1340,668).setDepth(668);const img=this.add.image(0,0,'a'+i).setOrigin(.5,.95).setScale(.85);c.add(img);img.setInteractive({useHandCursor:true});
    const a={c,img,i,st:'walkin',slot:wait,spd:1,t:Math.random()*10,dir:side<0?1:-1};img.on('pointerdown',()=>this.tapAni(a));img.setFlipX(a.dir<0);this.anis.push(a)}
  tapAni(a){host.tone(880,.08,0,.1);host.sweep(500,900,.12,0,.08);this.tweens.add({targets:a.img,y:-30,duration:160,yoyo:true,ease:'Quad.out'});if(Math.random()<.4)host.speak(['안녕!','나는 '+['토끼','곰','강아지','고양이','판다','병아리'][a.i]+'야!','길 건너고 싶어!'][Math.floor(Math.random()*3)])}
  /* 도움말 */
  helper(){const now=this.time.now,waiting=this.anis.filter(a=>a.st==='wait').length,stuck=this.cars.filter(c=>c.v<5&&!c.passed).length,sp=this.cars.find(c=>c.kind&&!c.passed);
    const want=(this.state==='G'&&waiting>=1)||(this.state==='R'&&(sp||(!this.anis.some(a=>a.st==='cross'||a.st==='wait')&&stuck>=2)));
    this.ltRing.setAlpha(want?.9:0);if(want&&!this.ringTw)this.ringTw=this.tweens.add({targets:this.ltRing,scale:1.15,duration:500,yoyo:true,repeat:-1});
    this.hand.setAlpha(want?1:0);if(want){this.hand.setPosition(1080,250+Math.sin(now/200)*10)}
    if(!want||now-this.lastHelp<9000)return;this.lastHelp=now;
    if(this.state==='G')host.speak('친구들이 건너고 싶대요! 신호등을 콕!');else if(sp)host.speak(sp.kind==='amb'?'구급차가 기다려요! 신호등을 콕 눌러 초록불!':'소방차가 기다려요! 초록불로!');else host.speak('자동차가 기다려요. 초록불로 바꿔 줄까?')}
  toggleNight(){this.night=!this.night;host.tone(this.night?520:880,.12,0,.12);this.dn.setTexture(this.night?'sun':'moon');this.tweens.add({targets:this.nightLayer,fillAlpha:this.night?.5:0,duration:700});
    this.winGlows.forEach(g=>this.tweens.add({targets:g,alpha:this.night?.75:0,duration:700}));this.cars.forEach(c=>c.head.setAlpha(this.night?.9:0));host.speak(this.night?'밤이 됐어요. 자동차 불이 반짝!':'아침이 됐어요!')}
  update(t,dt){const s=dt/1000;
    /* 자동차 움직임 */
    for(const lane of ['f','b']){const L=LANE[lane],q=this.cars.filter(c=>c.lane===lane).sort((a,b)=>L.dir>0?b.c.x-a.c.x:a.c.x-b.c.x);
      q.forEach((car,k)=>{const front=car.c.x+L.dir*car.half;let limit=L.dir>0?1e9:-1e9;
        const red=this.state!=='G'||this.crossBusy();if(red&&!car.passed){const stopX=L.stop-L.dir*car.half-L.dir*8;const before=L.dir>0?front<=L.stop+4:front>=L.stop-4;if(before)limit=stopX}
        if(k>0){const ah=q[k-1],gap=26,lim=ah.c.x-L.dir*(ah.half+car.half+gap);limit=L.dir>0?Math.min(limit,lim):Math.max(limit,lim)}
        const dist=(limit-car.c.x)*L.dir,want=Math.max(0,Math.min(car.vmax,dist*2.4)),prev=car.v;car.v+=Phaser.Math.Clamp(want-car.v,-700*s,260*s);if(car.v<0)car.v=0;
        if(prev>120&&car.v<40&&!car.braked){car.braked=true;host.sweep(1100,700,.25,0,.05,'triangle')}if(car.v>80)car.braked=false;
        car.c.x+=L.dir*car.v*s;car.wh.forEach(w=>w.rotation+=car.v*s/60);car.c.y=L.y+(car.v>10?Math.sin(t/90+car.c.x)*1.2:0);
        if(!car.passed&&(L.dir>0?car.c.x-car.half>L.stop+10:car.c.x+car.half<L.stop-10)){car.passed=true;this.passed++;this.drawScore();if(car.kind){host.speak('고마워요! 출동!');this.starE.explode(14,car.c.x,car.c.y-60)}this.checkGoal()}
        car.head.setPosition(car.c.x+L.dir*(car.half+60),car.c.y-30*L.sc/.3).setFlipX(L.dir<0);if(car.siren){const on=Math.floor(t/300)%2;car.siren[0].setPosition(car.c.x+L.dir*car.half*.1,car.c.y-185*L.sc/.3).setAlpha(on?1:.2);car.siren[1].setPosition(car.c.x+L.dir*car.half*.35,car.c.y-185*L.sc/.3).setAlpha(on?.2:1)}
        if(car.v>150&&Math.random()<.05)this.puffs.emitParticleAt(car.c.x-L.dir*car.half,car.c.y+30)});}
    this.cars=this.cars.filter(c=>{if(c.c.x<-400||c.c.x>1700){c.c.destroy();c.head.destroy();c.siren&&c.siren.forEach(x=>x.destroy());return false}return true});
    /* 동물 움직임 */
    const waitX=k=>590-k*58;
    this.anis.forEach(a=>{a.t+=s*8*a.spd;let tx=null,ty=null;
      if(a.st==='walkin'){const k=this.anis.filter(b=>b!==a&&(b.st==='wait')).length;tx=waitX(Math.min(3,k));ty=668;if(Math.abs(a.c.x-tx)<4&&Math.abs(a.c.y-ty)<4){a.st='wait';a.slot=k}}
      else if(a.st==='wait'){tx=waitX(a.slot);ty=668;if(this.state==='R'&&a.slot===0&&!this.anis.some(b=>b.st==='cross'&&b.c.y>560)){a.st='cross';a.cx=600+Math.random()*90;this.anis.forEach(b=>{if(b.st==='wait'&&b!==a)b.slot=Math.max(0,b.slot-1)})}}
      else if(a.st==='cross'){if(a.c.x<a.cx-3){tx=a.cx;ty=a.c.y}else{tx=a.cx;ty=330}if(a.c.y<=334){a.st='arrive';this.crossed++;this.drawScore();this.thank(a);this.checkGoal()}}
      else if(a.st==='leave'){tx=a.dir>0?1400:-120;ty=330}
      if(tx!=null){const dx=tx-a.c.x,dy=ty-a.c.y,d=Math.hypot(dx,dy),v=(a.st==='cross'?120:140)*a.spd*s;if(d>1){a.c.x+=dx/d*Math.min(v,d);a.c.y+=dy/d*Math.min(v,d);a.img.y=-Math.abs(Math.sin(a.t))*10;a.img.rotation=Math.sin(a.t)*.08;if(Math.abs(dx)>2)a.img.setFlipX(dx<0)}else{a.img.y=0;a.img.rotation=0}}
      a.c.setDepth(a.c.y);a.c.setScale(.8+(a.c.y-330)/338*.2)});
    this.anis=this.anis.filter(a=>{if(a.st==='leave'&&(a.c.x>1380||a.c.x<-100)){a.c.destroy();return false}return true});
    if(this.state==='R'&&this.walkT0){const left=Math.max(0,this.walkDur-(t-this.walkT0))/this.walkDur;const g=this.walkBar;g.clear();g.fillStyle(0x22252F,1).fillRoundedRect(-34,-6,68,18,8);g.fillStyle(0x5BC27A,1).fillRoundedRect(-30,-2,60*left,10,5)}}
  thank(a){host.tone(988,.1,0,.12);host.tone(1318,.12,.1,.12);this.starE.explode(8,a.c.x,a.c.y-90);
    const b=this.add.container(a.c.x,a.c.y-150).setDepth(850),g=this.add.graphics();g.fillStyle(0xffffff,1).fillRoundedRect(-70,-30,140,56,24).lineStyle(4,0x2B2D42,1).strokeRoundedRect(-70,-30,140,56,24);
    b.add([g,this.add.text(0,-2,'고마워!',{fontFamily:'sans-serif',fontSize:'28px',fontStyle:'900',color:'#F2545B'}).setOrigin(.5)]);this.tweens.add({targets:b,y:b.y-40,alpha:0,delay:900,duration:600,onComplete:()=>b.destroy()});
    if(Math.random()<.5)host.speak(['고마워!','건넜다!','고마워요!'][Math.floor(Math.random()*3)]);this.tweens.add({targets:a.img,y:-40,duration:200,yoyo:true,repeat:1});this.time.delayedCall(700,()=>{a.st='leave'})}
  checkGoal(){if(this.doneShown||this.crossed<this.goalA||this.passed<this.goalC)return;this.doneShown=true;host.onStar&&host.onStar();for(let i=0;i<4;i++)this.time.delayedCall(i*200,()=>this.starE.explode(16,300+Math.random()*680,200+Math.random()*200));
    host.speak('친구들도 자동차도 안전하게 지나갔어요! 신호등 박사!');this.time.delayedCall(2200,()=>host.onDone&&host.onDone())}
}
window.SignalGame={start(parent,h){host=h;if(game){game.destroy(true);game=null}
    game=new Phaser.Game({type:Phaser.AUTO,parent,width:W,height:H,backgroundColor:'#DFF4FF',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},input:{activePointers:4},banner:false,scene:[Sig]});return game},
  stop(){if(game){try{game.destroy(true)}catch(e){}game=null}},get game(){return game}};
})();
