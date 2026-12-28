'use strict';
// 重力、碰撞、搅动与出蛋托盘
// Each sphere has a mass proportional to volume. Resolve the pile in machine space.
const kinds=['star','moon','heart','key','star'];
for(let i=0;i<28;i++){
  const radius=rand(.235,.281);
  const ball=egg(machine,rand(-.71,.71),rand(1.65,2.72),rand(-.69,.69),radius,
    kinds[i%kinds.length],rand(-1.1,1.1),[ivory,lavender,grape,0xe1aa71][i%4]);
  eggs.push({ball,p:ball.position,v:vec(),omega:vec(),radius,invMass:(.26/radius)**3});
}
const stringAxis=vec(0,-1,0),plumb=vec(0,-1,0),pendulumSpeed=vec();
const spring=vec(),swingRotation=new T.Quaternion();
function swingLights(dt){
  const h=Math.min(dt,.09);
  // The stiffness of the fine wire limits the travel near the poles.
  spring.set(gravity.x*.92,-1.25+gravity.y,gravity.z*.92).normalize();
  pendulumSpeed.addScaledVector(spring.sub(plumb),h*65);
  pendulumSpeed.multiplyScalar(Math.exp(-h*5.3));
  plumb.addScaledVector(pendulumSpeed,h).normalize();
  swingRotation.setFromUnitVectors(stringAxis,plumb);
  for(const p of pendants){
    p.hinge.quaternion.copy(swingRotation);
    p.hinge.rotateZ((p.x%2)*.029);
  }
}
// Project screen-down into the bowl. The camera orbits vertically and the
// turntable spins about Y, so both transforms matter when the box is tilted.
const gravity=vec(0,-1,0),nextGravity=vec(),kick=vec();
let lastTick=0,wakeUntil=0,remainder=0;
function updateGravity(now){
  const sin=Math.sin(pitch);
  nextGravity.set(-Math.sin(yaw)*sin,-Math.cos(pitch),Math.cos(yaw)*sin);
  const change=nextGravity.distanceTo(gravity);
  if(change>.0001){
    kick.subVectors(nextGravity,gravity).clampLength(0,.47);
    if(change>.037&&!reduced){
      for(const e of eggs)e.v.addScaledVector(kick,.74);
    }
    gravity.copy(nextGravity);
    wakeUntil=now+1580;
  }
  if(phase==='gift'&&!machine.visible){lastTick=now;return;}
  if(now<wakeUntil){
    const elapsed=Math.max(0,Math.min((now-lastTick)/1000,.14));
    swingLights(elapsed);
    remainder+=elapsed;
    while(remainder>=1/120){simulate(1/120);remainder-=1/120;}
    if(!animating)invalidate();
  }
  lastTick=now;
}
function wake(ms){
  const now=performance.now();
  if(now>wakeUntil)lastTick=now;
  wakeUntil=Math.max(wakeUntil,now+ms);
  invalidate();
}
function knock(){
  if(phase!=='ready')return;
  stir(.87);
  wake(1450);
  sound([[382,0,.027,.16],[866,.035,.022,.31]]);
}

