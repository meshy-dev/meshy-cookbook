import { randomSource, tau } from './sculpt.js';

// Twilight in the apiary. Static canvas art keeps the six-sided board legible.
export function paintSky(canvas, width, height, ratio) {
  const ctx = canvas.getContext('2d');
  const random = randomSource(41);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);
  const unit = Math.min(width, height);
  const sky = ctx.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,'#102237');
  sky.addColorStop(.51,'#195067');
  sky.addColorStop(.8,'#106064');
  sky.addColorStop(1,'#102d41');
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,width,height);
  function light(x,y,r,color) {
    const lamp = ctx.createRadialGradient(x,y,0,x,y,r);
    lamp.addColorStop(0,color);
    lamp.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle = lamp;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function oval(x,y,w,h,color,a=0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,a,0,tau);
    ctx.fill();
  }
  function stem(x,y,r,a,color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(a);
    ctx.scale(r,r);
    ctx.strokeStyle = color;
    ctx.lineWidth = .017;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(-.15,-.52,0,-1);
    ctx.stroke();
    for(let i=0;i<6;i++) {
      const t=i/6, side=i%2?1:-1;
      const long=.36-.16*t;
      oval(-.06+long*side*.53,-.17-t*.82,long,.08,color,-.76*side);
    }
    ctx.restore();
  }
  light(width*.53,height*.46,unit*.54,'#4ef5ca3a');
  for(let i=0;i<120;i++){
    light(width*random(),height*random(),unit*(.025+random()*.105),'#94dfd40e');
  }
  for(let layer=0;layer<3;layer++){
    const color=['#164a57','#103b49','#0a2b3e'][layer];
    for(let i=0;i<36;i++){
      const x=width*random(), edge=Math.pow(Math.abs(x/width-.5)*2,3);
      const r=height*(.28-layer*.06+edge*.34)*(.5+random()*.6);
      stem(x,height+12,r,random()-.5,color);
    }
    for(const side of [-1,1]){
      for(let i=0;i<4;i++) {
        const x=side===1 ? 0 : width;
        stem(x,height*(.65+random()*.33),unit*(.26+random()*.26),side*random(),color);
      }
    }
  }
  for(let i=0;i<148;i++){
    const x=random()*width,y=random()*height,r=unit*(.0007+random()*.0023);
    if(i%3===0) light(x,y,r*11,'#ffd4524d');
    oval(x,y,r,r,i%3?'#d6fbfa5c':'#fff0a8cb');
    if(i%13===0) {
      oval(x,y,r*.52,r*4,'#ffffe4');
      oval(x,y,r*3,r*.52,'#ffffe4');
    }
  }
  const shade=ctx.createLinearGradient(0,height*.78,0,height);
  shade.addColorStop(0,'#071f3000');
  shade.addColorStop(1,'#071f30bd');
  ctx.fillStyle=shade;
  ctx.fillRect(0,0,width,height);
}
