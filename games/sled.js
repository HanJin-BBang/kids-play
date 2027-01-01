/* 콕콕 펭귄 썰매 날기 (Phaser 3)
   눈 언덕을 쭉 내려와 점프대에서 슝! 하늘에서 꾹 누르면 로켓 발사.
   물고기를 모아 출발 힘·썰매·로켓을 키우고, 깃발을 하나씩 통과해 펭귄 집까지.
   host: {speak, tone, noise, sweep, buzz, level, onStar, onDone} */
(function(){
'use strict';
const W=1280,H=720,I='#2B2D42',G=1400,KX=1400,M=10;
const B64=s=>'data:image/svg+xml;base64,'+btoa(s.replace(/[^\x00-\x7F]/g,c=>'&#'+c.codePointAt(0)+';'));
const SV=(vb,w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${b}</svg>`;
const SLED_COL=['#F2545B','#FF9F1C','#3CC47C','#3D8BFF','#A66CFF','#FFC83D'];
const shade=(h,p)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v+(p<0?v*p:(255-v)*p))));return '#'+((1<<24)|(f(n>>16)<<16)|(f((n>>8)&255)<<8)|f(n&255)).toString(16).slice(1)};
/* 같은 220x170 칸에 그려서 겹쳐 붙임 — 발 닿는 곳(121,150) */
const PENG=SV('0 0 220 170',220,170,`<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A5C8E"/><stop offset="1" stop-color="#1E2742"/></linearGradient><radialGradient id="w" cx=".6" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#DDEAF6"/></radialGradient></defs>
  <path d="M98 100 Q70 96 44 80 Q40 92 46 100 Q70 114 98 114 Z" fill="#FFC300" stroke="#C98A00" stroke-width="3"/>
  <ellipse cx="118" cy="84" rx="46" ry="50" fill="url(#b)" stroke="#161D33" stroke-width="4"/>
  <ellipse cx="136" cy="94" rx="29" ry="36" fill="url(#w)"/>
  <ellipse cx="139" cy="58" rx="25" ry="22" fill="url(#w)"/>
  <path d="M100 84 Q76 66 62 42 Q90 50 114 74 Z" fill="#26304D" stroke="#161D33" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="147" cy="55" r="8" fill="${I}"/><circle cx="150" cy="52" r="3" fill="#fff"/>
  <ellipse cx="146" cy="73" rx="8" ry="5" fill="#FF9DB8" opacity=".8"/>
  <path d="M158 61 Q176 63 184 69 Q174 76 158 74 Z" fill="#FF9F1C" stroke="#B35F00" stroke-width="3" stroke-linejoin="round"/>
  <path d="M86 46 Q92 12 126 12 Q158 14 162 44 Z" fill="#F2545B" stroke="#A92A31" stroke-width="3.5"/>
  <rect x="82" y="38" width="84" height="15" rx="7.5" fill="#fff" stroke="#C9D6E6" stroke-width="3"/>
  <circle cx="104" cy="12" r="11" fill="#fff" stroke="#C9D6E6" stroke-width="3"/>
  <path d="M92 98 Q124 110 160 98 L158 112 Q124 122 94 112 Z" fill="#FFD93D" stroke="#C98A00" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="160" cy="128" rx="16" ry="7" fill="#FF9F1C" stroke="#B35F00" stroke-width="3"/>`);
const SLED=c=>SV('0 0 220 170',220,170,`<path d="M34 152 L176 152 Q204 152 206 132 Q207 118 194 116" stroke="#8A93A8" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M60 136 L56 152 M150 136 L148 152" stroke="#8A93A8" stroke-width="7" stroke-linecap="round"/>
  <path d="M30 124 L172 124 Q194 124 196 110 Q197 100 188 98 Q180 108 166 110 L36 110 Q26 110 26 118 Q26 124 30 124 Z" fill="${c}" stroke="${shade(c,-.45)}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M40 115 L160 115" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>
  <rect x="28" y="122" width="150" height="16" rx="8" fill="${shade(c,-.18)}" stroke="${shade(c,-.45)}" stroke-width="4"/>`);
const ROCKET=SV('0 0 220 170',220,170,`<path d="M20 74 L26 70 L26 104 L20 100 Z" fill="#6B7590" stroke="#3E4660" stroke-width="3"/>
  <rect x="24" y="66" width="66" height="42" rx="21" fill="#E8EEF8" stroke="#5A6785" stroke-width="4"/>
  <rect x="46" y="66" width="12" height="42" fill="#F2545B"/><path d="M34 74 L78 74" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <path d="M52 66 L40 50 L66 66 Z M52 108 L40 124 L66 108 Z" fill="#F2545B" stroke="#A92A31" stroke-width="3" stroke-linejoin="round"/>`);
const FLAME=SV('0 0 160 70',160,70,`<defs><linearGradient id="f" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFF6B0"/><stop offset=".35" stop-color="#FFC83D"/><stop offset=".75" stop-color="#FF7A1C"/><stop offset="1" stop-color="#FF4D2E" stop-opacity="0"/></linearGradient></defs>
  <path d="M160 35 Q120 2 10 30 Q0 35 10 40 Q120 68 160 35 Z" fill="url(#f)"/><path d="M160 35 Q132 20 80 32 Q132 50 160 35 Z" fill="#fff" opacity=".8"/>`);
const FISH=(gold)=>SV('0 0 80 48',80,48,`<path d="M58 24 L78 8 L74 24 L78 40 Z" fill="${gold?'#FFB000':'#FF8A3D'}" stroke="${gold?'#A66A00':'#B34E0F'}" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="34" cy="24" rx="30" ry="19" fill="${gold?'#FFD93D':'#5AB8F5'}" stroke="${gold?'#A66A00':'#1F6FB0'}" stroke-width="3.5"/>
  <path d="M30 8 Q40 24 30 40" stroke="${gold?'#FFF3B0':'#BFE6FF'}" stroke-width="4" fill="none"/><circle cx="18" cy="20" r="5" fill="${I}"/><circle cx="16.5" cy="18.5" r="1.8" fill="#fff"/>
  <path d="M8 29 Q12 32 16 30" stroke="${I}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${gold?'<path d="M44 14 l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#fff"/>':''}`);
const TREE=SV('0 0 140 190',140,190,`<rect x="60" y="150" width="20" height="36" rx="4" fill="#A8714A" stroke="#6E4527" stroke-width="3"/>
  <path d="M70 6 L112 62 L94 62 L126 110 L102 110 L134 156 L6 156 L38 110 L14 110 L46 62 L28 62 Z" fill="#3FA35B" stroke="#1F6B36" stroke-width="4" stroke-linejoin="round"/>
  <path d="M70 6 L96 40 Q80 48 62 40 Q54 46 46 40 Z M40 96 Q60 104 74 96 Q90 104 104 96 L94 84 L48 84 Z M28 142 Q54 150 72 142 Q92 150 116 142 L104 128 L38 128 Z" fill="#fff" opacity=".95"/>`);
const HOUSE=SV('0 0 240 220',240,220,`<rect x="34" y="96" width="172" height="118" fill="#E9B27A" stroke="#8A5530" stroke-width="5"/>
  ${[0,1,2,3].map(i=>`<path d="M36 ${120+i*24} L204 ${120+i*24}" stroke="#C98A55" stroke-width="3"/>`).join('')}
  <path d="M14 104 L120 20 L226 104 Z" fill="#B3612D" stroke="#6E3614" stroke-width="5" stroke-linejoin="round"/>
  <path d="M8 106 Q40 86 120 16 Q200 86 232 106 Q210 114 190 104 Q170 116 150 104 Q130 116 110 104 Q90 116 70 104 Q50 116 30 104 Q18 112 8 106 Z" fill="#fff" stroke="#CFE2F2" stroke-width="3"/>
  <rect x="100" y="146" width="40" height="68" rx="6" fill="#8A5530" stroke="#5A3314" stroke-width="4"/><circle cx="131" cy="182" r="3.5" fill="#FFD93D"/>
  <rect x="52" y="126" width="34" height="32" rx="4" fill="#FFE9A0" stroke="#8A5530" stroke-width="4"/><rect x="154" y="126" width="34" height="32" rx="4" fill="#FFE9A0" stroke="#8A5530" stroke-width="4"/>
  <rect x="160" y="32" width="20" height="46" fill="#9E6B4A" stroke="#5A3314" stroke-width="4"/><rect x="156" y="28" width="28" height="10" rx="5" fill="#fff"/>`);
const MILL=SV('0 0 200 260',200,260,`<path d="M62 254 L74 70 L126 70 L138 254 Z" fill="#F4E3C8" stroke="#8A5530" stroke-width="5" stroke-linejoin="round"/>
  <path d="M60 76 L100 30 L140 76 Z" fill="#B3612D" stroke="#6E3614" stroke-width="5" stroke-linejoin="round"/><path d="M58 78 Q100 20 142 78 Q120 84 100 76 Q80 84 58 78 Z" fill="#fff"/>
  <rect x="86" y="196" width="28" height="58" rx="12" fill="#8A5530" stroke="#5A3314" stroke-width="4"/><circle cx="100" cy="132" r="14" fill="#BFE6FA" stroke="#8A5530" stroke-width="4"/>`);
const BLADE=SV('0 0 200 200',200,200,`${[0,90,180,270].map(a=>`<g transform="rotate(${a} 100 100)"><rect x="94" y="8" width="12" height="90" rx="4" fill="#8A5530"/><rect x="106" y="14" width="30" height="76" rx="4" fill="#fff" stroke="#8A5530" stroke-width="4"/><path d="M106 34 L136 34 M106 54 L136 54 M106 74 L136 74" stroke="#C98A55" stroke-width="3"/></g>`).join('')}<circle cx="100" cy="100" r="12" fill="#6E3614"/>`);
const IGLOO=SV('0 0 240 150',240,150,`<path d="M14 146 Q14 20 120 18 Q226 20 226 146 Z" fill="#fff" stroke="#A9CBE6" stroke-width="5"/>
  ${[0,1,2].map(i=>`<path d="M${30+i*8} ${112-i*34} Q120 ${100-i*40} ${210-i*8} ${112-i*34}" stroke="#CFE2F2" stroke-width="4" fill="none"/>`).join('')}
  <path d="M88 146 Q88 96 120 96 Q152 96 152 146 Z" fill="#5A7FA8" stroke="#A9CBE6" stroke-width="5"/>`);
const SNOWMAN=SV('0 0 120 150',120,150,`<circle cx="60" cy="108" r="38" fill="#fff" stroke="#A9CBE6" stroke-width="4"/><circle cx="60" cy="52" r="28" fill="#fff" stroke="#A9CBE6" stroke-width="4"/>
  <rect x="38" y="14" width="44" height="12" rx="4" fill="#2B2D42"/><rect x="46" y="-6" width="28" height="26" rx="4" fill="#2B2D42"/>
  <circle cx="50" cy="48" r="4" fill="${I}"/><circle cx="70" cy="48" r="4" fill="${I}"/><path d="M60 56 L82 62 L60 64 Z" fill="#FF8A3D"/>
  <path d="M40 76 Q60 86 80 76 L82 86 Q60 96 38 86 Z" fill="#3D8BFF"/><circle cx="60" cy="102" r="4" fill="${I}"/><circle cx="60" cy="118" r="4" fill="${I}"/>
  <path d="M26 96 L4 78 M94 96 L116 78" stroke="#8A5530" stroke-width="5" stroke-linecap="round"/>`);
const SPRING=SV('0 0 160 80',160,80,`<ellipse cx="80" cy="60" rx="76" ry="20" fill="#7BD3FF" stroke="#2E8FD0" stroke-width="5"/><path d="M12 58 Q80 -10 148 58 Q80 76 12 58 Z" fill="#8FE0FF" stroke="#2E8FD0" stroke-width="5"/>
  <path d="M40 38 Q64 18 92 20" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M80 52 L80 28 M70 38 L80 26 L90 38" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`);
const FLAG=(n)=>SV('0 0 150 260',150,260,`<rect x="16" y="20" width="10" height="236" rx="5" fill="#8A93A8" stroke="#5A6380" stroke-width="3"/><circle cx="21" cy="18" r="11" fill="#FFD93D" stroke="#C98A00" stroke-width="3"/>
  <path d="M26 32 Q80 20 140 36 L140 112 Q80 96 26 108 Z" fill="${['#F2545B','#FF9F1C','#3CC47C','#3D8BFF','#A66CFF'][n%5]}" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M68 54 l8 16 17 2-12 12 3 17-16-8-16 8 3-17-12-12 17-2z" fill="#fff"/>`);
const HOME=SV('0 0 320 240',320,240,`<path d="M20 236 Q20 60 160 56 Q300 60 300 236 Z" fill="#fff" stroke="#8FBCE0" stroke-width="6"/>
  ${[0,1,2,3].map(i=>`<path d="M${36+i*10} ${196-i*34} Q160 ${180-i*40} ${284-i*10} ${196-i*34}" stroke="#CFE2F2" stroke-width="5" fill="none"/>`).join('')}
  <path d="M116 236 Q116 162 160 162 Q204 162 204 236 Z" fill="#FFD66B" stroke="#C98A00" stroke-width="5"/>
  <path d="M60 60 Q160 -10 260 60" stroke="#FF8FC1" stroke-width="12" fill="none" stroke-linecap="round"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${70+i*36}" cy="${46-Math.sin(i/5*Math.PI)*34}" r="9" fill="${['#F2545B','#FFD93D','#3CC47C','#3D8BFF','#A66CFF','#FF9F1C'][i]}"/>`).join('')}`);
const BEST=SV('0 0 90 150',90,150,`<rect x="10" y="14" width="7" height="134" rx="3" fill="#8A93A8"/><path d="M17 18 L84 34 L17 52 Z" fill="#FFD93D" stroke="#C98A00" stroke-width="4" stroke-linejoin="round"/><circle cx="36" cy="35" r="7" fill="#fff"/>`);
const MTN=SV('0 0 1280 360',1280,360,`<path d="M0 360 L0 250 L120 150 L230 240 L380 90 L520 230 L640 140 L760 250 L900 80 L1050 230 L1160 150 L1280 250 L1280 360 Z" fill="#CFE6F7"/>
  <path d="M380 90 L430 140 L410 150 L390 130 L360 150 L340 134 Z M900 80 L950 128 L925 140 L905 120 L880 140 L858 124 Z M120 150 L152 178 L120 190 L96 172 Z M1160 150 L1190 176 L1160 186 L1134 172 Z" fill="#fff"/>
  <path d="M0 360 L0 300 L160 220 L300 290 L470 200 L620 290 L780 210 L940 290 L1100 220 L1280 300 L1280 360 Z" fill="#B3D6EF"/>`);
const CLOUD=SV('0 0 220 100',220,100,`<path d="M30 86 Q4 86 8 64 Q12 44 38 48 Q44 18 80 22 Q100 2 130 18 Q160 8 176 38 Q212 38 212 64 Q212 88 184 86 Z" fill="#fff" opacity=".95"/>`);
const SKY=SV('0 0 10 100',10,100,`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC8F5"/><stop offset=".6" stop-color="#C6E9FF"/><stop offset="1" stop-color="#F2FAFF"/></linearGradient></defs><rect width="10" height="100" fill="url(#s)"/>`);
const FLAKE=SV('0 0 20 20',20,20,`<circle cx="10" cy="10" r="8" fill="#fff"/>`);
const SPARK=SV('0 0 30 30',30,30,`<path d="M15 0 L18 12 L30 15 L18 18 L15 30 L12 18 L0 15 L12 12 Z" fill="#FFE066"/>`);
const PUFF=SV('0 0 40 40',40,40,`<circle cx="20" cy="20" r="18" fill="#fff" opacity=".9"/>`);
const CONF=SV('0 0 16 10',16,10,`<rect width="16" height="10" rx="2" fill="#fff"/>`);
/* 강화 카드 그림 */
const IC_RAMP=SV('0 0 160 120',160,120,`<path d="M8 110 L8 30 Q40 30 80 80 Q110 110 152 110 Z" fill="#EAF6FF" stroke="#5AA6DE" stroke-width="5" stroke-linejoin="round"/><path d="M8 30 Q40 30 80 80 Q110 110 152 110" stroke="#fff" stroke-width="8" fill="none"/>
  <path d="M40 20 Q80 24 104 62" stroke="#FF6B6B" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M86 58 L108 70 L110 44 Z" fill="#FF6B6B"/><circle cx="26" cy="22" r="12" fill="#26304D"/><circle cx="30" cy="20" r="4" fill="#fff"/>`);
const IC_ROCKET=SV('0 0 160 120',160,120,`<g transform="rotate(-20 80 60)"><path d="M30 60 Q14 46 0 60 Q14 74 30 60 Z" fill="#FF9F1C"/><rect x="26" y="40" width="96" height="40" rx="20" fill="#E8EEF8" stroke="#5A6785" stroke-width="5"/><path d="M118 44 Q150 60 118 76 Z" fill="#F2545B" stroke="#A92A31" stroke-width="4"/><circle cx="92" cy="60" r="10" fill="#7BD3FF" stroke="#5A6785" stroke-width="4"/><path d="M50 40 L36 22 L70 40 Z M50 80 L36 98 L70 80 Z" fill="#F2545B" stroke="#A92A31" stroke-width="4" stroke-linejoin="round"/></g>`);
const IC_GO=SV('0 0 120 120',120,120,`<path d="M30 60 L84 60 M62 34 L90 60 L62 86" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`);
const HAND=SV('0 0 100 120',100,120,`<path d="M40 110 Q20 96 18 74 Q16 60 26 60 Q34 60 36 72 L36 20 Q36 8 46 8 Q56 8 56 20 L56 58 Q58 50 66 50 Q74 52 74 60 Q76 54 84 56 Q92 60 90 72 L88 92 Q84 110 66 112 Z" fill="#FFE0C2" stroke="#C98A5B" stroke-width="4" stroke-linejoin="round"/>`);
/* 지형: 출발 언덕 → 점프대(KX) → 완만한 눈밭 */
function gy(x){if(x<=0)return -300;if(x<1100){const t=x/1100;return -300+700*(1-Math.cos(Math.PI*t))/2}
  if(x<KX){const u=(x-1100)/300;return 400-100*u*u}const d=x-KX;return 720+55*Math.sin(d/650)+25*Math.sin(d/210+1)+d*0.015-21}
const slope=x=>(gy(x+2)-gy(x-2))/4;
const R=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const GOALS=[500,1000,1800,3000,4500];
const UPS=[{k:'ramp',ico:'icRamp',say:'출발 힘이 세졌어요!'},{k:'sled',ico:'sled0',say:'썰매가 더 미끄러워졌어요!'},{k:'rocket',ico:'icRocket',say:'로켓 연료가 늘었어요!'}];
const COST=[8,15,25,40,60];
const LS='kp.sled1';
let host,game;
function load(){try{const o=JSON.parse(localStorage.getItem(LS));if(o&&o.up)return o}catch(e){}return {fish:0,up:{ramp:0,sled:0,rocket:0},stage:0,best:0,runs:0}}
function saveSt(o){try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
class Sled extends Phaser.Scene{
  constructor(){super('sled')}
  preload(){const L=(k,s)=>this.load.image(k,B64(s));
    L('peng',PENG);SLED_COL.forEach((c,i)=>L('sled'+i,SLED(c)));L('rocket',ROCKET);L('flame',FLAME);L('fish',FISH(0));L('gfish',FISH(1));L('tree',TREE);L('house',HOUSE);L('mill',MILL);L('blade',BLADE);
    L('igloo',IGLOO);L('snowman',SNOWMAN);L('spring',SPRING);for(let i=0;i<5;i++)L('flag'+i,FLAG(i));L('home',HOME);L('best',BEST);L('mtn',MTN);L('cloud',CLOUD);L('sky',SKY);L('flake',FLAKE);
    L('spark',SPARK);L('puff',PUFF);L('conf',CONF);L('icRamp',IC_RAMP);L('icRocket',IC_ROCKET);L('icGo',IC_GO);L('hand',HAND)}
  create(){this.st=load();this.wl=this.add.layer();this.ul=this.add.layer();
    const cam=this.cameras.main;this.ui=this.cameras.add(0,0,W,H);cam.ignore(this.ul);this.ui.ignore(this.wl);
    const w=o=>{this.wl.add(o);return o},u=o=>{this.ul.add(o);return o};this.w=w;this.u=u;
    /* 배경 */
    w(this.add.image(W/2,H/2,'sky').setDisplaySize(2600,1600).setScrollFactor(0).setDepth(-10));
    this.clouds=[0,1,2,3].map(i=>w(this.add.image(200+i*420,120+(i%2)*80,'cloud').setScrollFactor(0).setScale(.8+R(i+9)*.5).setAlpha(.9).setDepth(-9)));
    this.mtn=w(this.add.tileSprite(W/2,H/2+120,2600,360,'mtn').setScrollFactor(0).setDepth(-8));
    this.gfx=w(this.add.graphics().setDepth(-5));
    /* 출발대 */
    w(this.add.image(-170,-300,'igloo').setOrigin(.5,1).setScale(.9).setDepth(-4));
    this.flags=GOALS.map((g,i)=>{const x=KX+g*M,img=w(this.add.image(x,gy(x)+6,i===GOALS.length-1?'home':'flag'+i).setOrigin(i===GOALS.length-1?.5:.12,1).setScale(i===GOALS.length-1?1.2:1).setDepth(-2.5));return img});
    this.bestF=w(this.add.image(0,0,'best').setOrigin(.12,1).setVisible(false).setDepth(-2.5));
    this.defs=this.makeDefs();this.act=[];
    /* 펭귄 */
    this.pc=w(this.add.container(60,gy(60)).setDepth(5));
    this.flame=this.add.image(-98,-63,'flame').setOrigin(1,.5).setScale(.9).setVisible(false);
    this.rk=this.add.image(0,0,'rocket').setOrigin(121/220,150/170);
    this.pg=this.add.image(0,0,'peng').setOrigin(121/220,150/170);
    this.sl=this.add.image(0,0,'sled0').setOrigin(121/220,150/170);
    this.pc.add([this.flame,this.rk,this.pg,this.sl]);this.pc.setScale(.95);
    /* 효과 */
    this.trail=w(this.add.particles(0,0,'puff',{speed:{min:30,max:120},angle:{min:160,max:220},scale:{start:.6,end:0},lifespan:500,frequency:30,emitting:false}).setDepth(6));
    this.fire=w(this.add.particles(0,0,'spark',{speed:{min:60,max:200},angle:{min:160,max:200},scale:{start:.9,end:0},lifespan:420,frequency:25,tint:[0xFFE066,0xFF9F1C,0xFF6B3D],emitting:false}).setDepth(6));
    this.burst=w(this.add.particles(0,0,'puff',{speed:{min:100,max:380},angle:{min:190,max:350},scale:{start:.9,end:0},lifespan:700,gravityY:600,emitting:false}).setDepth(6));
    this.sparkE=w(this.add.particles(0,0,'spark',{speed:{min:80,max:260},scale:{start:1,end:0},lifespan:600,emitting:false}).setDepth(6));
    this.snow=u(this.add.particles(0,-20,'flake',{x:{min:0,max:W},speedY:{min:40,max:110},speedX:{min:-30,max:10},scale:{min:.2,max:.6},alpha:{min:.5,max:.95},lifespan:9000,frequency:160}));
    this.conf=u(this.add.particles(0,0,'conf',{speed:{min:250,max:600},angle:{min:220,max:320},gravityY:700,rotate:{min:0,max:360},lifespan:2200,scale:{min:.7,max:1.3},tint:[0xF2545B,0xFFD93D,0x3CC47C,0x3D8BFF,0xFF8FC1],emitting:false}));
    this.speedE=u(this.add.particles(W+20,0,'puff',{y:{min:60,max:H-60},speedX:{min:-2600,max:-1800},scaleX:{min:1.6,max:3},scaleY:.06,alpha:.7,lifespan:700,frequency:40,emitting:false}));
    this.buildUI();
    this.input.on('pointerdown',()=>{this.hold=true});this.input.on('pointerup',()=>{this.hold=false});this.input.on('pointerupoutside',()=>{this.hold=false});
    this.toShop(true)}
  makeDefs(){const D=[],end=KX+GOALS[GOALS.length-1]*M+4000;
    for(let i=0,x=-250;x<end;i++){x+=260+R(i)*260;if(x>1350&&x<1700)continue;if(x>KX-30&&x<KX+60)continue;D.push({t:'tree',x,s:.6+R(i+50)*.55})}
    for(let i=0,x=2600;x<end;i++,x+=2300+R(i+3)*900)D.push({t:['house','mill','igloo'][i%3],x});
    const obs=[];for(let i=0,x=4200;x<end;i++,x+=2400+R(i+7)*1400){obs.push(x);D.push({t:'snowman',x})}
    for(let i=0,x=5600;x<end;i++,x+=2900+R(i+11)*1500){if(obs.some(o=>Math.abs(o-x)<400))x+=600;D.push({t:'spring',x})}
    for(let i=0,x=1900;x<end;i++,x+=650+R(i+13)*500){const base=gy(x)-(110+R(i+17)*(i<3?200:420)),gold=i%6===5;
      for(let j=0;j<5;j++)D.push({t:(gold&&j===2)?'gfish':'fish',x:x+j*72,y:base-Math.sin(j/4*Math.PI)*60})}
    return D.sort((a,b)=>a.x-b.x)}
  spawn(l,r){for(const d of this.defs){if(d.x<l-300||d.x>r+300||d.o||d.gone)continue;let o;
      if(d.t==='tree'){o=this.add.image(d.x,gy(d.x)+14,'tree').setOrigin(.5,1).setScale(d.s)}
      else if(d.t==='house'||d.t==='igloo'){o=this.add.image(d.x,gy(d.x)+12,d.t).setOrigin(.5,1).setScale(.9)}
      else if(d.t==='mill'){o=this.add.container(d.x,gy(d.x)+12);const m=this.add.image(0,0,'mill').setOrigin(.5,1),b=this.add.image(0,-190,'blade').setScale(1.1);o.add([m,b]);this.tweens.add({targets:b,angle:360,duration:5000,repeat:-1})}
      else if(d.t==='snowman'){o=this.add.image(d.x,gy(d.x)+10,'snowman').setOrigin(.5,1)}
      else if(d.t==='spring'){o=this.add.image(d.x,gy(d.x)+14,'spring').setOrigin(.5,1);this.tweens.add({targets:o,scaleY:.9,duration:500,yoyo:true,repeat:-1,ease:'Sine.inOut'})}
      else{o=this.add.image(d.x,d.y,d.t).setScale(d.t==='gfish'?1.15:.85);this.tweens.add({targets:o,y:d.y-10,duration:700+R(d.x)*300,yoyo:true,repeat:-1,ease:'Sine.inOut'})}
      o.setDepth(d.t==='tree'?-3:(d.t==='house'||d.t==='igloo'||d.t==='mill')?-4:-2);this.w(o);
      d.o=o;this.act.push(d)}
    this.act=this.act.filter(d=>{if(d.x<l-700&&d.o){d.o.destroy();d.o=null;return false}return !!d.o})}
  clearWorld(){this.defs.forEach(d=>{if(d.o){d.o.destroy();d.o=null}d.gone=false;d.hit=false});this.act=[]}
  drawGround(l,r){const g=this.gfx;g.clear();const st=16,x0=Math.floor(l/st)*st-st,x1=r+st;
    g.fillStyle(0xEAF6FF,1);g.beginPath();g.moveTo(x0,gy(x0));for(let x=x0;x<=x1;x+=st){if(x-st<KX&&x>=KX){g.lineTo(KX,gy(KX-1));g.lineTo(KX,gy(KX))}g.lineTo(x,gy(x))}g.lineTo(x1,3000);g.lineTo(x0,3000);g.closePath();g.fillPath();
    g.fillStyle(0xD3E9F8,1);g.beginPath();g.moveTo(x0,gy(x0)+60);for(let x=x0;x<=x1;x+=st){if(x-st<KX&&x>=KX){g.lineTo(KX,gy(KX-1)+60);g.lineTo(KX,gy(KX)+60)}g.lineTo(x,gy(x)+60)}g.lineTo(x1,3000);g.lineTo(x0,3000);g.closePath();g.fillPath();
    g.lineStyle(14,0xFFFFFF,1);g.beginPath();g.moveTo(x0,gy(x0)+4);for(let x=x0;x<=x1;x+=st){if(x>=KX&&x-st<KX){g.strokePath();g.beginPath();g.moveTo(KX,gy(KX)+4)}if(x<KX||x-st>=KX)g.lineTo(x,gy(x)+4)}g.strokePath();
    if(l<KX+200&&r>900){/* 나무 점프대 */g.fillStyle(0xC98A55,1);g.lineStyle(5,0x6E4527,1);for(let x=1130;x<=KX;x+=54){const y=gy(x);g.fillRect(x-6,y+8,12,gy(KX+30)-y);g.strokeRect(x-6,y+8,12,gy(KX+30)-y)}
      g.lineStyle(12,0xB3612D,1);g.beginPath();g.moveTo(1100,gy(1100)+10);for(let x=1100;x<=KX;x+=10)g.lineTo(x,gy(x)+10);g.strokePath();
      g.fillStyle(0xF2545B,1);g.fillTriangle(KX-4,gy(KX-4)-70,KX-4,gy(KX-4)-40,KX+40,gy(KX-4)-55);g.lineStyle(5,0x8A93A8,1);g.lineBetween(KX-4,gy(KX-4),KX-4,gy(KX-4)-72)}}
  /* ---------- UI ---------- */
  T(x,y,s,sz,col,st){return this.u(this.add.text(x,y,s,{fontFamily:'sans-serif',fontSize:sz+'px',fontStyle:'900',color:col||'#fff',stroke:st||I,strokeThickness:Math.max(4,sz/7)}).setOrigin(.5))}
  buildUI(){const u=this.u;
    this.fishBox=u(this.add.container(92,58));const fb=this.add.graphics();fb.fillStyle(0xffffff,.92);fb.fillRoundedRect(-70,-32,170,64,32);fb.lineStyle(5,0x5AB8F5);fb.strokeRoundedRect(-70,-32,170,64,32);
    this.fishTx=this.add.text(36,0,'0',{fontFamily:'sans-serif',fontSize:'38px',fontStyle:'900',color:I}).setOrigin(.5);this.fishBox.add([fb,this.add.image(-32,0,'fish').setScale(.8),this.fishTx]);
    /* 깃발 길 */
    this.road=u(this.add.container(W/2,58));const rg=this.add.graphics();this.road.add(rg);this.roadG=rg;
    this.roadPen=this.add.image(0,0,'peng').setScale(.34).setOrigin(.5,.8);this.roadFl=GOALS.map((g,i)=>this.add.image(0,0,i===GOALS.length-1?'home':'flag'+i).setScale(i===GOALS.length-1?.2:.24).setOrigin(i===GOALS.length-1?.5:.12,.92));
    this.road.add([...this.roadFl,this.roadPen]);
    this.distTx=this.T(W/2,132,'',64,'#fff').setVisible(false);
    /* 연료 */
    this.fuelBox=u(this.add.container(40,H-60).setVisible(false));const fg=this.add.graphics();this.fuelG=fg;this.fuelBox.add([fg,this.add.image(40,0,'icRocket').setScale(.55)]);
    this.handI=u(this.add.image(W-170,H-150,'hand').setVisible(false));this.handTx=this.T(W-170,H-58,'꾹!',44,'#FFD93D').setVisible(false);
    this.tweens.add({targets:this.handI,scale:.82,duration:380,yoyo:true,repeat:-1});
    /* 가게 */
    this.shop=u(this.add.container(0,0));this.cards=UPS.map((U,i)=>{const c=this.add.container(230+i*250,592),bg=this.add.graphics();
      const ic=this.add.image(0,-28,U.ico).setScale(U.k==='sled'?.55:.8);if(U.k==='sled')ic.setOrigin(.5,.62);const dots=this.add.graphics(),pr=this.add.container(0,52);
      c.add([bg,ic,dots,pr]);c.bg=bg;c.dots=dots;c.pr=pr;c.ic=ic;c.U=U;c.setSize(220,180);c.setInteractive({useHandCursor:true});
      c.on('pointerdown',(p,lx,ly,e)=>{e&&e.stopPropagation&&e.stopPropagation();this.buy(c)});this.shop.add(c);return c});
    const go=this.add.container(1080,584),gb=this.add.graphics();gb.fillStyle(0x1F9A52);gb.fillCircle(0,10,104);gb.fillStyle(0x3CC47C);gb.fillCircle(0,0,100);gb.fillStyle(0xffffff,.3);gb.fillEllipse(-20,-46,110,40);gb.lineStyle(7,0x146B38);gb.strokeCircle(0,0,100);
    go.add([gb,this.add.image(0,-14,'icGo').setScale(1.05),this.add.text(0,52,'출발!',{fontFamily:'sans-serif',fontSize:'36px',fontStyle:'900',color:'#fff',stroke:'#146B38',strokeThickness:7}).setOrigin(.5)]);
    go.setSize(210,210);go.setInteractive({useHandCursor:true});go.on('pointerdown',()=>this.launch());this.goBtn=go;this.shop.add(go);
    this.tweens.add({targets:go,scale:1.07,duration:520,yoyo:true,repeat:-1,ease:'Sine.inOut'})}
  drawRoad(cur){const g=this.roadG,L=-300,Rr=300,max=GOALS[GOALS.length-1],X=m=>L+(Rr-L)*Math.min(1,m/max);g.clear();
    g.fillStyle(0xffffff,.9);g.fillRoundedRect(L-30,-22,Rr-L+70,44,22);g.fillStyle(0xCFE6F7);g.fillRoundedRect(L,-8,Rr-L,16,8);
    g.fillStyle(0x5AB8F5);g.fillRoundedRect(L,-8,Math.max(16,X(Math.max(cur,this.st.best))-L),16,8);
    this.roadFl.forEach((f,i)=>{f.x=X(GOALS[i]);f.y=4;f.setAlpha(i<this.st.stage?.55:1)});this.roadPen.x=X(cur);this.roadPen.y=4}
  refreshShop(){this.fishTx.setText(this.st.fish);this.sl.setTexture('sled'+Math.min(5,this.st.up.sled));this.rk.setScale(.85+this.st.up.rocket*.07);
    this.cards.forEach(c=>{const L=this.st.up[c.U.k],max=L>=5,cost=COST[L],ok=!max&&this.st.fish>=cost;c.bg.clear();
      c.bg.fillStyle(0x000000,.12);c.bg.fillRoundedRect(-106,-84,212,180,30);c.bg.fillStyle(ok?0xFFFFFF:0xF1F5FA);c.bg.fillRoundedRect(-110,-92,220,180,30);c.bg.lineStyle(6,ok?0xFFC83D:0xC9D6E6);c.bg.strokeRoundedRect(-110,-92,220,180,30);
      if(c.U.k==='sled')c.ic.setTexture('sled'+Math.min(5,L));
      c.dots.clear();for(let i=0;i<5;i++){c.dots.fillStyle(i<L?0xFFC83D:0xDDE6F0);c.dots.fillCircle(-52+i*26,22,10)}
      c.pr.removeAll(true);if(max){c.pr.add(this.add.text(0,8,'최고!',{fontFamily:'sans-serif',fontSize:'30px',fontStyle:'900',color:'#FF6B6B'}).setOrigin(.5))}
      else{const pill=this.add.graphics();pill.fillStyle(ok?0xFFC83D:0xC9D6E6);pill.fillRoundedRect(-62,-10,124,40,20);c.pr.add([pill,this.add.image(-30,10,'fish').setScale(.55),this.add.text(22,10,String(cost),{fontFamily:'sans-serif',fontSize:'28px',fontStyle:'900',color:ok?I:'#7A8499'}).setOrigin(.5)])}
      c.setAlpha(max?.85:ok?1:.7);c.ok=ok;
      this.tweens.killTweensOf(c.ic);c.ic.y=-28;if(ok)this.tweens.add({targets:c.ic,y:-38,duration:420,yoyo:true,repeat:-1,ease:'Sine.inOut'})});
    this.drawRoad(0)}
  buy(c){if(this.state!=='shop')return;const L=this.st.up[c.U.k];
    if(L>=5){host.speak('이건 벌써 최고예요!');host.tone(500,.1);return}
    if(this.st.fish<COST[L]){host.speak('물고기가 더 필요해요. 출발해서 물고기를 모아요!');host.tone(300,.12);this.tweens.add({targets:c,x:c.x+12,duration:60,yoyo:true,repeat:3});return}
    this.st.fish-=COST[L];this.st.up[c.U.k]++;saveSt(this.st);host.tone(660,.08);host.tone(880,.08,.09);host.tone(1180,.14,.18);host.buzz&&host.buzz(20);
    for(let i=0;i<6;i++){const f=this.u(this.add.image(92,58,'fish').setScale(.6));this.tweens.add({targets:f,x:c.x,y:c.y-30,scale:.3,delay:i*60,duration:420,ease:'Quad.in',onComplete:()=>f.destroy()})}
    this.time.delayedCall(450,()=>{this.tweens.add({targets:c,scale:1.15,duration:140,yoyo:true});this.conf.explode(30,c.x,c.y-40);host.speak(c.U.say);this.refreshShop();
      this.tweens.add({targets:this.pc,scaleX:1.1,scaleY:.86,duration:120,yoyo:true})})}
  /* ---------- 상태 ---------- */
  toShop(first){this.state='shop';this.clearWorld();this.hold=false;this.x=60;this.y=gy(60);this.sp=0;this.vx=0;this.vy=0;this.pc.setPosition(this.x,this.y).setRotation(0).setScale(.95);this.flame.setVisible(false);
    this.trail.emitting=false;this.fire.emitting=false;this.speedE.emitting=false;
    this.shop.setVisible(true);this.distTx.setVisible(false);this.fuelBox.setVisible(false);this.handI.setVisible(false);this.handTx.setVisible(false);
    if(this.res){this.res.destroy();this.res=null}this.refreshShop();const cam=this.cameras.main;cam.setZoom(.78);cam.centerOn(560,-60);this.cz=.78;
    if(this.st.best>0){const bx=KX+this.st.best*M;this.bestF.setPosition(bx,gy(bx)+4).setVisible(true)}
    this.idle&&this.idle.stop();this.idle=this.tweens.add({targets:this.pg,y:-5,duration:450,yoyo:true,repeat:-1,ease:'Sine.inOut'});
    host.speak(first?(this.st.runs?'펭귄 썰매! 물고기로 썰매를 키우고, 초록 버튼을 누르면 출발!':'펭귄 썰매! 초록 버튼을 누르면 출발! 하늘에서 꾹 누르면 로켓이 나가요'):(this.cards.some(c=>c.ok)?'물고기로 썰매를 키워 볼까? 반짝이는 카드를 콕!':'다시 출발해 볼까?'))}
  launch(){if(this.state!=='shop')return;this.state='count';this.shop.setVisible(false);this.idle&&this.idle.stop();this.pg.y=0;
    const U=this.st.up;this.mu=.085*(1-U.sled*.15);this.kd=.00006*(1-U.sled*.12);this.rampA=260*U.ramp;this.fuelMax=.9+U.rocket*.75;this.fuel=this.fuelMax;this.rocketA=1+U.rocket*.1;
    this.got=0;this.passed=this.st.stage;this.hintDone=false;this.airOnce=false;this.maxM=0;
    host.speak('하나, 둘, 셋, 출발!');host.tone(520,.12);host.tone(520,.12,.45);host.tone(520,.12,.9);host.tone(880,.3,1.35);
    this.tweens.add({targets:this.pc,x:20,duration:400,yoyo:true,repeat:1,ease:'Sine.inOut'});
    this.time.delayedCall(1400,()=>{this.state='ground';this.sp=320;this.distTx.setVisible(true);this.fuelBox.setVisible(true);this.lastSnd=0;host.sweep(300,700,.35,0,.12,'triangle')})}
  physics(dt){const boost=this.hold&&this.fuel>0&&(this.state==='air'||this.state==='ground')&&this.x>KX-200;
    if(boost){this.fuel=Math.max(0,this.fuel-dt)}
    if(this.state==='ground'){const s=slope(this.x),c=1/Math.sqrt(1+s*s),sn=s*c;
      let a=G*sn-this.mu*G*c-this.kd*this.sp*this.sp+(this.x<KX?this.rampA:0)+(boost?320*this.rocketA:0);
      this.sp+=a*dt;const px=this.x;this.x+=Math.max(0,this.sp)*c*dt;
      if(px<KX&&this.x>=KX){const s0=slope(KX-4),c0=1/Math.sqrt(1+s0*s0);this.vx=this.sp*c0;this.vy=this.sp*s0*c0;this.y=gy(KX-1);this.state='air';this.onJump(true);return boost}
      this.y=gy(this.x);this.ang=Math.atan(s);
      this.checkSpring();this.checkSnowman();
      if(this.sp<22&&this.x>KX)this.finish()}
    else if(this.state==='air'){this.vy+=G*dt;this.vx-=this.vx*.035*dt;if(boost){this.vx+=430*this.rocketA*dt;this.vy-=G*1.22*dt;if(this.vy<-950)this.vy=-950}
      this.x+=this.vx*dt;this.y+=this.vy*dt;const tgt=Phaser.Math.Clamp(Math.atan2(this.vy,this.vx),-.6,.6);this.ang+=(tgt-this.ang)*Math.min(1,dt*6);
      const g0=gy(this.x);if(this.y>=g0&&this.x>KX){const s=slope(this.x),c=1/Math.sqrt(1+s*s),imp=(this.vy-this.vx*s)*c;this.sp=Math.max(0,(this.vx+this.vy*s)*c*.9);this.y=g0;this.state='ground';this.onLand(imp)}
      else if(this.y>=g0-40)this.checkSnowman()}
    return boost}
  onJump(big){host.sweep(400,1100,.3,0,.14,'triangle');host.buzz&&host.buzz(15);if(big)host.speak(this.st.runs<3?'슝~! 꾹 누르면 로켓!':['슝~!','날아라!','높이높이!'][Math.floor(Math.random()*3)])}
  onLand(imp){this.burst.explode(Math.min(22,6+imp/60|0),this.x,this.y);host.noise(.25,700,'lowpass',Math.min(.5,.15+imp/3000));host.buzz&&host.buzz(imp>700?[30,20,30]:15);
    this.tweens.add({targets:this.pc,scaleX:1.08,scaleY:.82,duration:110,yoyo:true});if(imp>900&&Math.random()<.6)host.speak('쿵! 눈밭에 착지!')}
  checkSpring(){for(const d of this.act){if(d.t!=='spring'||d.hit||Math.abs(d.x-this.x)>60)continue;d.hit=true;
      this.state='air';this.vx=this.sp;this.vy=-(760+this.sp*.35);this.y-=4;host.sweep(300,1200,.35,0,.16,'sine');host.speak('통통! 점프!');this.sparkE.explode(14,d.x,d.o.y-40);
      this.tweens.add({targets:d.o,scaleY:.5,duration:90,yoyo:true});return}}
  checkSnowman(){for(const d of this.act){if(d.t!=='snowman'||d.hit||Math.abs(d.x-this.x)>46)continue;d.hit=true;
      if(this.state==='ground')this.sp*=.72;else this.vx*=.8;this.burst.explode(24,d.x,d.o.y-70);host.noise(.3,1200,'bandpass',.4);host.speak(['펑! 눈사람이다!','앗, 눈사람!','펑!'][Math.floor(Math.random()*3)]);
      const o=d.o;this.tweens.add({targets:o,y:o.y-120,x:o.x+160,angle:220,alpha:0,duration:700,ease:'Quad.out',onComplete:()=>{o.setVisible(false)}});return}}
  collect(){for(const d of this.act){if(d.gone||(d.t!=='fish'&&d.t!=='gfish'))continue;if(Math.abs(d.x-this.x)>90||Math.abs(d.y-(this.y-60))>95)continue;
      d.gone=true;const v=d.t==='gfish'?5:1;this.got+=v;const o=d.o;this.tweens.killTweensOf(o);d.o=null;
      host.tone(760+Math.min(this.got,20)*30,.07,0,.12);if(v>1){host.speak('황금 물고기!');this.sparkE.explode(18,o.x,o.y)}
      this.tweens.add({targets:o,y:o.y-60,scale:1.4,alpha:0,duration:300,onComplete:()=>o.destroy()});
      const f=this.u(this.add.image(W/2,H/2,'fish').setScale(.5));this.tweens.add({targets:f,x:92,y:58,duration:500,ease:'Quad.in',onComplete:()=>{f.destroy();this.fishTx.setText(this.st.fish+this.got);this.tweens.add({targets:this.fishBox,scale:1.15,duration:80,yoyo:true})}})}}
  passGoals(m){while(this.passed<GOALS.length&&m>=GOALS[this.passed]){const i=this.passed++;const f=this.flags[i];
      this.tweens.add({targets:f,scale:f.scale*1.25,duration:200,yoyo:true});this.conf.explode(60,W/2,H*.35);this.sparkE.explode(30,f.x,f.y-150);
      host.tone(880,.1);host.tone(1100,.1,.1);host.tone(1320,.25,.2);host.buzz&&host.buzz([20,40,20]);
      host.speak(i===GOALS.length-1?'와아! 펭귄 집에 도착했어요!':['첫 번째 깃발 통과!','두 번째 깃발 통과!','세 번째 깃발 통과!','네 번째 깃발! 이제 집이 보여요!'][i]);host.onStar&&host.onStar()}}
  finish(){if(this.state==='end')return;this.state='end';this.trail.emitting=false;this.fire.emitting=false;this.flame.setVisible(false);this.speedE.emitting=false;this.hold=false;
    const m=Math.max(0,Math.round((this.x-KX)/M)),earn=this.got+Math.floor(m/20),nb=m>this.st.best,newStage=this.passed>this.st.stage;
    this.st.fish+=earn;this.st.best=Math.max(this.st.best,m);this.st.stage=this.passed;this.st.runs++;saveSt(this.st);this.fishTx.setText(this.st.fish);
    this.handI.setVisible(false);this.handTx.setVisible(false);
    this.time.delayedCall(600,()=>{const r=this.u(this.add.container(W/2,H/2+10));this.res=r;const bg=this.add.graphics();bg.fillStyle(0x000000,.18);bg.fillRoundedRect(-300,-176,600,372,44);bg.fillStyle(0xffffff);bg.fillRoundedRect(-300,-186,600,372,44);bg.lineStyle(7,0x5AB8F5);bg.strokeRoundedRect(-300,-186,600,372,44);
      const pen=this.add.image(-190,-40,'peng').setScale(1.1),tx=this.add.text(70,-96,'0 m',{fontFamily:'sans-serif',fontSize:'80px',fontStyle:'900',color:'#3D8BFF',stroke:'#fff',strokeThickness:8}).setOrigin(.5);
      const fi=this.add.image(0,20,'fish').setScale(1),ft=this.add.text(90,20,'+0',{fontFamily:'sans-serif',fontSize:'56px',fontStyle:'900',color:'#FF8A3D'}).setOrigin(.5);
      const ok=this.add.container(0,124),ob=this.add.graphics();ob.fillStyle(0x3CC47C);ob.fillRoundedRect(-120,-38,240,76,38);ob.lineStyle(6,0x146B38);ob.strokeRoundedRect(-120,-38,240,76,38);
      ok.add([ob,this.add.text(0,0,'좋아요!',{fontFamily:'sans-serif',fontSize:'38px',fontStyle:'900',color:'#fff',stroke:'#146B38',strokeThickness:6}).setOrigin(.5)]);ok.setSize(240,76).setInteractive({useHandCursor:true});
      r.add([bg,pen,tx,fi,ft,ok]);if(nb&&this.st.runs>1){const rb=this.add.text(70,-176,'최고 기록!',{fontFamily:'sans-serif',fontSize:'34px',fontStyle:'900',color:'#fff',backgroundColor:'#FF6B6B',padding:{x:16,y:6}}).setOrigin(.5).setAngle(-4);r.add(rb);this.tweens.add({targets:rb,scale:1.1,duration:400,yoyo:true,repeat:-1})}
      r.setScale(.3);this.tweens.add({targets:r,scale:1,duration:380,ease:'Back.out'});this.tweens.add({targets:pen,angle:10,duration:300,yoyo:true,repeat:-1});
      const cnt={m:0,f:0};this.tweens.add({targets:cnt,m,f:earn,duration:900,onUpdate:()=>{tx.setText(Math.round(cnt.m)+' m');ft.setText('+'+Math.round(cnt.f))}});
      host.speak(`${m}미터 날아갔어요! 물고기 ${earn}마리!${nb&&this.st.runs>1?' 최고 기록이에요!':''}`);if(nb)this.conf.explode(40,W/2,H*.3);
      let can=false;this.time.delayedCall(900,()=>can=true);ok.on('pointerdown',()=>{if(!can)return;host.tone(600,.08);
        if(newStage&&this.st.stage>=GOALS.length){host.onDone&&host.onDone('펭귄 집 도착! 썰매 왕!',true);return}this.toShop(false)})})}
  update(t,dms){const dt=Math.min(dms/1000,.034),cam=this.cameras.main;
    this.mtn.tilePositionX=cam.scrollX*.12;this.mtn.y=H/2+150-(cam.scrollY+cam.height/2)*.04;this.clouds.forEach((c,i)=>{c.x=((200+i*420-cam.scrollX*.05-t*.01*(i+1))%1900+1900)%1900-300});
    if(this.state==='ground'||this.state==='air'){let boost=false;for(let k=0;k<2;k++)boost=this.physics(dt/2)||boost;
      if(this.state==='ground'||this.state==='air'||this.state==='end'){this.pc.setPosition(this.x,this.y);this.pc.rotation=this.ang||0}
      this.collect();const m=Math.max(0,Math.round((this.x-KX)/M));if(this.x>KX){this.distTx.setText(m+' m');this.passGoals(m)}
      this.flame.setVisible(boost);if(boost){this.flame.scaleX=.8+Math.random()*.4;const a=this.pc.rotation,ox=-150*.95,oy=-63*.95;this.fire.setPosition(this.x+ox*Math.cos(a)-oy*Math.sin(a),this.y+ox*Math.sin(a)+oy*Math.cos(a));if(t-(this.lastRk||0)>140){this.lastRk=t;host.noise(.16,900,'bandpass',.22)}}
      this.fire.emitting=boost;this.trail.emitting=this.state==='ground'&&this.sp>200;this.trail.setPosition(this.x-60,this.y);
      if(this.state==='ground'&&this.sp>300&&t-(this.lastSnd||0)>260){this.lastSnd=t;host.noise(.22,3200,'bandpass',.06)}
      const spd=this.state==='air'?Math.hypot(this.vx,this.vy):this.sp;this.speedE.emitting=spd>1300;
      if(this.state==='air'&&!this.hintDone&&this.fuel>0&&this.x>KX+80&&this.st.runs<4){this.hintDone=true;this.handI.setVisible(true);this.handTx.setVisible(true);this.time.delayedCall(2500,()=>{this.handI.setVisible(false);this.handTx.setVisible(false)})}
      if(this.hold&&this.handI.visible){this.handI.setVisible(false);this.handTx.setVisible(false)}
      this.drawRoad(m);this.drawFuel()}
    else if(this.state==='count'){this.pc.setPosition(this.pc.x,gy(this.pc.x))}
    /* 카메라 */
    if(this.state!=='shop'){const px=this.x,gr=gy(px+300),hgt=Math.max(0,gy(px)-this.y);
      const z=Phaser.Math.Clamp(1-(hgt-120)/1400,.55,1)*(this.x<KX?.9:1);this.cz+=(z-this.cz)*Math.min(1,dt*2.5);cam.setZoom(this.cz);
      const cx=px+300/this.cz,cy=Math.min(this.y,gr)-60+Math.max(0,(gr-this.y))*.35;const mx=cam.midPoint.x,my=cam.midPoint.y;
      cam.centerOn(mx+(cx-mx)*Math.min(1,dt*5),my+(cy-my)*Math.min(1,dt*4))}
    const vl=cam.worldView;this.drawGround(vl.x-80,vl.right+80);this.spawn(vl.x,vl.right)}
  drawFuel(){const g=this.fuelG,w=230,f=this.fuel/this.fuelMax;g.clear();g.fillStyle(0xffffff,.9);g.fillRoundedRect(0,-26,w+110,52,26);g.fillStyle(0xE3EAF3);g.fillRoundedRect(86,-12,w,24,12);
    if(f>0){g.fillStyle(f>.3?0xFF9F1C:0xF2545B);g.fillRoundedRect(86,-12,Math.max(24,w*f),24,12)}}
}
window.SledGame={start(parent,h){host=h;if(game){game.destroy(true);game=null}
    game=new Phaser.Game({type:Phaser.AUTO,parent,width:W,height:H,backgroundColor:'#C6E9FF',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},input:{activePointers:3},banner:false,scene:[Sled]});return game},
  stop(){if(game){try{game.destroy(true)}catch(e){}game=null}},get game(){return game}};
})();
