/* 콕콕 조각 퍼즐 (Phaser 3)
   진짜 퍼즐처럼 볼록·오목한 조각을 손가락으로 끌어서 맞춰요. 가까이 가면 착! 붙어요.
   host: {speak, tone, noise, sweep, buzz, level, onDone, onStar, pic(dataURL), C, R, name} */
(function(){
'use strict';
const W=1280,H=720;
const STAR=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-26 -26 52 52" width="52" height="52"><path d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z" fill="#FFF7C2" stroke="#FFD93D" stroke-width="3"/></svg>`;
const B64=s=>'data:image/svg+xml;base64,'+btoa(s);
let game=null,host=null;
class Pz extends Phaser.Scene{
  constructor(){super('pz')}
  preload(){this.load.image('pic',host.pic);this.load.svg('star',B64(STAR),{width:52,height:52})}
  create(){const C=host.C,R=host.R,lv=host.level,BS=560,bx=60,by=(H-BS)/2+10,cw=BS/C,ch=BS/R,t=Math.min(cw,ch)*.24;this.C=C;this.R=R;this.left=C*R;
    const g=this.add.graphics();g.fillStyle(0xFFF4E6,1).fillRect(0,0,W,H);for(let i=0;i<40;i++)g.fillStyle([0xFFD9B8,0xFFE7A8,0xD6F0FB][i%3],1).fillCircle((i*173)%W,(i*97)%H,6);
    g.fillStyle(0xffffff,1).fillRoundedRect(bx-18,by-18,BS+36,BS+36,30).lineStyle(6,0x2B2D42,1).strokeRoundedRect(bx-18,by-18,BS+36,BS+36,30);
    g.fillStyle(0xFFFFFF,.75).fillRoundedRect(700,by-18,W-730,BS+36,30).lineStyle(5,0xE3C9A8,1).strokeRoundedRect(700,by-18,W-730,BS+36,30);
    const ghost=this.add.image(bx+BS/2,by+BS/2,'pic').setDisplaySize(BS,BS).setAlpha(lv===0?.38:lv===1?.25:.14);this.ghost=ghost;
    const src=this.textures.get('pic').getSourceImage(),sg=()=>Math.random()<.5?1:-1;
    const Hh=[...Array(R+1)].map((_,r)=>[...Array(C)].map(()=>r===0||r===R?0:sg())),Vv=[...Array(R)].map(()=>[...Array(C+1)].map((_,c)=>c===0||c===C?0:sg()));
    const outline=this.add.graphics().lineStyle(3,0x2B2D42,.25);this.outline=outline;
    const edge=(ctx,P,Q,a,first)=>{const dx=Q[0]-P[0],dy=Q[1]-P[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=uy,ny=-ux,pt=(u,v)=>[P[0]+ux*u*L+nx*v,P[1]+uy*u*L+ny*v];
      if(first){const s=pt(0,0);ctx.moveTo(...s)}if(!a){ctx.lineTo(...pt(1,0));return}
      ctx.lineTo(...pt(.34,0));ctx.bezierCurveTo(...pt(.42,0),...pt(.28,a),...pt(.5,a));ctx.bezierCurveTo(...pt(.72,a),...pt(.58,0),...pt(.66,0));ctx.lineTo(...pt(1,0))};
    this.pieces=[];let k=0;const N=C*R,tc=N<=4?2:N<=9?3:4,trr=Math.ceil(N/tc),TW=W-760,TH=BS,slw=TW/tc,slh=TH/trr,ts=Math.min(1,(slw-12)/(cw+2*t),(slh-12)/(ch+2*t));this.ts=ts;const slots=Phaser.Utils.Array.Shuffle([...Array(N).keys()]);
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){const tw=Math.ceil(cw+2*t),th=Math.ceil(ch+2*t),key='p'+r+'_'+c,ct=this.textures.createCanvas(key,tw,th),ctx=ct.getContext();
      const A=[t,t],B=[t+cw,t],Cc=[t+cw,t+ch],D=[t,t+ch],path=(cx)=>{cx.beginPath();edge(cx,A,B,-Hh[r][c]*t,true);edge(cx,B,Cc,Vv[r][c+1]*t);edge(cx,Cc,D,Hh[r+1][c]*t);edge(cx,D,A,-Vv[r][c]*t);cx.closePath()};
      ctx.save();path(ctx);ctx.clip();ctx.drawImage(src,-(c*cw-t),-(r*ch-t),BS,BS);const gr=ctx.createLinearGradient(0,0,0,th);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.12)');ctx.fillStyle=gr;ctx.fillRect(0,0,tw,th);ctx.restore();
      path(ctx);ctx.lineWidth=5;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.stroke();ctx.lineWidth=2.5;ctx.strokeStyle='#2B2D42';ctx.stroke();ct.refresh();
      /* 판 위 흐린 윤곽 */
      const tx=bx+c*cw+cw/2,ty=by+r*ch+ch/2;const sh=this.add.image(0,0,key).setTint(0x000000).setAlpha(.22).setVisible(false);
      const sl=slots[k],im=this.add.image(730+(sl%tc+.5)*slw,by+(Math.floor(sl/tc)+.5)*slh,key).setDepth(10+k).setInteractive({useHandCursor:true,draggable:true});
      im.setData({tx,ty,done:false,sh});this.input.setDraggable(im);this.pieces.push(im);k++;
      im.setScale(.1);this.tweens.add({targets:im,scale:ts,duration:400,delay:k*60,ease:'Back.out'})}
    /* 윤곽선 */
    for(let r=1;r<R;r++)outline.lineBetween(bx,by+r*ch,bx+BS,by+r*ch);for(let c=1;c<C;c++)outline.lineBetween(bx+c*cw,by,bx+c*cw,by+BS);
    this.glow=this.add.rectangle(0,0,cw,ch).setStrokeStyle(6,0xFFD93D).setVisible(false).setDepth(5);
    this.starE=this.add.particles(0,0,'star',{speed:{min:120,max:380},lifespan:800,scale:{start:1,end:0},rotate:{min:0,max:360},gravityY:300,emitting:false}).setDepth(900);
    this.snapR=[80,60,46][lv]||60;this.top=1000;
    this.input.on('dragstart',(p,o)=>{if(o.getData('done'))return;o.setDepth(++this.top);this.tweens.add({targets:o,scale:1.04,duration:120});const sh=o.getData('sh');sh.setVisible(true).setDepth(this.top-1);host.sweep(500,800,.08,0,.08);
      if(lv<2){this.glow.setPosition(o.getData('tx'),o.getData('ty')).setVisible(true)}});
    this.input.on('drag',(p,o,x,y)=>{if(o.getData('done'))return;o.setPosition(x,y);o.getData('sh').setPosition(x+8,y+10)});
    this.input.on('dragend',(p,o)=>{if(o.getData('done'))return;this.glow.setVisible(false);o.getData('sh').setVisible(false);const d=Math.hypot(o.x-o.getData('tx'),o.y-o.getData('ty'));
      if(d<this.snapR){o.setData('done',true);o.disableInteractive();this.tweens.add({targets:o,x:o.getData('tx'),y:o.getData('ty'),scale:1,duration:160,ease:'Quad.out',onComplete:()=>{o.setDepth(2);this.snapped(o)}})}
      else{this.tweens.add({targets:o,scale:o.x>690?this.ts:1,duration:150,ease:'Back.out'});host.tone(320,.06,0,.08)}});
    host.speak(`${host.name||''} 퍼즐! 조각을 끌어서 맞춰요`);this.idleT=this.time.now;this.input.on('pointerdown',()=>this.idleT=this.time.now);
    this.time.addEvent({delay:1000,loop:true,callback:()=>this.hint()})}
  snapped(o){this.left--;host.tone(1200,.05,0,.14);host.noise(.05,2500,'bandpass',.4);host.buzz&&host.buzz(15);this.starE.explode(7,o.x,o.y);if(Math.random()<.35)host.speak(['착!','딱 맞았어요!','좋아요!'][Math.floor(Math.random()*3)]);
    if(this.left<=0)this.time.delayedCall(300,()=>this.win())}
  hint(){if(this.left<=0||this.time.now-this.idleT<9000)return;this.idleT=this.time.now;const p=this.pieces.find(x=>!x.getData('done'));if(!p)return;
    this.tweens.add({targets:p,angle:{from:-8,to:8},duration:90,yoyo:true,repeat:5,onComplete:()=>p.setAngle(0)});this.glow.setPosition(p.getData('tx'),p.getData('ty')).setVisible(true);this.time.delayedCall(1600,()=>this.glow.setVisible(false));host.speak('흔들리는 조각은 반짝이는 자리에!')}
  win(){this.outline.clear();this.ghost.setAlpha(0);host.onStar&&host.onStar();[784,988,1175,1568,1318,1568].forEach((f,i)=>host.tone(f,.13,i*.09,.14));host.speak('완성! '+(host.name||'')+' 퍼즐을 다 맞췄어요!');
    const sweep=this.add.rectangle(-100,360,120,800,0xffffff,.55).setAngle(15).setDepth(950).setBlendMode(Phaser.BlendModes.ADD);this.tweens.add({targets:sweep,x:700,duration:700,onComplete:()=>sweep.destroy()});
    this.tweens.add({targets:this.pieces,scale:1.04,duration:250,yoyo:true,repeat:1});for(let i=0;i<5;i++)this.time.delayedCall(i*180,()=>this.starE.explode(16,100+Math.random()*560,120+Math.random()*480));
    this.time.delayedCall(2400,()=>host.onDone&&host.onDone())}
}
window.PuzzleGame={start(parent,h){host=h;if(game){game.destroy(true);game=null}
    game=new Phaser.Game({type:Phaser.AUTO,parent,width:W,height:H,backgroundColor:'#FFF4E6',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},input:{activePointers:4},banner:false,scene:[Pz]});return game},
  stop(){if(game){try{game.destroy(true)}catch(e){}game=null}},get game(){return game}};
})();
