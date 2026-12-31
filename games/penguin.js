/* 콕콕 펭귄 얼음 깨기 (Phaser 3 + Matter 물리엔진)
   얼음 다리를 망치로 콕 → 얼음이 빠지고, 버티던 얼음이 기울고 무너지면 펭귄이 풍덩!
   혼자 하기 / 곰돌이랑 / 둘이서. host: {speak, tone, noise, sweep, buzz, level, onDone, onStar} */
(function(){
'use strict';
const W=1280,H=720,I='#2B2D42';
const B64=s=>'data:image/svg+xml;base64,'+btoa(s.replace(/[^\x00-\x7F]/g,c=>'&#'+c.codePointAt(0)+';'));
const ICE=(blue)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 76" width="100" height="76"><defs><linearGradient id="g" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${blue?'#B5D8FF':'#FFFFFF'}"/><stop offset=".6" stop-color="${blue?'#6FA6EE':'#E2F0FA'}"/><stop offset="1" stop-color="${blue?'#3F74CF':'#B9D6EC'}"/></linearGradient></defs>
  <rect x="3" y="3" width="94" height="70" rx="12" fill="url(#g)" stroke="#2E5E8C" stroke-width="5"/><path d="M14 16 L50 12" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/><rect x="14" y="24" width="30" height="20" rx="6" fill="#fff" opacity="${blue?.25:.5}"/>${blue?'<circle cx="74" cy="22" r="4" fill="#fff"/><circle cx="66" cy="54" r="3" fill="#fff" opacity=".8"/>':''}</svg>`;
const CRACK=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 76" width="100" height="76"><path d="M20 20 L44 40 L38 52 L58 64 M44 40 L66 30 L80 44" stroke="#1B4F7A" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PEN=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -112 120 120" width="120" height="120"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A4A78"/><stop offset=".5" stop-color="#26304D"/><stop offset="1" stop-color="#161D33"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#DCE8F4"/></linearGradient></defs>
  <ellipse cx="-15" cy="-3" rx="15" ry="7" fill="#FF9F1C" stroke="#B35F00" stroke-width="3"/><ellipse cx="15" cy="-3" rx="15" ry="7" fill="#FF9F1C" stroke="#B35F00" stroke-width="3"/>
  <path d="M-33 -66 Q-62 -44 -50 -14 Q-36 -26 -30 -50 Z" fill="#26304D" stroke="#141A2C" stroke-width="3"/><path d="M33 -66 Q62 -44 50 -14 Q36 -26 30 -50 Z" fill="#26304D" stroke="#141A2C" stroke-width="3"/>
  <ellipse cx="0" cy="-50" rx="39" ry="50" fill="url(#b)" stroke="#141A2C" stroke-width="3.5"/><path d="M-27 -44 Q-30 -82 0 -84 Q30 -82 27 -44 Q26 -8 0 -6 Q-26 -8 -27 -44 Z" fill="url(#w)"/><ellipse cx="-17" cy="-80" rx="7" ry="13" fill="#fff" opacity=".3" transform="rotate(-25 -17 -80)"/>
  <circle cx="-12" cy="-70" r="9" fill="#fff" stroke="#141A2C" stroke-width="2.5"/><circle cx="12" cy="-70" r="9" fill="#fff" stroke="#141A2C" stroke-width="2.5"/><circle cx="-10" cy="-69" r="5" fill="#141A2C"/><circle cx="10" cy="-69" r="5" fill="#141A2C"/><circle cx="-8" cy="-71" r="1.8" fill="#fff"/><circle cx="12" cy="-71" r="1.8" fill="#fff"/>
  <ellipse cx="-22" cy="-57" rx="6" ry="4" fill="#FF8FA3" opacity=".8"/><ellipse cx="22" cy="-57" rx="6" ry="4" fill="#FF8FA3" opacity=".8"/><path d="M-10 -61 Q0 -66 10 -61 Q0 -50 -10 -61 Z" fill="#FFA62B" stroke="#B35F00" stroke-width="2.5"/>
  <path d="M-31 -47 Q0 -36 31 -47 L30 -38 Q0 -27 -30 -38 Z" fill="#F2545B" stroke="#8E2430" stroke-width="2.5"/><path d="M12 -38 L20 -16 L30 -20 L22 -40 Z" fill="#F2545B" stroke="#8E2430" stroke-width="2.5"/></svg>`;
const PEN_SCARED=PEN.replace('<circle cx="-10" cy="-69" r="5" fill="#141A2C"/><circle cx="10" cy="-69" r="5" fill="#141A2C"/>','<circle cx="-12" cy="-72" r="3" fill="#141A2C"/><circle cx="12" cy="-72" r="3" fill="#141A2C"/><path d="M38 -96 Q44 -84 38 -80 Q32 -84 38 -96 Z" fill="#9ED8FF" stroke="#3D7BE0" stroke-width="2"/>').replace('<path d="M-10 -61 Q0 -66 10 -61 Q0 -50 -10 -61 Z"','<ellipse cx="0" cy="-58" rx="8" ry="6"');
const HAMMER=(c,d)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 120" width="170" height="120"><path d="M50 60 L160 112" stroke="#5A3A1E" stroke-width="18" stroke-linecap="round"/><path d="M50 60 L160 112" stroke="#C98A45" stroke-width="10" stroke-linecap="round"/><rect x="4" y="22" width="92" height="56" rx="16" fill="${c}" stroke="${I}" stroke-width="6"/><rect x="-4" y="16" width="18" height="68" rx="7" fill="${d}" stroke="${I}" stroke-width="6"/><rect x="86" y="16" width="18" height="68" rx="7" fill="${d}" stroke="${I}" stroke-width="6"/><rect x="22" y="30" width="54" height="12" rx="6" fill="#fff" opacity=".55"/></svg>`;
const ROCK=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 360" width="160" height="360"><path d="M20 360 L10 120 Q8 60 50 40 Q90 20 130 50 Q156 80 150 140 L142 360 Z" fill="#8E96A8" stroke="${I}" stroke-width="7"/><path d="M10 120 Q8 60 50 40 Q90 20 130 50 Q156 80 150 140 Q120 110 80 120 Q40 130 10 120 Z" fill="#fff" stroke="${I}" stroke-width="5"/><path d="M40 200 L70 220 M100 260 L120 240" stroke="#6E7690" stroke-width="5" stroke-linecap="round"/></svg>`;
function bgSVG(){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FDCFF"/><stop offset="1" stop-color="#E8F7FF"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5EC4F2"/><stop offset="1" stop-color="#1F6FB0"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#s)"/><circle cx="1120" cy="90" r="46" fill="#FFE27A" stroke="#F4B400" stroke-width="5"/>
  <path d="M0 360 L120 230 L200 300 L320 180 L460 320 L600 220 L760 330 L900 200 L1040 320 L1160 240 L1280 330 L1280 560 L0 560 Z" fill="#DDF1FF" stroke="#9CC8E8" stroke-width="5" stroke-linejoin="round"/>
  <path d="M320 180 L350 230 L330 224 L310 250 L294 214 Z M900 200 L926 244 L906 238 L888 262 L874 228 Z" fill="#fff"/>
  <rect y="560" width="1280" height="160" fill="url(#w)"/>${[[80,600],[380,640],[700,610],[1000,650],[1200,600],[560,690]].map(([x,y])=>`<path d="M${x} ${y} q24 -10 48 0" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>`).join('')}</svg>`}
const FACE={bear:`<circle cx="-26" cy="-26" r="13" fill="#B07A4C" stroke="${I}" stroke-width="4"/><circle cx="26" cy="-26" r="13" fill="#B07A4C" stroke="${I}" stroke-width="4"/><circle r="36" fill="#C98A5B" stroke="${I}" stroke-width="4"/><ellipse cx="0" cy="12" rx="17" ry="13" fill="#F1D2AE" stroke="${I}" stroke-width="3"/><ellipse cx="0" cy="5" rx="7" ry="5" fill="${I}"/><circle cx="-13" cy="-7" r="5" fill="${I}"/><circle cx="13" cy="-7" r="5" fill="${I}"/>`,
  rabbit:`<path d="M-16 -22 Q-26 -70 -12 -74 Q0 -70 -4 -26 Z" fill="#fff" stroke="${I}" stroke-width="4"/><path d="M16 -22 Q26 -70 12 -74 Q0 -70 4 -26 Z" fill="#fff" stroke="${I}" stroke-width="4"/><circle r="34" fill="#fff" stroke="${I}" stroke-width="4"/><ellipse cx="0" cy="8" rx="5" ry="4" fill="#FF8FA3" stroke="${I}" stroke-width="2"/><circle cx="-12" cy="-5" r="5" fill="${I}"/><circle cx="12" cy="-5" r="5" fill="${I}"/><ellipse cx="-21" cy="8" rx="6" ry="4" fill="#FF8FA3"/><ellipse cx="21" cy="8" rx="6" ry="4" fill="#FF8FA3"/>`,
  dog:`<path d="M-30 -24 Q-46 -10 -38 18 Q-26 14 -22 -10 Z" fill="#8B5A2B" stroke="${I}" stroke-width="4"/><path d="M30 -24 Q46 -10 38 18 Q26 14 22 -10 Z" fill="#8B5A2B" stroke="${I}" stroke-width="4"/><circle r="34" fill="#F4C98E" stroke="${I}" stroke-width="4"/><ellipse cx="0" cy="12" rx="15" ry="11" fill="#FFF1DC" stroke="${I}" stroke-width="3"/><ellipse cx="0" cy="5" rx="7" ry="5" fill="${I}"/><circle cx="-12" cy="-6" r="5" fill="${I}"/><circle cx="12" cy="-6" r="5" fill="${I}"/>`};
const faceSVG=k=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -80 100 130" width="100" height="130">${FACE[k]}</svg>`;
const SHARD=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path d="M2 20 L12 2 L22 16 Z" fill="#E2F0FA" stroke="#2E5E8C" stroke-width="2"/></svg>`;
const DROP=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -14 20 26" width="20" height="26"><path d="M0 -12 Q9 0 0 10 Q-9 0 0 -12 Z" fill="#9ED8FF" stroke="#2E86C9" stroke-width="2"/></svg>`;
const STAR=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-26 -26 52 52" width="52" height="52"><path d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z" fill="#FFF7C2" stroke="#FFD93D" stroke-width="3"/></svg>`;
const RING=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 70" width="140" height="70"><ellipse cx="70" cy="35" rx="60" ry="24" fill="none" stroke="#2B2D42" stroke-width="22"/><ellipse cx="70" cy="35" rx="60" ry="24" fill="none" stroke="#F2545B" stroke-width="16"/><path d="M22 30 L30 46 M110 46 L118 30" stroke="#fff" stroke-width="14"/></svg>`;
const BTN=(k)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300"><rect x="10" y="10" width="280" height="280" rx="50" fill="#fff" stroke="${I}" stroke-width="8"/>${k==='solo'?`<g transform="translate(150 230) scale(1.3)">${PEN.replace(/<\/?svg[^>]*>/g,'')}</g>`:k==='bear'?`<g transform="translate(100 150) scale(.9)">${FACE.rabbit}</g><g transform="translate(205 150) scale(.9)">${FACE.bear}</g>`:`<g transform="translate(100 150) scale(.9)">${FACE.rabbit}</g><g transform="translate(205 150) scale(.9)">${FACE.dog}</g>`}</svg>`;

let game=null,host=null;
class Pen extends Phaser.Scene{
  constructor(){super('pen')}
  preload(){const L=this.load;L.svg('bg',B64(bgSVG()),{width:1280,height:720});L.svg('iceW',B64(ICE(0)),{width:100,height:76});L.svg('iceB',B64(ICE(1)),{width:100,height:76});L.svg('crack',B64(CRACK),{width:100,height:76});
    L.svg('pen',B64(PEN),{width:120,height:120});L.svg('pen2',B64(PEN_SCARED),{width:120,height:120});L.svg('hamR',B64(HAMMER('#F2545B','#B8323A')),{width:170,height:120});L.svg('hamB',B64(HAMMER('#3D7BE0','#2853A8')),{width:170,height:120});
    L.svg('rock',B64(ROCK),{width:160,height:360});['bear','rabbit','dog'].forEach(k=>L.svg('f_'+k,B64(faceSVG(k)),{width:100,height:130}));L.svg('shard',B64(SHARD),{width:24,height:24});L.svg('drop',B64(DROP),{width:20,height:26});L.svg('star',B64(STAR),{width:52,height:52});L.svg('ring',B64(RING),{width:140,height:70});
    ['solo','bear','two'].forEach(k=>L.svg('btn_'+k,B64(BTN(k)),{width:300,height:300}));
    const bar=this.add.graphics();L.on('progress',v=>{bar.clear();bar.fillStyle(0xffffff,1).fillRoundedRect(440,350,400,24,12);bar.fillStyle(0x3D7BE0,1).fillRoundedRect(444,354,392*v,16,8)});L.on('complete',()=>bar.destroy())}
  create(){this.add.image(640,360,'bg').setDepth(0);this.matter.world.setBounds(-400,-400,2080,1500,64,true,true,false,true);
    this.shardE=this.add.particles(0,0,'shard',{speed:{min:120,max:320},angle:{min:200,max:340},lifespan:700,rotate:{min:0,max:360},scale:{start:1,end:.4},gravityY:700,emitting:false}).setDepth(60);
    this.dropE=this.add.particles(0,0,'drop',{speed:{min:200,max:480},angle:{min:240,max:300},lifespan:900,gravityY:900,scale:{start:1.3,end:.6},emitting:false}).setDepth(61);
    this.starE=this.add.particles(0,0,'star',{speed:{min:150,max:420},lifespan:900,scale:{start:1.1,end:0},rotate:{min:0,max:360},gravityY:300,emitting:false}).setDepth(90);
    this.events.on('postupdate',()=>this.post());this.mode=null;this.menu()}
  menu(){const box=this.add.container(0,0).setDepth(100);this.menuBox=box;box.add(this.add.rectangle(640,360,1280,720,0x2B2D42,.25));
    [['solo','혼자 하기'],['bear','곰돌이랑'],['two','둘이서']].forEach(([k,n],i)=>{const b=this.add.image(300+i*340,340,'btn_'+k).setScale(.85).setInteractive({useHandCursor:true});
      const t=this.add.text(300+i*340,500,n,{fontFamily:'sans-serif',fontSize:'40px',fontStyle:'900',color:'#2B2D42',stroke:'#fff',strokeThickness:8}).setOrigin(.5);
      this.tweens.add({targets:b,y:325,duration:700+i*120,yoyo:true,repeat:-1,ease:'Sine.inOut'});b.on('pointerdown',()=>{host.tone(700,.08,0,.12);box.destroy();this.mode=k;this.build()});box.add([b,t])});
    host.speak('펭귄 얼음 깨기! 혼자 할까, 곰돌이랑 할까, 둘이서 할까?')}
  build(){const lv=host.level,cols=[7,9,9][lv]||9,rows=[2,3,3][lv]||3,bw=100,bh=76,x0=640-(cols-1)*bw/2,y0=330;this.cols=cols;this.rows=rows;
    this.lr=this.add.image(x0-bw/2-70,y0+130,'rock').setDepth(8);this.rr=this.add.image(x0+(cols-1)*bw+bw/2+70,y0+130,'rock').setDepth(8).setFlipX(true);
    this.matter.add.rectangle(this.lr.x,this.lr.y+40,150,330,{isStatic:true,friction:1});this.matter.add.rectangle(this.rr.x,this.rr.y+40,150,330,{isStatic:true,friction:1});
    this.blocks=[];this.joints=[];const M=this.matter;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=x0+c*bw,y=y0+r*bh,blue=lv>0&&Math.random()<.3&&!(r===0&&Math.abs(c-(cols-1)/2)<1);
      const im=M.add.image(x,y,blue?'iceB':'iceW',null,{chamfer:{radius:10},friction:.9,frictionStatic:2,density:.0016,restitution:0,slop:.02}).setDepth(20);im.setData({r,c,blue,hits:0});
      im.setInteractive({useHandCursor:true});im.on('pointerdown',()=>this.tapBlock(im));this.blocks.push(im)}
    const at=(r,c)=>this.blocks.find(b=>b.getData('r')===r&&b.getData('c')===c);const K=.9,L0=0;
    const weld=(a,b,ax,ay,bx,by)=>{const j=M.add.constraint(a.body,b.body,L0,K,{pointA:{x:ax,y:ay},pointB:{x:bx,y:by},damping:.1,render:{visible:false}});j.plugin={a,b};this.joints.push(j)};
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const b=at(r,c);if(c<cols-1){const n=at(r,c+1);weld(b,n,bw/2,-bh/2+10,-bw/2,-bh/2+10);weld(b,n,bw/2,bh/2-10,-bw/2,bh/2-10)}
      if(r<rows-1){const n=at(r+1,c);weld(b,n,-bw/2+12,bh/2,-bw/2+12,-bh/2);weld(b,n,bw/2-12,bh/2,bw/2-12,-bh/2)}}
    for(let r=0;r<rows;r++){[[0,-1],[cols-1,1]].forEach(([c,s])=>{const b=at(r,c);[-bh/2+10,bh/2-10].forEach(oy=>{const j=M.add.worldConstraint(b.body,0,K,{pointA:{x:b.x+s*bw/2,y:b.y+oy},pointB:{x:s*bw/2,y:oy},damping:.1,render:{visible:false}});j.plugin={a:b};this.joints.push(j)})})}
    /* 펭귄 */
    this.pen=M.add.image(640,y0-bh/2-50,'pen',null,{shape:{type:'rectangle',width:70,height:96},chamfer:{radius:30},friction:1,frictionStatic:3,density:.002}).setDepth(30).setFixedRotation();this.pen.setOrigin(.5,.55);
    this.pen.setInteractive();this.pen.on('pointerdown',()=>{host.sweep(700,420,.12,0,.18,'sawtooth');host.sweep(700,420,.12,.16,.15,'sawtooth');this.tweens.add({targets:this.pen,scaleY:.85,duration:90,yoyo:true})});
    this.penY0=this.pen.y;this.fell=false;this.broke=0;this.turn=0;this.settle=this.time.now+900;this.lock=false;
    /* 차례 표시 */
    this.hud=this.add.container(0,0).setDepth(95);this.drawHud();host.speak(this.mode==='solo'?'망치로 얼음을 콕! 펭귄이 떨어지지 않게 조심조심':'한 번씩 번갈아 얼음을 깨요. 펭귄을 떨어뜨리면 져요!');
    if(this.mode==='bear')this.time.delayedCall(1200,()=>this.turnStart())}
  drawHud(){const h=this.hud;h.removeAll(true);const g=this.add.graphics();
    if(this.mode==='solo'){g.fillStyle(0xffffff,.92).fillRoundedRect(24,20,230,80,32).lineStyle(5,0x2B2D42,1).strokeRoundedRect(24,20,230,80,32);h.add([g,this.add.image(70,60,'iceW').setScale(.55),this.add.text(112,32,String(this.broke),{fontFamily:'sans-serif',fontSize:'44px',fontStyle:'900',color:'#2E5E8C'})]);return}
    const names=this.mode==='bear'?['rabbit','bear']:['rabbit','dog'];names.forEach((k,j)=>{const x=j?1180:100,on=j===this.turn&&!this.fell;g.fillStyle(on?0xFFF3B0:0xffffff,.95).fillRoundedRect(x-70,14,140,150,34).lineStyle(on?8:5,j?0x3D7BE0:0xF2545B,1).strokeRoundedRect(x-70,14,140,150,34);
      const f=this.add.image(x,96,'f_'+k).setScale(.9);if(!on)f.setAlpha(.5);h.add(f);if(on)this.tweens.add({targets:f,y:86,duration:400,yoyo:true,repeat:-1});h.add(this.add.image(x+44,40,j?'hamB':'hamR').setScale(.32))});h.addAt(g,0)}
  turnStart(){if(this.fell)return;this.drawHud();if(this.mode==='bear'&&this.turn===1){host.speak('곰돌이 차례!');this.time.delayedCall(1300,()=>this.bearMove())}else if(this.mode!=='solo')host.speak(this.mode==='bear'?'내 차례! 얼음을 콕!':(this.turn?'강아지':'토끼')+' 차례!')}
  bearMove(){if(this.fell)return;const live=this.blocks.filter(b=>b.active&&!b.getData('gone'));if(!live.length)return;
    const smart=[.55,.75,.9][host.level]||.75;const px=this.pen.x;let pool=live.filter(b=>Math.abs(b.x-px)>150);if(!pool.length||Math.random()>smart)pool=live;
    pool.sort((a,b)=>b.y-a.y);const pick=pool[Math.floor(Math.random()*Math.min(pool.length,4))];this.tapBlock(pick,true)}
  tapBlock(b,ai){if(!b.active||b.getData('gone')||this.fell||this.lock||!this.mode)return;if(this.mode==='bear'&&this.turn===1&&!ai)return;if(this.mode==='bear'&&this.turn===0&&ai)return;
    this.lock=true;const blue=this.mode!=='solo'&&this.turn===1;const ham=this.add.image(b.x+70,b.y-40,blue?'hamB':'hamR').setOrigin(.95,.9).setDepth(80).setAngle(-50).setFlipX(true);
    this.tweens.add({targets:ham,angle:8,duration:150,ease:'Quad.in',onComplete:()=>{this.hit(b);this.tweens.add({targets:ham,angle:-30,alpha:0,duration:300,onComplete:()=>ham.destroy()})}})}
  hit(b){host.noise(.09,1100,'bandpass',1.1);host.sweep(220,90,.12,0,.3);host.buzz&&host.buzz(25);this.shardE.explode(8,b.x,b.y-20);this.cameras.main.shake(90,.004);
    if(b.getData('blue')&&b.getData('hits')===0){b.setData('hits',1);const ck=this.add.image(b.x,b.y,'crack').setDepth(21);b.setData('ck',ck);host.noise(.14,3800,'highpass',.6);this.endHit(false);return}
    this.knock(b);this.broke++;this.drawHud();this.endHit(true)}
  knock(b){b.setData('gone',true);this.joints=this.joints.filter(j=>{if(j.plugin.a===b||j.plugin.b===b){this.matter.world.removeConstraint(j);return false}return true});
    const ck=b.getData('ck');if(ck){ck.destroy();b.setData('ck',null)}b.disableInteractive();b.setCollisionCategory(0);b.setVelocity((Math.random()-.5)*3,6);b.setAngularVelocity((Math.random()-.5)*.2);host.sweep(900,260,.35,0,.12,'triangle')}
  endHit(knocked){this.time.delayedCall(knocked?1400:500,()=>{this.lock=false;if(this.fell)return;if(this.mode!=='solo'){this.turn^=1;this.turnStart()}})}
  post(){if(!this.blocks)return;const now=this.time.now;
    /* 너무 늘어난 연결은 끊어짐(얼음이 부서짐) */
    if(now>this.settle){const Mc=Phaser.Physics.Matter.Matter.Constraint;this.joints=this.joints.filter(j=>{const pa=Mc.pointAWorld(j),pb=Mc.pointBWorld(j),d=Math.hypot(pa.x-pb.x,pa.y-pb.y);if(d>9){this.matter.world.removeConstraint(j);if(Math.random()<.5)host.noise(.1,3200,'highpass',.4);return false}return true})}
    this.blocks.forEach(b=>{if(!b.active)return;const ck=b.getData('ck');if(ck)ck.setPosition(b.x,b.y).setRotation(b.rotation);if(b.y>600&&!b.getData('splashed')){b.setData('splashed',true);this.dropE.explode(6,b.x,580);host.noise(.25,900,'lowpass',.6)}
      if(b.y>900){b.setData('gone',true);b.destroy()}});this.blocks=this.blocks.filter(b=>b.active);
    if(!this.pen||this.fell)return;const p=this.pen,vy=p.body.velocity.y,tilt=Math.abs(p.body.velocity.x)>1.2||vy>1.5;p.setTexture(tilt?'pen2':'pen');
    if(tilt&&!this.scared&&now>this.settle){this.scared=true;host.speak(['으악, 조심조심!','펭귄이 미끄러져요!','아슬아슬!'][Math.floor(Math.random()*3)]);host.sweep(500,800,.15,0,.12,'triangle');this.time.delayedCall(2500,()=>this.scared=false)}
    if(p.y>560)this.fall()}
  fall(){this.fell=true;this.lock=true;const p=this.pen;this.dropE.explode(26,p.x,580);host.noise(.8,900,'lowpass',1.4);host.noise(.5,2600,'bandpass',.5,.05);host.buzz&&host.buzz([40,30,80]);host.speak('으아아~ 풍덩!');
    this.time.delayedCall(900,()=>{p.setStatic(true);p.setPosition(p.x,610);p.setTexture('pen');const ring=this.add.image(p.x,p.y-10,'ring').setDepth(31);this.tweens.add({targets:[p,ring],y:'-=40',duration:500,yoyo:true,repeat:2,ease:'Sine.inOut'})});
    this.time.delayedCall(1800,()=>{let msg,star=true;if(this.mode==='solo'){msg=`얼음 ${this.broke}개 깼어요!`;host.speak(`풍덩! 얼음을 ${this.broke}개나 깼어요!`)}
      else{const win=this.turn^1;star=this.mode==='two'||win===0;const k=this.mode==='bear'?(win?'곰돌이':'내'):(win?'강아지':'토끼');msg=this.mode==='bear'?(win?'곰돌이가 이겼어요!':'내가 이겼어요!'):`${k}가 이겼어요!`;host.speak(this.mode==='bear'?(win?'앗, 풍덩! 곰돌이가 이겼어요. 다시 해 볼까?':'곰돌이가 펭귄을 떨어뜨렸어요! 내가 이겼다!'):`풍덩! ${k}가 이겼어요!`);this.turn=win;this.drawHud()}
      if(star){host.onStar&&host.onStar();for(let i=0;i<3;i++)this.time.delayedCall(i*200,()=>this.starE.explode(14,300+Math.random()*680,260))}this.time.delayedCall(1400,()=>host.onDone&&host.onDone(msg,star))})}
}
window.PenguinGame={start(parent,h){host=h;if(game){game.destroy(true);game=null}
    game=new Phaser.Game({type:Phaser.AUTO,parent,width:W,height:H,backgroundColor:'#E8F7FF',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},input:{activePointers:4},banner:false,
      physics:{default:'matter',matter:{gravity:{y:1},positionIterations:12,velocityIterations:10,constraintIterations:6,debug:false}},scene:[Pen]});return game},
  stop(){if(game){try{game.destroy(true)}catch(e){}game=null}},get game(){return game}};
})();
