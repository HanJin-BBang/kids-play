/* 콕콕 네일 가게 (Phaser 3)
   매니큐어 병을 고르고 손톱을 쓱쓱 → 손톱 모양대로 칠해져요. 무늬·보석 스티커·반지·드라이어·찰칵 사진!
   host: {speak, tone, noise, sweep, buzz, level, onDone, onStar} */
(function(){
'use strict';
const W=1280,H=720,I='#2B2D42';
const B64=s=>'data:image/svg+xml;base64,'+btoa(s.replace(/[^\x00-\x7F]/g,c=>'&#'+c.codePointAt(0)+';'));
const sv=(vb,w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${b}</svg>`;
const HX=140,HY=0;/* 손 그림 왼쪽 위 (KArt.hand 720×720) */
const NAIL=KArt.NAILS.map(n=>{const r=n.a*Math.PI/180,d=n.ry+(n.a<-20?40:72);return {x:HX+n.x,y:HY+n.y,a:n.a,rx:n.rx,ry:n.ry,ring:{x:HX+n.x-Math.sin(r)*d,y:HY+n.y+Math.cos(r)*d}}});
const COLS=['#F2545B','#FF8FC1','#FFB3C6','#FF9F43','#FFD93D','#7BD389','#2EC4B6','#6EC6F0','#3D7BE0','#9B6BE0','#C9B6F2','#2B2D42'];
function bottle(c){return sv('0 0 80 110',80,110,`<rect x="28" y="4" width="24" height="30" rx="6" fill="#2B2D42"/><rect x="14" y="32" width="52" height="70" rx="18" fill="${c}" stroke="${I}" stroke-width="5"/><rect x="22" y="40" width="10" height="40" rx="5" fill="#fff" opacity=".5"/>`)}
const PAT={dots:`${[[0,-24],[-12,-6],[12,-6],[0,12],[-12,28],[12,28]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#fff"/>`).join('')}`,stripe:`${[-30,-12,6,24].map(y=>`<rect x="-30" y="${y}" width="60" height="7" fill="#fff" opacity=".9" transform="rotate(-20)"/>`).join('')}`,
  heart:`${[[0,-18],[-10,14],[12,22]].map(([x,y])=>`<path transform="translate(${x} ${y}) scale(.5)" d="M0 12 C-20 0 -16 -14 -8 -14 C-3 -14 -1 -10 0 -7 C1 -10 3 -14 8 -14 C16 -14 20 0 0 12 Z" fill="#fff"/>`).join('')}`,
  star:`${[[0,-18],[-10,10],[11,22]].map(([x,y])=>`<path transform="translate(${x} ${y}) scale(.45)" d="M0 -16 L5 -5 L16 -4 L8 4 L10 15 L0 9 L-10 15 L-8 4 L-16 -4 L-5 -5 Z" fill="#FFF3B0"/>`).join('')}`,
  french:`<path d="M-30 -40 L30 -40 L30 -22 Q0 -10 -30 -22 Z" fill="#fff"/>`,rainbow:`${['#F2545B','#FF9F43','#FFD93D','#5BC27A','#3D7BE0','#9B6BE0'].map((c,i)=>`<rect x="-30" y="${-40+i*14}" width="60" height="14" fill="${c}" opacity=".85"/>`).join('')}`,
  glitter:`${[...Array(26)].map((_,i)=>`<circle cx="${((i*37)%56)-28}" cy="${((i*53)%80)-40}" r="${1.5+i%3}" fill="${['#fff','#FFF3B0','#FFD1E8'][i%3]}"/>`).join('')}`,check:`${[...Array(12)].map((_,i)=>`<rect x="${-30+(i%3)*20+(Math.floor(i/3)%2?10:0)}" y="${-40+Math.floor(i/3)*20}" width="10" height="10" fill="#fff" opacity=".9"/>`).join('')}`};
const patSVG=k=>sv('-30 -42 60 84',60,84,`<defs><clipPath id="c"><ellipse cx="0" cy="0" rx="26" ry="38"/></clipPath></defs><g clip-path="url(#c)">${PAT[k]}</g>`);
const STK={hgem:`<path d="M0 14 C-22 0 -18 -16 -9 -16 C-4 -16 -1 -12 0 -8 C1 -12 4 -16 9 -16 C18 -16 22 0 0 14 Z" fill="#FF6B9A" stroke="${I}" stroke-width="3"/><path d="M-8 -9 L-3 -4" stroke="#fff" stroke-width="3"/>`,sgem:`<path d="M0 -18 L6 -6 L18 -4 L9 5 L11 17 L0 11 L-11 17 L-9 5 L-18 -4 L-6 -6 Z" fill="#FFD93D" stroke="${I}" stroke-width="3"/>`,
  dia:`<path d="M-14 -6 L-6 -14 L6 -14 L14 -6 L0 14 Z" fill="#9FE3FF" stroke="${I}" stroke-width="3"/><path d="M-14 -6 L14 -6 M-6 -14 L0 14 L6 -14" stroke="#fff" stroke-width="2"/>`,flower:`${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-8" rx="6" ry="9" fill="#fff" stroke="${I}" stroke-width="2" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#FFD93D"/>`,
  bow:`<path d="M0 0 L-16 -10 L-16 10 Z M0 0 L16 -10 L16 10 Z" fill="#F2545B" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><circle r="5" fill="#F2545B" stroke="${I}" stroke-width="3"/>`,pearl:`<circle r="10" fill="#FFF8F0" stroke="#C9B6A0" stroke-width="3"/><circle cx="-3" cy="-3" r="3" fill="#fff"/>`,
  moon:`<path d="M4 -14 A14 14 0 1 0 12 8 A11 11 0 1 1 4 -14 Z" fill="#FFE27A" stroke="${I}" stroke-width="3"/>`,cherry:`<path d="M-6 0 Q0 -18 8 -16" stroke="#2E7D3A" stroke-width="3" fill="none"/><circle cx="-6" cy="6" r="7" fill="#F2545B" stroke="${I}" stroke-width="2.5"/><circle cx="8" cy="4" r="7" fill="#F2545B" stroke="${I}" stroke-width="2.5"/>`};
const RINGS={gold:['#FFD93D','#E0A800',''],silver:['#E3E9F3','#9AA3B5',''],heart:['#FFB3C6','#F2545B','<path transform="translate(0 -20) scale(.6)" d="M0 12 C-20 0 -16 -14 -8 -14 C-3 -14 -1 -10 0 -7 C1 -10 3 -14 8 -14 C16 -14 20 0 0 12 Z" fill="#F2545B" stroke="#2B2D42" stroke-width="3"/>'],gem:['#FFD93D','#E0A800','<path transform="translate(0 -22)" d="M-10 -4 L-4 -10 L4 -10 L10 -4 L0 10 Z" fill="#9FE3FF" stroke="#2B2D42" stroke-width="3"/>']};
const ringSVG=k=>{const [a,b,x]=RINGS[k];return sv('-50 -40 100 70',100,70,`<ellipse cx="0" cy="6" rx="42" ry="14" fill="none" stroke="${I}" stroke-width="14"/><ellipse cx="0" cy="6" rx="42" ry="14" fill="none" stroke="${a}" stroke-width="9"/><path d="M-30 -2 Q0 -8 30 -2" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>${x}`)};
const TAB={polish:bottle('#FF8FC1'),pattern:sv('0 0 80 80',80,80,`<rect x="10" y="10" width="60" height="60" rx="16" fill="#9B6BE0" stroke="${I}" stroke-width="5"/>${[[26,28],[54,28],[40,44],[26,58],[54,58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`).join('')}`),
  sticker:sv('-40 -40 80 80',80,80,`<circle r="34" fill="#FFF3B0" stroke="${I}" stroke-width="5"/>${STK.dia.replace(/stroke-width="3"/g,'stroke-width="3"')}`),ring:ringSVG('gem'),
  dryer:sv('0 0 100 100',100,100,`<path d="M84 26 L44 56" stroke="${I}" stroke-width="40" stroke-linecap="round"/><path d="M84 26 L44 56" stroke="#9B6BE0" stroke-width="30" stroke-linecap="round"/><path d="M44 56 L18 76" stroke="${I}" stroke-width="26" stroke-linecap="round"/><path d="M44 56 L18 76" stroke="#C9B6F2" stroke-width="17" stroke-linecap="round"/><path d="M78 44 L90 70" stroke="${I}" stroke-width="16" stroke-linecap="round"/>`),
  camera:sv('0 0 110 90',110,90,`<rect x="6" y="18" width="98" height="66" rx="16" fill="#3D7BE0" stroke="${I}" stroke-width="6"/><rect x="36" y="6" width="38" height="18" rx="6" fill="#3D7BE0" stroke="${I}" stroke-width="5"/><circle cx="55" cy="52" r="20" fill="#BFE6FA" stroke="${I}" stroke-width="5"/><circle cx="90" cy="32" r="5" fill="#FFD93D"/>`)};
const MISC={brush:sv('0 0 60 160',60,160,`<rect x="18" y="0" width="24" height="90" rx="8" fill="#2B2D42"/><path d="M22 90 L38 90 L34 150 Q30 158 26 150 Z" fill="#8B5A2B"/>`),dab:sv('0 0 40 40',40,40,`<defs><radialGradient id="r"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="20" cy="20" r="20" fill="url(#r)"/>`),
  fill:sv('-30 -42 60 84',60,84,`<ellipse cx="0" cy="0" rx="27" ry="39" fill="#fff"/>`),shine:sv('-30 -42 60 84',60,84,`<path d="M-14 -26 Q-18 -6 -14 12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/><circle cx="10" cy="-26" r="4" fill="#fff" opacity=".8"/>`),
  star:sv('-26 -26 52 52',52,52,`<path d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z" fill="#FFF7C2" stroke="#FFD93D" stroke-width="3"/>`),wind:sv('0 0 80 20',80,20,`<path d="M4 10 Q30 2 50 10 T76 10" stroke="#C9B6F2" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  bg:sv('0 0 1280 720',1280,720,`<defs><pattern id="p" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="#FFF0F6"/><circle cx="18" cy="18" r="6" fill="#FFD1E8"/><circle cx="52" cy="52" r="4" fill="#E9D3F7"/></pattern></defs><rect width="1280" height="720" fill="url(#p)"/><rect x="0" y="600" width="1280" height="120" fill="#F7C6DA"/><path d="M0 600 L1280 600" stroke="#E79BBE" stroke-width="6"/>`)};

let game=null,host=null;
class Nail extends Phaser.Scene{
  constructor(){super('nail')}
  preload(){const L=this.load,ld=(k,s,w,h)=>L.svg(k,B64(s),{width:w,height:h});ld('bg',MISC.bg,1280,720);ld('hand',KArt.hand(),720,720);COLS.forEach((c,i)=>ld('b'+i,bottle(c),80,110));Object.keys(PAT).forEach(k=>ld('p_'+k,patSVG(k),60,84));
    Object.keys(STK).forEach(k=>ld('s_'+k,sv('-22 -22 44 44',44,44,STK[k]),44,44));Object.keys(RINGS).forEach(k=>ld('r_'+k,ringSVG(k),100,70));Object.keys(TAB).forEach(k=>ld('t_'+k,TAB[k],100,100));
    ld('brush',MISC.brush,60,160);ld('dab',MISC.dab,40,40);ld('fill',MISC.fill,60,84);ld('shine',MISC.shine,60,84);ld('star',MISC.star,52,52);ld('wind',MISC.wind,80,20);
    const bar=this.add.graphics();L.on('progress',v=>{bar.clear();bar.fillStyle(0xffffff,1).fillRoundedRect(440,350,400,24,12);bar.fillStyle(0xFF8FC1,1).fillRoundedRect(444,354,392*v,16,8)});L.on('complete',()=>bar.destroy())}
  create(){this.add.image(640,360,'bg');this.add.image(HX+360,HY+360,'hand').setDepth(1);
    this.nails=NAIL.map((n,i)=>{const rt=this.add.renderTexture(n.x,n.y,n.rx*2+8,n.ry*2+8).setRotation(n.a*Math.PI/180).setDepth(2);const pts=[];for(let y=-n.ry;y<=n.ry;y+=7)for(let x=-n.rx;x<=n.rx;x+=7)if((x/n.rx)**2+(y/n.ry)**2<.8)pts.push({x,y,d:false});
      const shine=this.add.image(n.x,n.y,'shine').setDisplaySize(n.rx*2,n.ry*2).setRotation(n.a*Math.PI/180).setDepth(4).setAlpha(.55);return Object.assign({},n,{rt,pts,col:null,pat:null,stk:[],ring:null,shine,done:false})});
    this.starE=this.add.particles(0,0,'star',{speed:{min:80,max:260},lifespan:700,scale:{start:.9,end:0},rotate:{min:0,max:360},emitting:false}).setDepth(90);
    this.windE=this.add.particles(0,0,'wind',{angle:{min:110,max:140},speed:{min:400,max:600},lifespan:400,alpha:{start:.9,end:0},emitting:false}).setDepth(60);
    this.tool=this.add.image(0,0,'brush').setDepth(70).setVisible(false).setOrigin(.5,.95).setAngle(-20);this.col=1;this.tab='polish';this.drawTabs();this.drawTray();
    this.input.on('pointerdown',p=>this.down(p));this.input.on('pointermove',p=>this.move(p));this.input.on('pointerup',()=>{this.tool.setVisible(false);this.windE.emitting=false;this.drying=0});
    host.speak('네일 가게에 왔어요! 매니큐어 색을 고르고 손톱을 쓱쓱 칠해요')}
  drawTabs(){if(this.tabs)this.tabs.destroy();const c=this.tabs=this.add.container(0,0).setDepth(80);const T=['polish','pattern','sticker','ring','dryer','camera'];
    T.forEach((k,i)=>{const x=900+i*62,on=this.tab===k;const g=this.add.graphics();g.fillStyle(on?0xFFF3B0:0xffffff,1).fillRoundedRect(x-28,24,56,56,16).lineStyle(on?5:4,on?0xF2545B:0x2B2D42,1).strokeRoundedRect(x-28,24,56,56,16);
      const im=this.add.image(x,52,'t_'+k).setDisplaySize(44,44);const z=this.add.zone(x,52,60,60).setInteractive({useHandCursor:true});z.on('pointerdown',()=>this.setTab(k));c.add([g,im,z])})}
  setTab(k){host.tone(700,.06,0,.1);if(k==='camera'){this.photo();return}this.tab=k;this.drawTabs();this.drawTray();host.speak({polish:'매니큐어',pattern:'무늬를 골라서 손톱을 콕',sticker:'보석을 끌어서 손톱에 붙여요',ring:'반지를 콕 누르면 손가락에 쏙',dryer:'드라이어로 쓱쓱 말려요'}[k])}
  drawTray(){if(this.tray)this.tray.destroy();const c=this.tray=this.add.container(0,0).setDepth(80);const g=this.add.graphics();g.fillStyle(0xffffff,.92).fillRoundedRect(870,96,386,500,30).lineStyle(5,0x2B2D42,1).strokeRoundedRect(870,96,386,500,30);c.add(g);
    const grid=(items,cols,sz,fn,sel)=>items.forEach((it,i)=>{const x=870+386/(cols)*(i%cols+.5),y=150+Math.floor(i/cols)*(sz+20);const im=this.add.image(x,y,it).setDisplaySize(sz*.8,sz*.8*(this.textures.get(it).source[0].height/this.textures.get(it).source[0].width));
      if(sel===i){const r=this.add.circle(x,y,sz*.55).setStrokeStyle(6,0xF2545B);c.add(r)}im.setInteractive({useHandCursor:true});im.on('pointerdown',p=>fn(i,im,p));c.add(im)});
    if(this.tab==='polish')grid(COLS.map((_,i)=>'b'+i),4,96,i=>{this.col=i;host.tone(500+i*40,.08,0,.1);this.drawTray();host.speak('이 색으로 쓱쓱!')},this.col);
    if(this.tab==='pattern'){this.patSel=this.patSel??0;grid(Object.keys(PAT).map(k=>'p_'+k),4,96,i=>{this.patSel=i;host.tone(600+i*30,.08,0,.1);this.drawTray()},this.patSel)}
    if(this.tab==='sticker')grid(Object.keys(STK).map(k=>'s_'+k),4,96,(i,im,p)=>this.grabSticker(Object.keys(STK)[i],p));
    if(this.tab==='ring')grid(Object.keys(RINGS).map(k=>'r_'+k),2,140,i=>this.putRing(Object.keys(RINGS)[i]));
    if(this.tab==='dryer'){const im=this.add.image(1063,330,'t_dryer').setScale(2);c.add(im);this.tweens.add({targets:im,angle:8,duration:400,yoyo:true,repeat:-1})}}
  nailAt(x,y,grow){for(const n of this.nails){const r=-n.a*Math.PI/180,dx=x-n.x,dy=y-n.y,lx=dx*Math.cos(r)-dy*Math.sin(r),ly=dx*Math.sin(r)+dy*Math.cos(r);if((lx/(n.rx*(grow||1)))**2+(ly/(n.ry*(grow||1)))**2<1)return {n,lx,ly}}return null}
  down(p){if(p.x>860&&p.y<600)return;this.move(p,true);if(this.tab==='pattern'){const h=this.nailAt(p.x,p.y,1.4);if(h)this.putPattern(h.n)}}
  move(p,first){if(!p.isDown||(p.x>860&&p.y<600))return;
    if(this.tab==='polish'){this.tool.setVisible(true).setPosition(p.x+8,p.y-6);const h=this.nailAt(p.x,p.y,1.05);if(!h)return;const n=h.n,c=COLS[this.col];if(n.col!==c){if(n.col&&n.done){n.rt.clear();n.pts.forEach(q=>q.d=false);n.done=false}n.col=c}
      const tint=parseInt(c.slice(1),16);if((h.lx/n.rx)**2+(h.ly/n.ry)**2<.9)n.rt.stamp('dab',null,h.lx+n.rx+4,h.ly+n.ry+4,{tint,scale:.9});n.pts.forEach(q=>{if(!q.d&&Math.hypot(q.x-h.lx,q.y-h.ly)<14)q.d=true});
      if(Math.random()<.25)host.noise(.05,3000,'bandpass',.12);const cov=n.pts.filter(q=>q.d).length/n.pts.length;if(cov>.62&&!n.done){n.done=true;n.rt.clear();n.rt.stamp('fill',null,n.rx+4,n.ry+4,{tint,scaleX:n.rx*2/60,scaleY:n.ry*2/84});this.starE.explode(8,n.x,n.y);host.tone(1318,.08,0,.12);host.buzz&&host.buzz(12);
        const all=this.nails.every(x=>x.done);host.speak(all?'손톱 다섯 개 모두 예뻐요!':['예쁘다!','반짝반짝!','다른 손톱도 칠해요'][Math.floor(Math.random()*3)])}}
    if(this.tab==='dryer'){this.windE.setPosition(p.x+30,p.y-40);this.windE.emitting=true;this.drying=(this.drying||0)+1;if(this.drying%4===0)host.noise(.12,700,'lowpass',.35);if(this.drying===60){this.nails.forEach((n,i)=>this.time.delayedCall(i*120,()=>{this.starE.explode(6,n.x,n.y);this.tweens.add({targets:n.shine,alpha:1,duration:200,yoyo:true})}));host.speak('반짝반짝 다 말랐어요!');[988,1318,1568].forEach((f,i)=>host.tone(f,.1,i*.08,.12))}}}
  putPattern(n){const k=Object.keys(PAT)[this.patSel||0];if(n.pat)n.pat.destroy();n.pat=this.add.image(n.x,n.y,'p_'+k).setDisplaySize(n.rx*2,n.ry*2).setRotation(n.a*Math.PI/180).setDepth(3);this.tweens.add({targets:n.pat,alpha:{from:0,to:1},duration:250});
    this.starE.explode(5,n.x,n.y);host.tone(1000+Math.random()*300,.07,0,.1);if(!n.col)host.speak('매니큐어를 먼저 칠하면 더 예뻐요')}
  grabSticker(k,p){const s=this.add.image(p.x,p.y,'s_'+k).setDepth(75).setScale(1.3);host.tone(800,.06);const mv=q=>s.setPosition(q.x,q.y);this.input.on('pointermove',mv);
    this.input.once('pointerup',q=>{this.input.off('pointermove',mv);let h=this.nailAt(q.x,q.y,1.5);let n=h&&h.n;if(!n||Math.hypot(q.x-p.x,q.y-p.y)<20)n=this.nails.find(x=>x.stk.length<1)||this.nails.find(x=>x.stk.length<3);
      if(!n||n.stk.length>=3){s.destroy();return}const off=n.stk.length,r=n.a*Math.PI/180,ly=-n.ry*.35+off*n.ry*.35,tx=n.x-Math.sin(r)*-ly,ty=n.y+Math.cos(r)*ly;
      this.tweens.add({targets:s,x:tx,y:ty,scale:.62,angle:n.a,duration:250,ease:'Back.out',onComplete:()=>{s.setDepth(5);this.starE.explode(6,tx,ty);host.tone(1200,.06,0,.12);host.buzz&&host.buzz(10)}});n.stk.push(s)})}
  putRing(k){const n=this.nails.find(x=>!x.ring)||this.nails[Math.floor(Math.random()*5)];if(n.ring)n.ring.destroy();const r=this.add.image(1063,300,'r_'+k).setDepth(6).setScale(1.2);n.ring=r;
    const tgt=NAIL[this.nails.indexOf(n)].ring;this.tweens.add({targets:r,x:tgt.x,y:tgt.y,scale:.72,angle:n.a,duration:420,ease:'Back.out',onComplete:()=>{this.starE.explode(8,tgt.x,tgt.y);host.tone(1568,.1,0,.12);host.tone(2093,.1,.08,.1)}});host.speak('반지 쏙!')}
  photo(){host.noise(.06,4000,'highpass',.8);host.tone(1200,.05,.05,.1);const fl=this.add.rectangle(640,360,1280,720,0xffffff,1).setDepth(200);this.tweens.add({targets:fl,alpha:0,duration:500,onComplete:()=>fl.destroy()});
    const fr=this.add.graphics().setDepth(150);fr.lineStyle(16,0xffffff,1).strokeRoundedRect(HX+40,HY-10,640,640,20).lineStyle(5,0x2B2D42,1).strokeRoundedRect(HX+32,HY-18,656,656,24);this.tweens.add({targets:fr,alpha:{from:1,to:0},delay:1800,duration:600,onComplete:()=>fr.destroy()});
    for(let i=0;i<4;i++)this.time.delayedCall(300+i*180,()=>this.starE.explode(12,HX+100+Math.random()*500,HY+100+Math.random()*300));host.speak('찰칵! 정말 예쁜 손톱이에요!');host.onStar&&host.onStar();this.time.delayedCall(2300,()=>host.onDone&&host.onDone())}
}
window.NailGame={start(parent,h){host=h;if(game){game.destroy(true);game=null}
    game=new Phaser.Game({type:Phaser.AUTO,parent,width:W,height:H,backgroundColor:'#FFF0F6',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},input:{activePointers:4},banner:false,scene:[Nail]});return game},
  stop(){if(game){try{game.destroy(true)}catch(e){}game=null}},get game(){return game}};
})();