const axis=vec(),delta=vec(),normal=vec(),scratch=vec();
function collide(a,b){
  delta.subVectors(b.p,a.p);
  const size=a.radius+b.radius;
  if(delta.lengthSq()>=size*size)return;
  const length=Math.max(.00001,delta.length());
  normal.copy(delta).divideScalar(length);
  const sum=a.invMass+b.invMass;
  const push=(size-length)/sum;
  a.p.addScaledVector(normal,-push*a.invMass);
  b.p.addScaledVector(normal,push*b.invMass);
  const approach=scratch.subVectors(b.v,a.v).dot(normal);
  if(approach>=0)return;
  const impulse=-1.34*approach/sum;
  a.v.addScaledVector(normal,-impulse*a.invMass);
  b.v.addScaledVector(normal,impulse*b.invMass);
  axis.crossVectors(normal,scratch).multiplyScalar(.09);
  a.omega.add(axis);b.omega.add(axis);
}
function bounds(e){
  const {p,v,radius}=e;
  const min=1.392+radius,max=2.985-radius;
  if(p.y<min||p.y>max){
    const below=p.y<min;
    p.y=below?min:max;
    if((below&&v.y<0)||(!below&&v.y>0))v.y*=-.24;
    v.x*=.959;v.z*=.959;
    const sign=below?1:-1;
    e.omega.lerp(scratch.set(sign*v.z/radius,0,-sign*v.x/radius),.22);
  }
  normal.copy(p);normal.y-=2.195;
  const limit=1.227-radius;
  if(normal.lengthSq()>limit*limit){
    normal.normalize();
    p.copy(normal).multiplyScalar(limit);p.y+=2.195;
    const outward=normal.dot(v);
    if(outward>0)v.addScaledVector(normal,-1.32*outward);
    v.multiplyScalar(.993);
    e.omega.lerp(scratch.crossVectors(v,normal).divideScalar(radius),.073);
  }
}
function simulate(dt){
  for(const e of eggs){
    e.v.addScaledVector(gravity,9.82*dt);
    e.v.multiplyScalar(.991);
    e.p.addScaledVector(e.v,dt);
    const speed=e.omega.length();
    if(speed>.001)e.ball.rotateOnWorldAxis(axis.copy(e.omega).divideScalar(speed),dt*speed);
    e.omega.multiplyScalar(.981);
  }
  for(let pass=0;pass<5;pass++){
    for(let i=0;i<eggs.length;i++){
      for(let j=i+1;j<eggs.length;j++)collide(eggs[i],eggs[j]);
      bounds(eggs[i]);
    }
  }
}
function stir(amount){
  for(const e of eggs){
    const factor=amount*rand(.58,1.16);
    e.v.x+=e.p.z*factor;e.v.z-=e.p.x*factor;
    e.v.y+=factor*(e.p.y<2.1?rand(.76,1.24):rand(.02,.43));
    e.omega.addScaledVector(scratch.set(rand(-2.5,2.5),rand(1.2,3.8),rand(-2.5,2.5)),factor);
  }
}
for(let i=0;i<215;i++)simulate(1/120);
for(const e of eggs){
  e.ball.rotation.y=Math.atan2(e.p.x,e.p.z)+rand(-.46,.46);
  e.ball.rotation.x=rand(-.57,.64);
}
add(machine,new T.PointLight(0xffac48,1.27,2.12),.53,2.75,.92);
add(machine,new T.PointLight(0xffb863,1.02,2.1),-.66,2.59,.81);
for(let i=0;i<70;i++){
  const a=i*2.4,h=rand(-.71,.7),r=Math.sqrt(1.205**2-h*h);
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(i%2===0)light(machine,x,h+2.195,z,rand(.006,.016));
  else oval(machine,spot,x,h+2.195,z,.0048);
}
for(const a of [-.82,-.25,.64,1.88,2.26,3.9,4.28]){
  const h=.33*Math.sin(a*5);
  const radius=Math.sqrt(1.212**2-h*h);
  const spark=mount(machine,a,2.191+h,radius);
  const shine=new T.MeshBasicMaterial({color:0xffe3a5,transparent:true,opacity:.88,depthWrite:false});
  for(const angle of [.31,quarter+.31]){
    const spike=oval(spark,shine,0,0,0,.004,.038,.004);
    spike.rotation.z=angle;spike.renderOrder=9;
  }
  halo(spark,0,0,0,.147,.88);
}
const ballOut=egg(machine,0,.369,1.117,.249,'star',.25,lavender);
const eggShade=shadow(machine,0,.121,1.11,.60,.54,.84);
shadow(props,0,.009,0,3.27,3.15,.94);
shadow(props,0,.022,0,2.64,2.64,.87);
function loose(x,z,kind,shade,angle){
  const item=egg(props,x,.254,z,.251,kind,angle,shade);
  item.rotation.x=-.11;
  shadow(props,x,.007,z,.74,.62,.72);
}
loose(-1.34,.78,'star',ivory,-.25);
loose(-1.09,1.29,'heart',ivory,.17);
const tray=group(props,1.158,.008,1.233);
tray.rotation.y=-.35;tray.scale.setScalar(.86);
fleece(oval(tray,violet,0,.047,0,.543,.052,.465),1600);
ring(tray,metal,.484,.018,.107).scale.y=.84;
fleece(ring(tray,cloud,.504,.027,.092),1000,.014).scale.y=.84;
key(tray,-.178,.15,0,1.44,-.49).rotateX(-1.25);
jewel(tray,'heart',gem,.126,.149,.128,.127,.31).rotateX(-1.04);
for(const [x,z] of [[.26,-.123],[.056,-.19],[-.03,.21]]){
  jewel(tray,'star',goldFelt,x,.109,z,.062).rotation.x=-1.26;
}
shadow(tray,0,-.006,0,1.38,1.27,.94);
