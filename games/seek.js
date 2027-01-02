/* 콕콕 찾아서 세어 봐요 (Phaser 3) — 북적북적 그림에서 하나·둘·셋… 찾아 세기
   장면: 정비소, 우주, 공룡 나라, 정글. 그림은 모두 새로 그림. host: {speak,tone,noise,sweep,buzz,level,onStar,onDone} */
(function(){
'use strict';
const W=1280,H=720,I='#2B2D42',PW=968;
const B64=s=>'data:image/svg+xml;base64,'+btoa(s.replace(/[^\x00-\x7F]/g,c=>'&#'+c.codePointAt(0)+';'));
const S100=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${b}</svg>`;
const E=(x,y,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${I}"/><circle cx="${x+r*.35}" cy="${y-r*.35}" r="${r*.35}" fill="#fff"/>`;
const EY=(x,y,r=8)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${I}" stroke-width="3"/>`+E(x+1,y,r*.5);
const K=`stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const NUM=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열'];
const ITEMS={
 /* 정비소 */
 car:['빨간 자동차',`<path d="M8 66 Q6 50 20 48 L30 30 Q33 25 40 25 L62 25 Q69 25 72 31 L80 48 Q94 50 92 66 Q92 72 86 72 L14 72 Q8 72 8 66Z" fill="#F2545B" ${K}/><path d="M34 46 L40 32 L52 32 L52 46Z M58 46 L58 32 L66 32 L73 46Z" fill="#BFE6FA" ${K}/><circle cx="28" cy="72" r="11" fill="#3A3F52" ${K}/><circle cx="72" cy="72" r="11" fill="#3A3F52" ${K}/><circle cx="28" cy="72" r="4" fill="#E8EEF8"/><circle cx="72" cy="72" r="4" fill="#E8EEF8"/>`],
 oil:['초록 기름통',`<path d="M22 34 L70 34 Q78 34 78 42 L78 84 Q78 90 72 90 L22 90 Q16 90 16 84 L16 40 Q16 34 22 34Z" fill="#3CC47C" ${K}/><path d="M62 34 L70 18 L84 12 L88 20 L78 26 L74 34" fill="#8A93A8" ${K}/><rect x="28" y="50" width="38" height="26" rx="4" fill="#fff" ${K}/><path d="M38 70 Q47 52 56 70Z" fill="#FFC83D"/>`],
 wrench:['스패너',`<g transform="rotate(-40 50 50)"><rect x="43" y="28" width="14" height="60" rx="6" fill="#B8C2D6" ${K}/><path d="M34 10 Q30 30 44 34 L56 34 Q70 30 66 10 L58 10 L58 22 L42 22 L42 10Z" fill="#B8C2D6" ${K}/></g>`],
 driver:['드라이버',`<g transform="rotate(35 50 50)"><rect x="40" y="8" width="20" height="40" rx="9" fill="#F2545B" ${K}/><path d="M44 16 L44 40 M56 16 L56 40" stroke="#fff" stroke-width="3" opacity=".6"/><rect x="47" y="48" width="6" height="36" fill="#B8C2D6" ${K}/><path d="M47 84 L50 94 L53 84Z" fill="#B8C2D6" ${K}/></g>`],
 nail:['못',`<g transform="rotate(20 50 50)"><rect x="30" y="10" width="40" height="10" rx="4" fill="#C9D3E6" ${K}/><path d="M45 20 L55 20 L54 80 L50 94 L46 80Z" fill="#C9D3E6" ${K}/></g>`],
 bolt:['나사',`<path d="M50 14 L78 30 L78 62 L50 78 L22 62 L22 30Z" fill="#FFC83D" ${K}/><circle cx="50" cy="46" r="14" fill="#FFE9A0" ${K}/>`],
 tire:['타이어',`<circle cx="50" cy="50" r="40" fill="#3A3F52" ${K}/><circle cx="50" cy="50" r="18" fill="#C9D3E6" ${K}/>${[0,45,90,135,180,225,270,315].map(a=>`<rect x="47" y="12" width="6" height="10" fill="#5A6070" transform="rotate(${a} 50 50)"/>`).join('')}`],
 toolbox:['공구 상자',`<path d="M36 30 L36 20 L64 20 L64 30" fill="none" ${K}/><rect x="12" y="30" width="76" height="52" rx="8" fill="#FF9F1C" ${K}/><rect x="12" y="46" width="76" height="8" fill="#C86A00"/><rect x="44" y="42" width="12" height="14" rx="3" fill="#FFE066" ${K}/>`],
 hammer:['망치',`<g transform="rotate(-30 50 50)"><rect x="45" y="30" width="10" height="62" rx="4" fill="#C98A55" ${K}/><path d="M22 16 L70 16 L78 24 L70 34 L22 34Z" fill="#8A93A8" ${K}/></g>`],
 paint:['페인트 통',`<path d="M18 30 L82 30 L76 88 L24 88Z" fill="#3D8BFF" ${K}/><ellipse cx="50" cy="30" rx="32" ry="8" fill="#9FD3FF" ${K}/><path d="M30 34 Q32 50 36 52 Q40 50 40 36" fill="#9FD3FF"/><path d="M22 30 Q50 -4 78 30" fill="none" ${K}/>`],
 /* 우주 */
 rocket:['로켓',`<g transform="rotate(30 50 50)"><path d="M50 6 Q70 24 68 66 L32 66 Q30 24 50 6Z" fill="#fff" ${K}/><path d="M50 6 Q60 14 64 26 L36 26 Q40 14 50 6Z" fill="#F2545B" ${K}/><circle cx="50" cy="42" r="8" fill="#7BD3FF" ${K}/><path d="M32 52 L18 72 L32 68Z M68 52 L82 72 L68 68Z" fill="#F2545B" ${K}/><path d="M40 68 Q50 96 60 68Z" fill="#FFC83D" ${K}/></g>`],
 alien:['외계인',`<path d="M50 14 Q84 14 84 52 Q84 90 50 90 Q16 90 16 52 Q16 14 50 14Z" fill="#7ED957" ${K}/><path d="M36 16 L28 4 M64 16 L72 4" ${K}/><circle cx="28" cy="4" r="5" fill="#FFC83D" ${K}/><circle cx="72" cy="4" r="5" fill="#FFC83D" ${K}/>${EY(38,46,11)}${EY(62,46,11)}<path d="M38 68 Q50 78 62 68" fill="none" ${K}/>`],
 star:['반짝 별',`<path d="M50 8 L61 36 L92 38 L68 58 L76 90 L50 72 L24 90 L32 58 L8 38 L39 36Z" fill="#FFD93D" ${K}/>${E(42,50,4)}${E(58,50,4)}<path d="M44 62 Q50 67 56 62" fill="none" ${K}/>`],
 planet:['행성',`<circle cx="50" cy="50" r="28" fill="#A66CFF" ${K}/><ellipse cx="50" cy="52" rx="46" ry="12" fill="none" stroke="#FFC83D" stroke-width="7" transform="rotate(-15 50 52)"/><circle cx="40" cy="42" r="5" fill="#C9A6FF"/><circle cx="58" cy="60" r="4" fill="#C9A6FF"/>`],
 ufo:['비행접시',`<ellipse cx="50" cy="40" rx="20" ry="18" fill="#BFE6FA" ${K}/><ellipse cx="50" cy="58" rx="44" ry="16" fill="#FF6FB5" ${K}/><circle cx="26" cy="58" r="4" fill="#FFE066"/><circle cx="50" cy="62" r="4" fill="#FFE066"/><circle cx="74" cy="58" r="4" fill="#FFE066"/>${E(50,38,4)}`],
 satellite:['인공위성',`<rect x="4" y="38" width="28" height="22" fill="#5AB8F5" ${K}/><rect x="68" y="38" width="28" height="22" fill="#5AB8F5" ${K}/><rect x="36" y="32" width="28" height="34" rx="4" fill="#C9D3E6" ${K}/><path d="M32 49 L36 49 M64 49 L68 49 M50 32 L50 18" ${K}/><circle cx="50" cy="16" r="5" fill="#F2545B" ${K}/>`],
 astro:['우주인',`<rect x="26" y="54" width="48" height="38" rx="14" fill="#fff" ${K}/><circle cx="50" cy="36" r="26" fill="#fff" ${K}/><rect x="32" y="24" width="36" height="26" rx="12" fill="#3A4A86" ${K}/><path d="M38 30 Q44 28 46 34" stroke="#9FD3FF" stroke-width="4" fill="none"/><rect x="40" y="64" width="20" height="12" rx="3" fill="#F2545B" ${K}/>`],
 comet:['별똥별',`<path d="M60 40 Q30 20 6 24 Q30 34 50 56Z" fill="#FFE9A0" opacity=".9"/><path d="M60 40 Q40 44 14 60 Q40 56 56 56Z" fill="#FFC83D" opacity=".8"/><circle cx="66" cy="46" r="16" fill="#FFD93D" ${K}/>${E(62,44,3)}${E(72,44,3)}`],
 moon:['달',`<path d="M60 10 Q24 14 24 50 Q24 86 60 90 Q36 76 36 50 Q36 24 60 10Z" fill="#FFE066" ${K}/><circle cx="32" cy="40" r="3" fill="#E0B800"/><circle cx="30" cy="62" r="4" fill="#E0B800"/>`],
 meteor:['운석',`<path d="M70 30 L96 10 M74 40 L98 30 M62 24 L80 4" stroke="#FF9F1C" stroke-width="6" stroke-linecap="round"/><path d="M20 50 Q18 30 40 26 Q64 24 70 44 Q76 70 52 78 Q24 82 20 50Z" fill="#8A8F9E" ${K}/><circle cx="38" cy="46" r="6" fill="#6B7080"/><circle cx="54" cy="60" r="5" fill="#6B7080"/>`],
 /* 공룡 */
 volcano:['화산',`<path d="M4 92 L36 34 L64 34 L96 92Z" fill="#8A6B55" ${K}/><path d="M36 34 Q42 46 50 40 Q58 48 64 34Z" fill="#FF6B3D" ${K}/><path d="M50 30 Q40 10 50 4 Q58 12 52 20 Q64 14 62 30" fill="#FF9F1C" ${K}/>`],
 ptero:['익룡',`<path d="M50 50 L8 28 L26 56Z M50 50 L92 28 L74 56Z" fill="#5AB8F5" ${K}/><path d="M40 46 Q50 36 62 44 L84 40 L66 52 Q54 62 40 56Z" fill="#3D8BFF" ${K}/>${E(60,46,3.5)}`],
 rdino:['빨간 공룡',`<path d="M20 70 Q16 48 36 44 L60 44 Q70 30 80 30 Q92 32 90 44 Q84 52 74 52 Q72 66 60 72 L60 86 L52 86 L52 74 L36 74 L36 86 L28 86 L28 74 Q14 80 6 74 Q14 72 20 70Z" fill="#F2545B" ${K}/>${E(82,38,3.5)}<path d="M40 44 L44 36 L48 44 L52 36 L56 44" fill="#FFC83D" ${K}/>`],
 bone:['뼈다귀',`<g transform="rotate(-25 50 50)"><rect x="24" y="42" width="52" height="16" fill="#fff" ${K}/><circle cx="22" cy="40" r="10" fill="#fff" ${K}/><circle cx="22" cy="60" r="10" fill="#fff" ${K}/><circle cx="78" cy="40" r="10" fill="#fff" ${K}/><circle cx="78" cy="60" r="10" fill="#fff" ${K}/><rect x="26" y="44" width="48" height="12" fill="#fff"/></g>`],
 fossil:['화석',`<circle cx="50" cy="50" r="38" fill="#C9C1B3" ${K}/><path d="M50 50 m0 -4 a4 4 0 1 1 -4 4 a10 10 0 1 1 10 10 a18 18 0 1 1 -18 -18 a26 26 0 1 1 26 26" fill="none" stroke="#7A6E5E" stroke-width="4" stroke-linecap="round"/>`],
 ldino:['노란 공룡',`<path d="M14 78 Q14 54 40 54 L56 54 Q64 54 66 44 L70 14 Q72 6 80 8 Q90 10 88 18 Q84 22 78 20 L76 50 Q80 66 72 74 L72 90 L62 90 L62 78 L34 78 L34 90 L24 90 L24 78 Q10 86 2 80 Q10 78 14 78Z" fill="#FFD93D" ${K}/>${E(80,14,3)}`],
 egg:['공룡 알',`<path d="M50 10 Q80 12 80 56 Q80 90 50 90 Q20 90 20 56 Q20 12 50 10Z" fill="#E6F6E0" ${K}/><circle cx="40" cy="40" r="6" fill="#7ED957"/><circle cx="60" cy="58" r="8" fill="#7ED957"/><circle cx="42" cy="72" r="5" fill="#7ED957"/>`],
 wflower:['하얀 꽃',`${[0,72,144,216,288].map(a=>`<ellipse cx="50" cy="28" rx="13" ry="20" fill="#fff" ${K} transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="11" fill="#FFD93D" ${K}/>`],
 palm:['야자나무',`<path d="M48 92 Q44 60 52 36" stroke="#A8714A" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M52 36 Q30 20 8 34 Q30 30 52 38Z M52 36 Q76 18 94 32 Q72 30 52 38Z M52 36 Q44 10 28 6 Q46 20 52 36Z M52 36 Q64 8 80 8 Q60 22 52 36Z" fill="#3CC47C" ${K}/>`],
 foot:['발자국',`<ellipse cx="50" cy="62" rx="22" ry="26" fill="#8A6B55" ${K}/><ellipse cx="26" cy="30" rx="8" ry="12" fill="#8A6B55" ${K}/><ellipse cx="50" cy="20" rx="8" ry="12" fill="#8A6B55" ${K}/><ellipse cx="74" cy="30" rx="8" ry="12" fill="#8A6B55" ${K}/>`],
 /* 정글 */
 croc:['악어',`<path d="M6 60 Q10 44 30 44 L70 44 Q86 44 94 52 L94 60 Q86 64 70 62 L30 66 Q12 70 6 60Z" fill="#5BC27A" ${K}/><path d="M70 50 L74 44 L78 50 L82 45 L86 51" fill="#fff" ${K}/>${EY(36,40,7)}${EY(50,40,7)}<path d="M30 66 L28 78 M60 64 L62 76" ${K}/>`],
 snail:['달팽이',`<path d="M10 80 L72 80 Q86 80 90 66 Q92 56 84 54 L80 40" fill="#FFB3C7" ${K}/><path d="M80 40 L76 24 M86 44 L92 28" ${K}/><circle cx="76" cy="22" r="4" fill="${I}"/><circle cx="93" cy="26" r="4" fill="${I}"/><circle cx="44" cy="54" r="26" fill="#FF9F1C" ${K}/><path d="M44 54 m0 -3 a3 3 0 1 1 -3 3 a8 8 0 1 1 8 8 a14 14 0 1 1 -14 -14" fill="none" stroke="#C86A00" stroke-width="4" stroke-linecap="round"/>`],
 bfly:['나비',`<path d="M50 50 Q22 8 10 30 Q6 50 50 52Z M50 50 Q78 8 90 30 Q94 50 50 52Z" fill="#FF6FB5" ${K}/><path d="M50 52 Q24 56 22 78 Q38 88 50 56Z M50 52 Q76 56 78 78 Q62 88 50 56Z" fill="#A66CFF" ${K}/><rect x="46" y="28" width="8" height="48" rx="4" fill="${I}"/><circle cx="26" cy="32" r="6" fill="#fff"/><circle cx="74" cy="32" r="6" fill="#fff"/>`],
 bee:['윙윙 벌',`<ellipse cx="38" cy="30" rx="16" ry="12" fill="#E0F4FF" ${K}/><ellipse cx="62" cy="30" rx="16" ry="12" fill="#E0F4FF" ${K}/><ellipse cx="50" cy="60" rx="32" ry="24" fill="#FFD93D" ${K}/><path d="M40 38 L40 82 M56 37 L56 83" stroke="${I}" stroke-width="8"/>${E(72,54,4)}<path d="M18 60 L8 60" ${K}/>`],
 parrot:['앵무새',`<path d="M40 20 Q64 16 70 40 Q74 66 56 78 L50 96 L44 80 Q30 74 28 52 Q26 26 40 20Z" fill="#F2545B" ${K}/><path d="M34 50 Q24 66 36 80 Q44 66 44 52Z" fill="#3D8BFF" ${K}/><path d="M66 30 Q82 32 80 46 Q74 42 68 44Z" fill="#FFC83D" ${K}/>${E(56,32,4)}`],
 snake:['뱀',`<path d="M12 80 Q12 60 32 64 Q52 68 50 50 Q48 32 68 30 Q88 30 86 14" fill="none" stroke="${I}" stroke-width="18" stroke-linecap="round"/><path d="M12 80 Q12 60 32 64 Q52 68 50 50 Q48 32 68 30 Q88 30 86 14" fill="none" stroke="#7ED957" stroke-width="11" stroke-linecap="round"/><path d="M22 70 L26 64 M40 64 L46 60 M50 44 L56 42 M70 30 L74 26" stroke="#FFD93D" stroke-width="4" stroke-linecap="round"/>${E(84,12,3)}`],
 turtle:['거북',`<path d="M18 64 Q18 30 50 30 Q82 30 82 64Z" fill="#8A6CFF" ${K}/><path d="M34 40 L50 34 L66 40 L66 56 L50 62 L34 56Z" fill="#A98BFF" ${K}/><ellipse cx="90" cy="58" rx="9" ry="8" fill="#7ED957" ${K}/><path d="M24 64 L20 76 M40 64 L40 76 M60 64 L60 76 M76 64 L80 76" stroke="#7ED957" stroke-width="8" stroke-linecap="round"/>${E(92,56,2.5)}`],
 monkey:['원숭이',`<circle cx="20" cy="40" r="10" fill="#A8714A" ${K}/><circle cx="80" cy="40" r="10" fill="#A8714A" ${K}/><circle cx="50" cy="44" r="30" fill="#A8714A" ${K}/><path d="M30 48 Q30 30 44 34 Q50 38 56 34 Q70 30 70 48 Q70 68 50 68 Q30 68 30 48Z" fill="#FFD8B0" ${K}/>${E(42,46,4)}${E(58,46,4)}<path d="M44 58 Q50 63 56 58" fill="none" ${K}/>`],
 rflower:['빨간 꽃',`${[0,72,144,216,288].map(a=>`<circle cx="50" cy="26" r="16" fill="#F2545B" ${K} transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="12" fill="#FFD93D" ${K}/>`],
 frog:['개구리',`<ellipse cx="50" cy="64" rx="36" ry="26" fill="#5BC27A" ${K}/>${EY(34,36,11)}${EY(66,36,11)}<path d="M32 66 Q50 80 68 66" fill="none" ${K}/><ellipse cx="26" cy="62" rx="6" ry="4" fill="#FF9DB8"/><ellipse cx="74" cy="62" rx="6" ry="4" fill="#FF9DB8"/>`]};
const THEMES=[
 {k:'garage',name:'정비소',say:'시끌벅적 정비소에 왔어요!',kinds:['car','oil','wrench','driver','nail','bolt','tire','toolbox','hammer','paint'],
  bg:`<rect width="968" height="720" fill="#FFE9B8"/><rect y="470" width="968" height="250" fill="#B08058"/>${Array.from({length:12},(_,i)=>`<path d="M0 ${480+i*22} L968 ${480+i*22}" stroke="#9A6E4A" stroke-width="3"/>`).join('')}<rect x="30" y="40" width="420" height="200" rx="12" fill="#E6C38F" stroke="#B89060" stroke-width="6"/>${Array.from({length:40},(_,i)=>`<circle cx="${60+(i%10)*40}" cy="${70+Math.floor(i/10)*45}" r="5" fill="#B89060"/>`).join('')}<rect x="560" y="50" width="220" height="150" rx="10" fill="#BFE6FA" stroke="#8A6B4A" stroke-width="8"/><path d="M670 50 L670 200 M560 125 L780 125" stroke="#8A6B4A" stroke-width="6"/><rect x="40" y="300" width="880" height="14" fill="#8A6B4A"/><path d="M800 240 L800 470 M880 240 L880 470 M800 280 L880 280 M800 330 L880 330 M800 380 L880 380 M800 430 L880 430" stroke="#C98A55" stroke-width="8"/>`},
 {k:'space',name:'우주',say:'슝슝 우주선을 타고 우주에 왔어요!',kinds:['rocket','alien','star','planet','ufo','satellite','astro','comet','moon','meteor'],
  bg:`<defs><linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2166"/><stop offset="1" stop-color="#4B3A9E"/></linearGradient></defs><rect width="968" height="720" fill="url(#sp)"/>${Array.from({length:70},(_,i)=>`<circle cx="${(i*137)%968}" cy="${(i*89)%520}" r="${1+(i%3)}" fill="#fff" opacity="${.4+(i%4)*.15}"/>`).join('')}<path d="M0 560 Q200 520 420 550 Q700 590 968 540 L968 720 L0 720Z" fill="#9AA0B4"/><ellipse cx="200" cy="630" rx="70" ry="20" fill="#7E8498"/><ellipse cx="700" cy="660" rx="90" ry="22" fill="#7E8498"/><ellipse cx="480" cy="600" rx="40" ry="12" fill="#7E8498"/><circle cx="820" cy="110" r="60" fill="#5AB8F5"/><path d="M790 80 Q820 100 800 130 Q840 120 850 90" fill="#5BC27A"/>`},
 {k:'dino',name:'공룡 나라',say:'쿵쿵 쾅쾅! 공룡 나라에 왔어요!',kinds:['volcano','ptero','rdino','bone','fossil','ldino','egg','wflower','palm','foot'],
  bg:`<rect width="968" height="720" fill="#BFE6FA"/><path d="M0 300 L120 150 L230 280 L380 120 L520 290 L660 160 L800 280 L968 170 L968 400 L0 400Z" fill="#9AA6B8"/><path d="M380 120 L410 160 L350 160Z M660 160 L688 196 L632 196Z M120 150 L146 184 L94 184Z" fill="#fff"/><rect y="380" width="968" height="340" fill="#8FD07A"/><path d="M0 520 Q240 480 480 540 Q720 600 968 520 L968 580 Q720 660 480 600 Q240 540 0 580Z" fill="#5AB8F5"/><circle cx="80" cy="70" r="40" fill="#FFE066"/>`},
 {k:'jungle',name:'정글',say:'밀림 속 동물들이 시끌벅적!',kinds:['croc','snail','bfly','bee','parrot','snake','turtle','monkey','rflower','frog'],
  bg:`<rect width="968" height="720" fill="#2F7A46"/>${Array.from({length:18},(_,i)=>`<ellipse cx="${(i*151)%968}" cy="${(i*97)%400}" rx="90" ry="50" fill="${i%2?'#3C9456':'#276B3C'}" transform="rotate(${(i*37)%60-30} ${(i*151)%968} ${(i*97)%400})"/>`).join('')}<rect x="120" y="0" width="60" height="720" fill="#7A5232"/><rect x="760" y="0" width="70" height="720" fill="#7A5232"/><rect y="560" width="968" height="160" fill="#4FA85E"/><path d="M0 640 Q300 600 600 650 Q800 680 968 640 L968 720 L0 720Z" fill="#5AB8F5"/>`}];
let host,game;
class Seek extends Phaser.Scene{
  constructor(){super('seek')}
  preload(){Object.entries(ITEMS).forEach(([k,v])=>this.load.image('i_'+k,B64(S100(v[1]))));
    THEMES.forEach(t=>this.load.image('bg_'+t.k,B64(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 968 720" width="968" height="720">${t.bg}</svg>`)));
    this.load.image('spark',B64(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="30" height="30"><path d="M15 0 L18 12 L30 15 L18 18 L15 30 L12 18 L0 15 L12 12Z" fill="#FFE066"/></svg>`));
    this.load.image('ring',B64(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="160" height="160"><circle cx="50" cy="50" r="44" fill="none" stroke="#FFD93D" stroke-width="8"/><circle cx="50" cy="50" r="44" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 10"/></svg>`))}
  create(){this.add.rectangle(W/2,H/2,W,H,0xFFF6E0);this.sp=this.add.particles(0,0,'spark',{speed:{min:80,max:260},scale:{start:1,end:0},lifespan:600,emitting:false}).setDepth(50);
    this.conf=this.add.particles(0,0,'spark',{speed:{min:250,max:600},angle:{min:220,max:320},gravityY:700,lifespan:2000,scale:{min:.6,max:1.2},tint:[0xF2545B,0xFFD93D,0x3CC47C,0x3D8BFF,0xFF8FC1],emitting:false}).setDepth(60);
    this.ti=0;this.round=0;this.chooser()}
  clear(){if(this.grp)this.grp.forEach(o=>o.destroy());this.grp=[];this.hintT&&this.hintT.remove()}
  chooser(){this.clear();this.state='choose';const g=this.grp;
    g.push(this.add.text(W/2,70,'어디로 가 볼까?',{fontFamily:'sans-serif',fontSize:'52px',fontStyle:'900',color:'#fff',stroke:I,strokeThickness:8}).setOrigin(.5));
    THEMES.forEach((t,i)=>{const x=190+i*300,y=380,c=this.add.container(x,y);const bg=this.add.image(0,0,'bg_'+t.k).setDisplaySize(260,194);
      const m=this.add.graphics();m.lineStyle(8,0xffffff);m.strokeRoundedRect(-130,-97,260,194,20);const ic=t.kinds.slice(0,3).map((k,j)=>this.add.image(-70+j*70,0,'i_'+k).setScale(.36));
      const lb=this.add.text(0,140,t.name,{fontFamily:'sans-serif',fontSize:'36px',fontStyle:'900',color:I,backgroundColor:'#ffffff',padding:{x:18,y:6}}).setOrigin(.5);
      c.add([bg,m,...ic,lb]);c.setSize(260,260).setInteractive({useHandCursor:true});c.on('pointerdown',()=>{host.tone(620,.08);this.tweens.add({targets:c,scale:.92,duration:90,yoyo:true,onComplete:()=>this.start(i)})});
      this.tweens.add({targets:ic,y:-10,duration:600+j(i)*100,yoyo:true,repeat:-1,ease:'Sine.inOut'});g.push(c)});
    function j(i){return i}
    host.speak('찾아서 세어 봐요! 어디로 가 볼까?')}
  start(ti){this.clear();this.state='play';this.ti=ti;const T=THEMES[ti],g=this.grp,lv=host.level|0;
    const nK=lv<=0?3:lv===1?4:5,kinds=Phaser.Utils.Array.Shuffle(T.kinds.slice());const tgt=kinds.slice(0,nK),dis=kinds.slice(nK);
    const counts=Phaser.Utils.Array.Shuffle(Array.from({length:nK},(_,i)=>i+1+(lv>=3?Math.min(5,this.round):0)));
    this.rows=tgt.map((k,i)=>({k,n:counts[i],got:0}));this.rows.sort((a,b)=>a.n-b.n);
    g.push(this.add.image(PW/2+6,H/2,'bg_'+T.k).setDisplaySize(PW,H-12));
    const fr=this.add.graphics();fr.lineStyle(10,0xffffff);fr.strokeRoundedRect(6,6,PW,H-12,26);g.push(fr);
    /* 자리: 격자 + 흔들기 */
    const cols=7,rowsN=4,cw=(PW-60)/cols,ch=(H-80)/rowsN,cells=[];for(let r=0;r<rowsN;r++)for(let c=0;c<cols;c++)cells.push([36+cw*(c+.5),48+ch*(r+.5)]);Phaser.Utils.Array.Shuffle(cells);
    const list=[];this.rows.forEach(r=>{for(let i=0;i<r.n;i++)list.push({k:r.k,t:true})});const spare=cells.length-list.length;for(let i=0;i<Math.min(spare,lv<=0?8:12);i++)list.push({k:dis[i%dis.length],t:false});
    this.objs=[];list.forEach((it,i)=>{const [cx,cy]=cells[i],x=cx+Phaser.Math.Between(-cw*.2,cw*.2),y=cy+Phaser.Math.Between(-ch*.18,ch*.18),sc=(lv<=0?.6:.52)*Phaser.Math.FloatBetween(.9,1.1);
      const o=this.add.image(x,y,'i_'+it.k).setScale(sc).setAngle(Phaser.Math.Between(-15,15));o.k=it.k;o.t=it.t;o.s0=sc;o.setInteractive({useHandCursor:true,hitArea:new Phaser.Geom.Circle(100,100,118),hitAreaCallback:Phaser.Geom.Circle.Contains});
      o.on('pointerdown',()=>this.tap(o));o.setScale(0);this.tweens.add({targets:o,scale:sc,delay:i*25,duration:300,ease:'Back.out'});g.push(o);this.objs.push(o)});
    /* 오른쪽 목록 */
    const px=PW+18,pw=W-px-10;const pb=this.add.graphics();pb.fillStyle(0xffffff);pb.fillRoundedRect(px,8,pw,H-16,26);pb.lineStyle(5,0xFFD27A);pb.strokeRoundedRect(px,8,pw,H-16,26);g.push(pb);
    const rh=Math.min(130,(H-40)/this.rows.length);this.rows.forEach((r,i)=>{const y=24+rh*(i+.5);r.y=y;
      r.ic=this.add.image(px+52,y-8,'i_'+r.k).setScale(.36);r.num=this.add.text(px+104,y-30,NUM[r.n],{fontFamily:'sans-serif',fontSize:'34px',fontStyle:'900',color:'#3D8BFF'}).setOrigin(0,.5);
      r.dots=this.add.graphics();r.chk=this.add.text(px+52,y-8,'✔',{fontFamily:'sans-serif',fontSize:'56px',fontStyle:'900',color:'#3CC47C',stroke:'#fff',strokeThickness:6}).setOrigin(.5).setVisible(false);
      r.hit=this.add.zone(px+pw/2,y,pw,rh).setInteractive();r.hit.on('pointerdown',()=>{host.speak(ITEMS[r.k][0]+' '+NUM[r.n]+'! 찾아 봐요');this.hint(r)});
      g.push(r.ic,r.num,r.dots,r.chk,r.hit);this.drawDots(r)});
    host.speak(T.say+' '+this.rows.map(r=>ITEMS[r.k][0]+' '+NUM[r.n]).join(', ')+'. 찾아서 세어 봐요!');this.idle()}
  drawDots(r){const g=r.dots,px=PW+18,n=r.n,sz=n>5?11:14;g.clear();for(let i=0;i<n;i++){const row=Math.floor(i/5),col=i%5,x=px+100+col*(sz*2+4),y=r.y+4+row*(sz*2+4)-(n>5?6:0);
      g.fillStyle(i<r.got?0xFFC83D:0xE3EAF3);g.fillCircle(x+sz,y+sz*.6,sz);g.lineStyle(3,i<r.got?0xD99A00:0xC9D6E6);g.strokeCircle(x+sz,y+sz*.6,sz)}}
  idle(){this.hintT&&this.hintT.remove();this.hintT=this.time.delayedCall(14000,()=>{const r=this.rows.find(r=>r.got<r.n);if(r&&this.state==='play'){host.speak(ITEMS[r.k][0]+' 어디 있을까?');this.hint(r)}})}
  hint(r){const o=this.objs.find(o=>o.k===r.k&&o.t&&!o.found);if(!o)return;const ring=this.add.image(o.x,o.y,'ring').setScale(.9).setDepth(40);this.grp.push(ring);
    this.tweens.add({targets:ring,scale:1.15,alpha:.2,duration:450,yoyo:true,repeat:3,onComplete:()=>ring.destroy()});this.tweens.add({targets:o,angle:o.angle+12,duration:120,yoyo:true,repeat:5})}
  tap(o){if(this.state!=='play'||o.found)return;const r=this.rows.find(r=>r.k===o.k);
    if(!r||r.got>=r.n){host.tone(420,.08);this.tweens.add({targets:o,angle:o.angle+14,duration:80,yoyo:true,repeat:2});host.speak((r?'':'이건 ')+ITEMS[o.k][0]+(r?'는 다 찾았어요!':'!'));return}
    o.found=true;r.got++;this.idle();host.tone(700+r.got*60,.09);host.tone(1000+r.got*60,.12,.08);host.buzz&&host.buzz(12);this.sp.explode(14,o.x,o.y);
    const badge=this.add.text(o.x,o.y-70,String(r.got),{fontFamily:'sans-serif',fontSize:'54px',fontStyle:'900',color:'#fff',stroke:'#3D8BFF',strokeThickness:10}).setOrigin(.5).setDepth(45);this.grp.push(badge);
    this.tweens.add({targets:badge,y:badge.y-30,duration:300,ease:'Back.out'});this.tweens.add({targets:badge,alpha:0,scale:.6,delay:1300,duration:400});
    this.tweens.add({targets:o,scale:o.s0*1.35,duration:160,yoyo:true,onComplete:()=>{const c=this.add.image(o.x+o.displayWidth*.32,o.y+o.displayHeight*.32,'ring').setScale(.32).setDepth(44);this.grp.push(c);o.setAlpha(.55)}});
    const fly=this.add.image(o.x,o.y,'i_'+o.k).setScale(o.s0).setDepth(55);this.grp.push(fly);this.tweens.add({targets:fly,x:r.ic.x,y:r.ic.y,scale:.2,duration:520,ease:'Quad.in',onComplete:()=>{fly.destroy();this.drawDots(r);this.tweens.add({targets:r.ic,scale:.46,duration:120,yoyo:true})}});
    if(r.got<r.n){host.speak(NUM[r.got]+'!');return}
    host.speak(NUM[r.got]+'! '+ITEMS[r.k][0]+' '+NUM[r.n]+', 다 찾았어요!');this.time.delayedCall(560,()=>{r.chk.setVisible(true).setScale(0);this.tweens.add({targets:r.chk,scale:1,duration:300,ease:'Back.out'});r.num.setColor('#3CC47C');this.sp.explode(20,r.ic.x,r.ic.y)});
    if(this.rows.every(r=>r.got>=r.n))this.win()}
  win(){this.state='win';this.hintT&&this.hintT.remove();this.time.delayedCall(1600,()=>{this.conf.explode(80,PW/2,H*.3);host.tone(880,.1);host.tone(1100,.1,.1);host.tone(1320,.3,.2);
      host.speak('모두 찾았어요! 우와, 세기 박사!');host.onStar&&host.onStar();this.round++;
      const b=this.add.container(PW/2,H/2),bg=this.add.graphics();bg.fillStyle(0xffffff,.96);bg.fillRoundedRect(-250,-110,500,220,40);bg.lineStyle(7,0xFFC83D);bg.strokeRoundedRect(-250,-110,500,220,40);
      const t=this.add.text(0,-46,'다 찾았어요!',{fontFamily:'sans-serif',fontSize:'54px',fontStyle:'900',color:'#FF6FB5'}).setOrigin(.5);
      const mk=(x,lab,col,fn)=>{const c=this.add.container(x,50),g=this.add.graphics();g.fillStyle(col);g.fillRoundedRect(-105,-36,210,72,36);c.add([g,this.add.text(0,0,lab,{fontFamily:'sans-serif',fontSize:'32px',fontStyle:'900',color:'#fff'}).setOrigin(.5)]);c.setSize(210,72).setInteractive({useHandCursor:true});c.on('pointerdown',fn);return c};
      b.add([bg,t,mk(-118,'또 찾기 ▶',0x3CC47C,()=>{host.tone(600,.08);this.start(this.ti)}),mk(118,'다른 곳',0x3D8BFF,()=>{host.tone(600,.08);this.chooser()})]);b.setDepth(70).setScale(.3);this.tweens.add({targets:b,scale:1,duration:350,ease:'Back.out'});this.grp.push(b)})}
}
window.SeekGame={start(parent,h){host=h;if(game){game.destroy(true);game=null}
    game=new Phaser.Game({type:Phaser.AUTO,parent,width:W,height:H,backgroundColor:'#FFF6E0',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},input:{activePointers:3},banner:false,scene:[Seek]});return game},
  stop(){if(game){try{game.destroy(true)}catch(e){}game=null}},get game(){return game}};
})();
