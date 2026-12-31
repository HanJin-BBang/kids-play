/* 콕콕 공통 그림: 동글동글 귀여운 자동차·손 (모든 엔진 놀이가 함께 씀) */
(function(){
'use strict';
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=amt<0?0:255,p=Math.abs(amt);r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
/* 모양: 몸통(아래 둥근 몸) + 지붕(동그란 유리 방울) — 820×340, 바퀴 중심 y=286 */
const K={
  sedan:{body:'M96 244 C92 196 128 176 196 172 L236 170 C262 104 322 74 400 72 L468 72 C548 74 600 112 630 170 L676 174 C744 180 776 212 776 250 C776 282 756 298 720 298 L140 298 C108 298 98 278 96 244 Z',
    win:[['M276 168 C296 120 336 98 392 96 L428 96 L428 168 Z'],['M450 96 L470 96 C528 98 568 126 590 168 L450 168 Z']],wh:[226,616],lamp:[756,214],tail:[106,216]},
  sports:{body:'M70 252 C68 214 104 200 170 194 L280 186 C330 134 400 112 470 112 L520 114 C590 120 640 150 680 190 L730 198 C778 206 794 228 794 256 C794 284 776 298 740 298 L120 298 C86 298 72 282 70 252 Z',
    win:[['M318 186 C354 148 404 132 460 132 L500 132 C552 136 590 156 618 186 Z']],wh:[206,640],lamp:[778,232],tail:[80,232]},
  bus:{body:'M70 270 L70 120 C70 82 100 62 140 62 L680 62 C734 62 764 92 768 140 L776 262 C778 290 758 300 728 300 L110 300 C84 300 70 290 70 270 Z',
    win:[['M108 94 C108 86 114 82 122 82 L190 82 C198 82 202 88 202 94 L202 160 L108 160 Z'],['M222 82 L314 82 L314 160 L222 160 Z'],['M334 82 L426 82 L426 160 L334 160 Z'],['M446 82 L538 82 L538 160 L446 160 Z'],['M600 82 L690 82 C716 84 732 104 736 160 L600 160 Z']],wh:[196,616],lamp:[756,232],tail:[78,230]},
  van:{body:'M70 270 L70 132 C70 96 96 76 132 76 L520 76 C574 76 610 104 636 150 L706 166 C756 178 778 206 778 248 C778 282 758 300 722 300 L110 300 C84 300 70 290 70 270 Z',
    win:[['M540 96 C574 98 598 118 616 156 L540 156 Z'],['M110 100 L220 100 L220 156 L110 156 Z']],wh:[200,630],lamp:[760,224],tail:[78,220]},
  truck:{body:'M60 272 L60 104 C60 88 72 80 88 80 L452 80 C468 80 478 90 478 106 L478 278 L496 278 L496 156 C496 138 508 128 526 128 L602 128 C640 128 664 148 680 184 L736 194 C772 202 784 224 784 252 C784 284 766 300 730 300 L96 300 C74 300 60 290 60 272 Z',
    win:[['M524 148 L596 148 C622 150 638 164 650 192 L524 192 Z']],wh:[170,390,650],lamp:[766,236],tail:[66,226]}};
const KINDS={sedan:['sedan','#F2545B'],blue:['sedan','#4D8DF0'],pink:['sedan','#FF8FC1'],sports:['sports','#FFB020'],green:['sports','#4CC38A'],bus:['bus','#FFC93D'],van:['van','#9B6BE0'],truck:['truck','#FF8C42'],
  taxi:['sedan','#FFD23F',{taxi:1}],police:['sedan','#FFFFFF',{police:1}],fire:['truck','#EF3B4A',{fire:1}],amb:['van','#FFFFFF',{amb:1}]};
function vehicle(key,opt){const [kind,col,ex]=KINDS[key]||KINDS.sedan,s=K[kind],o=Object.assign({},ex,opt),line=shade(col,-.55),lite=shade(col,.5),dark=shade(col,-.18);
  const out=col==='#FFFFFF'?'#5A6378':line;
  const extra=o.police?`<path d="M100 236 L774 236 L776 262 C776 284 758 298 720 298 L140 298 C112 298 100 284 100 262 Z" fill="#3A4A78"/><rect x="380" y="46" width="120" height="30" rx="14" fill="#4D8DF0" stroke="${out}" stroke-width="5"/><rect x="380" y="46" width="60" height="30" rx="14" fill="#F2545B" stroke="${out}" stroke-width="5"/><circle cx="560" cy="210" r="22" fill="#FFD93D" stroke="${out}" stroke-width="4"/><path d="M560 196 L565 206 L576 207 L568 214 L570 225 L560 219 L550 225 L552 214 L544 207 L555 206 Z" fill="#fff"/>`
    :o.taxi?`<rect x="380" y="44" width="100" height="32" rx="12" fill="#2B2D42"/><text x="430" y="68" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="900" fill="#FFD23F">TAXI</text>${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${150+i*70}" y="222" width="35" height="18" fill="${i%2?'#2B2D42':'#fff'}" opacity=".85"/>`).join('')}`
    :o.fire?`<rect x="74" y="58" width="390" height="20" rx="10" fill="#E3E9F3" stroke="${out}" stroke-width="5"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<path d="M${98+i*42} 58 L${98+i*42} 78" stroke="${out}" stroke-width="4"/>`).join('')}<rect x="74" y="190" width="404" height="16" fill="#fff" opacity=".9"/><rect x="530" y="108" width="58" height="22" rx="10" fill="#4D8DF0" stroke="${out}" stroke-width="5"/><circle cx="270" cy="140" r="36" fill="#FFD93D" stroke="${out}" stroke-width="5"/><path d="M270 112 L278 132 L298 132 L282 144 L288 164 L270 152 L252 164 L258 144 L242 132 L262 132 Z" fill="#EF3B4A"/>`
    :o.amb?`<rect x="70" y="200" width="566" height="24" fill="#F2545B"/><path d="M292 108 L332 108 L332 136 L360 136 L360 176 L332 176 L332 204 L292 204 L292 176 L264 176 L264 136 L292 136 Z" fill="#F2545B" stroke="${out}" stroke-width="4"/><rect x="420" y="50" width="100" height="28" rx="12" fill="#F2545B" stroke="${out}" stroke-width="5"/>`
    :kind==='bus'?`<rect x="70" y="196" width="706" height="16" fill="${dark}"/><rect x="552" y="176" width="36" height="112" rx="10" fill="${dark}" stroke="${out}" stroke-width="4"/>`
    :kind==='truck'?`<rect x="90" y="110" width="360" height="150" rx="16" fill="${lite}" opacity=".35"/><path d="M120 140 L420 140 M120 190 L420 190" stroke="${dark}" stroke-width="6" opacity=".5" stroke-linecap="round"/>`
    :`<path d="M440 176 L440 292" stroke="${dark}" stroke-width="5" opacity=".6"/><rect x="380" y="194" width="40" height="12" rx="6" fill="${dark}"/><rect x="574" y="194" width="36" height="12" rx="6" fill="${dark}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 340" width="820" height="340"><defs>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lite}"/><stop offset=".38" stop-color="${col}"/><stop offset="1" stop-color="${shade(col,-.3)}"/></linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#F2FBFF"/><stop offset=".55" stop-color="#A9DEF7"/><stop offset="1" stop-color="#6CB8E6"/></linearGradient>
    <radialGradient id="l" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFE58A"/></radialGradient></defs>
    <ellipse cx="420" cy="316" rx="330" ry="18" fill="#000" opacity=".16"/>
    ${s.wh.map(x=>`<path d="M${x-96} 300 A96 96 0 0 1 ${x+96} 300 Z" fill="${shade(col,-.5)}" opacity=".9"/>`).join('')}
    <path d="${s.body}" fill="url(#b)" stroke="${out}" stroke-width="6" stroke-linejoin="round"/>
    ${extra}${s.win.map(w=>`<path d="${w[0]}" fill="url(#g)" stroke="${out}" stroke-width="5" stroke-linejoin="round"/>`).join('')}
    ${s.win.map(w=>`<path d="${w[0]}" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="30 400" stroke-linecap="round" opacity=".9" transform="translate(6 6) scale(.985)"/>`).join('')}
    <path d="M130 214 C300 186 560 186 740 206" stroke="#fff" stroke-width="12" fill="none" opacity=".42" stroke-linecap="round"/><ellipse cx="300" cy="200" rx="60" ry="10" fill="#fff" opacity=".25"/>
    <ellipse cx="${s.lamp[0]}" cy="${s.lamp[1]}" rx="16" ry="20" fill="url(#l)" stroke="${out}" stroke-width="4"/><ellipse cx="${s.lamp[0]-4}" cy="${s.lamp[1]-6}" rx="5" ry="6" fill="#fff"/>
    <rect x="${s.tail[0]-8}" y="${s.tail[1]-14}" width="18" height="30" rx="9" fill="#FF6B6B" stroke="${out}" stroke-width="4"/>
    <rect x="${s.lamp[0]-24}" y="270" width="48" height="16" rx="8" fill="${shade(col,-.4)}"/></svg>`}
function wheel(){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 160 160" width="160" height="160"><circle r="74" fill="#3A3F52"/><circle r="74" fill="none" stroke="#24273A" stroke-width="6"/><circle r="66" fill="none" stroke="#4A5068" stroke-width="5" stroke-dasharray="10 9"/>
  <circle r="42" fill="#F4F6FA" stroke="#9AA3B5" stroke-width="5"/><circle r="30" fill="#E3E9F3"/>${[0,72,144,216,288].map(a=>`<circle transform="rotate(${a}) translate(0 -20)" r="6" fill="#C2CAD8"/>`).join('')}<circle r="11" fill="#9AA3B5"/><ellipse cx="-16" cy="-20" rx="12" ry="7" fill="#fff" opacity=".8" transform="rotate(-30)"/></svg>`}
const bodyPath=key=>K[(KINDS[key]||KINDS.sedan)[0]].body;
const wheelsOf=key=>K[(KINDS[key]||KINDS.sedan)[0]].wh;
/* 손: 하나로 이어진 부드러운 만화 손(손등, 손가락 위로) 720×660 */
const NAILS=[{x:285,y:218,a:-1,rx:24,ry:32},{x:374,y:164,a:0,rx:26,ry:34},{x:461,y:192,a:1,rx:24,ry:31},{x:543,y:274,a:1,rx:20,ry:26},{x:136,y:384,a:-48,rx:20,ry:26}];
function hand(){const P='M246 660 C244 610 236 580 226 552 C206 520 176 492 150 462 L118 418 C96 388 112 346 146 352 C172 358 196 388 218 414 C232 434 244 446 252 446 C256 410 252 320 250 214 C248 168 320 168 320 214 C320 300 322 360 324 384 Q330 398 338 384 C340 340 338 220 338 158 C338 110 410 110 410 158 C410 240 410 330 412 380 Q419 394 426 382 C428 320 428 230 428 188 C428 146 494 146 494 188 C494 260 496 340 496 390 Q504 402 512 392 C514 340 516 300 516 272 C516 234 570 234 570 272 C570 330 566 400 562 440 C556 500 544 540 538 570 C530 610 528 630 526 660 Z';
  const creases=[[285,300],[285,356],[374,250],[374,316],[461,272],[461,332],[543,330],[543,378]].map(([x,y])=>`<path d="M${x-14} ${y} Q${x} ${y+6} ${x+14} ${y}" stroke="#E0A486" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720" width="720" height="720"><defs><linearGradient id="sk" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#FFE3D0"/><stop offset=".55" stop-color="#FFEBDD"/><stop offset="1" stop-color="#F8CDB4"/></linearGradient>
    <radialGradient id="bl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFB3A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFB3A0" stop-opacity="0"/></radialGradient></defs>
    <path d="${P}" fill="url(#sk)" stroke="#C47F62" stroke-width="5" stroke-linejoin="round"/>
    ${NAILS.slice(0,4).map(n=>`<ellipse cx="${n.x}" cy="${n.y-30}" rx="${n.rx*.9}" ry="12" fill="url(#bl)"/>`).join('')}
    <path d="M262 470 Q300 520 300 600 M500 450 Q490 520 492 600" stroke="#F4C4A8" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/>${creases}
    <path d="M300 488 Q312 478 326 486 M380 480 Q394 470 408 480 M456 488 Q468 480 482 488" stroke="#E0A486" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M266 246 L268 330 M354 200 L356 300 M444 220 L446 300" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>
    ${NAILS.map(n=>`<g transform="translate(${n.x} ${n.y}) rotate(${n.a})"><ellipse rx="${n.rx}" ry="${n.ry}" fill="#FFE1E4" stroke="#D99A84" stroke-width="3.5"/><path d="M${-n.rx*.7} ${n.ry*.55} Q0 ${n.ry*.85} ${n.rx*.7} ${n.ry*.55}" stroke="#FFF4F4" stroke-width="4" fill="none"/></g>`).join('')}
    <path d="M226 610 Q386 640 530 610 L536 720 L222 720 Z" fill="#FF8FC1" stroke="#C2185B" stroke-width="5"/>${[0,1,2,3,4,5,6].map(i=>`<circle cx="${248+i*46}" cy="${622+(i%2)*4}" r="14" fill="#FFB3D6" stroke="#C2185B" stroke-width="4"/>`).join('')}</svg>`}
window.KArt={shade,vehicle,wheel,bodyPath,wheelsOf,hand,NAILS,KINDS};
})();
