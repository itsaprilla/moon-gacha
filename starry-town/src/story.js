'use strict';
// 点灯、居民串门、晚安与终章
// The twelve lamps on the clasp match the twelve homes, in discovery order.
const namedStars=[],paths=[],homeLights=[];
const crownLight=halo(machine,0,3.811,.088,.85,.68);
const starMat=new T.MeshStandardMaterial({color:0xffcf72,emissive:0xff910e,emissiveIntensity:.76,roughness:.77});
const littleSun=group(moonFace,.179,.096,.243);
jewel(littleSun,'star',starMat,0,0,0,.17,-.107);
halo(littleSun,0,0,.02,.689,.667);
for(const side of [-1,1]){
  oval(littleSun,cavity,side*.041,.011,.058,.009,.013,.006);
  oval(littleSun,pink,side*.06,-.011,.053,.016,.008,.006);
}
thread(littleSun,furniture,[[-.019,-.015,.059],[0,-.028,.061],[.019,-.015,.059]],.004,8);
const flare=halo(machine,0,3.82,.1,2.5,.88);
flare.visible=false;
const skyMessengers=group(world);
for(let i=0;i<12;i++){
  const angle=i*TAU/12;
  const socket=group(moonFace,.512*Math.sin(angle),.512*Math.cos(angle)-.018,.159);
  jewel(socket,'star',starMat,0,0,0,.052,angle);
  halo(socket,0,0,.012,.23,.84);
  namedStars.push(socket);
  const {zone,x,z,k}=lot(i);
  const home=group(hamlets[zone],x,.062,z);
  const loop=ring(home,starMat,k*.992,.012,0);
  loop.scale.y=.937;
  const porch=group(home,0,.025,k*.926);
  jewel(porch,'star',starMat,0,.028,0,.072).rotation.x=-.54;
  halo(porch,0,.041,.016,.412,.91);
  homeLights.push(home);
  const route=group(hamlets[zone]);
  paths.push(route);
  for(let j=0;j<7;j++){
    const p=(j+.3)/7;
    const dot=group(route,(x*.88)*p+.067*Math.sin(p*TAU),.058,lerp(-1.027,z-.32*k,p));
    oval(dot,wick,0,0,0,.018);
    halo(dot,0,0,0,.148,.84);
  }
  const spark=group(skyMessengers);
  jewel(spark,'star',starMat,0,0,0,.128);
  halo(spark,0,0,.021,.788,.86);
}
const nightLights=group(world);
for(let i=0;i<44;i++){
  const a=i*2.4,r=1.7+(i%6)*.39;
  const point=group(nightLights,r*Math.cos(a),.12,r*Math.sin(a));
  light(point,0,0,0,.015+(i%4)*.004);
}
const starlight=add(world,new T.PointLight(0xffb656,0,7),0,3.96,.17);
function refreshStory(){
  const count=saved.length;
  littleSun.visible=count===names.length;
  emptyStar.visible=!littleSun.visible;
  skyMessengers.visible=nightLights.visible=flare.visible=false;
  starlight.intensity=0;
  crownLight.visible=count>0;
  finial.material=count===names.length?starMat:goldFelt;
  for(let i=0;i<12;i++){
    namedStars[i].visible=i<count;
    homeLights[i].visible=paths[i].visible=i<count;
    paths[i].children.forEach(point=>point.visible=true);
  }
}
refreshStory();
function welcome(index){
  const path=paths[index];
  const home=homeLights[index];
  path.visible=true;
  const arrival=group(world);
  const star=jewel(arrival,'star',starMat,0,0,0,.118);
  const glow=halo(arrival,0,0,0,.74,.87);
  const source=world.worldToLocal(home.children[1].getWorldPosition(vec()));
  const note=melody[index];
  sound([[note,0,.033,.38],[note*1.5,.31,.031,.58],[note*2,.69,.026,.62]]);
  animate(1090,t=>{
    const q=span(t,.181,.963);
    path.children.forEach((p,j)=>p.visible=t>j*.047);
    home.visible=t>.214;
    arrival.position.lerpVectors(source,vec(0,3.83,0),q);
    arrival.position.y+=Math.sin(q*Math.PI)*.899;
    arrival.position.z+=Math.sin(q*Math.PI)*.584;
    arrival.scale.setScalar(span(t,0,.163)*(1-span(t,.824,.966)));
    star.rotation.z=TAU*q;
    glow.material.opacity=.872-.39*q;
    crownLight.visible=t>.73||index>0;
    crownLight.scale.setScalar(.85+.84*Math.sin(Math.PI*span(t,.74,1)));
  },()=>{
    arrival.removeFromParent();
    glow.material.dispose();
    for(const child of star.children)child.geometry.dispose();
    refreshStory();
    if(index===names.length-1)goodnight();
  });
}
function goodnight(){
  if(phase!=='town'||animating)return;
  const count=saved.length,complete=count===names.length;
  const start=[yaw,pitch,zoom];
  const anchors=homeLights.slice(0,count).map(h=>world.worldToLocal(h.getWorldPosition(vec())));
  const music=[[392,0,.044,.89],[523,.367,.041,.69],[659,.73,.042,.74]];
  if(complete){
    for(let i=0;i<12;i++)music.push([melody[i],1.04+i*.177,.022,.687]);
    music.push([523,3.57,.036,1.834],[659,3.58,.029,1.89],[784,3.61,.026,1.93],[1047,4.14,.033,1.49]);
  }
  const duration=complete?13300:5060;
  if(complete){
    const chimes=[523,659,784,1047,988,784,880,659,587,659,784,1047];
    chimes.forEach((f,i)=>music.push([f,4.05+i*.196,.029,1.43],[f,10.95+i*.146,.027,.87]));
    for(const f of [261.6,392,523.2,659,784,1046.5])music.push([f,7.53,.028,2.8],[f,12.59,.021,2.31]);
  }
  const seconds=duration/1000;
  music.push([494,seconds*.78,.037,.49],[587,seconds*.825,.04,.68],[784,seconds*.879,.04,1.187],[1047,seconds*.922,.023,1.33]);
  sound(music);
  skyMessengers.visible=!complete;
  nightLights.visible=true;
  const townYaw=yaw+wrap(-.44-yaw),giftYaw=townYaw+.33;
  animate(duration,t=>{
    if(complete)festival=t;
    const pan=span(t,0,.258),closing=span(t,complete?.624:.552,.911);
    fly(pan,...start,-.44,.57);
    const orbit=complete?TAU*span(t,.022,.487):0;
    yaw+=orbit;
    if(t>.525){
      yaw=lerp(townYaw,giftYaw,span(t,.525,.897))+orbit;
      pitch=lerp(.57,.158,span(t,.526,.932));
      zoom=1+.103*span(t,.781,.996);
    }
    if(complete){
      const lift=span(t,.07,.325)*(1-span(t,.416,.589));
      pitch+=.217*lift;
      zoom-=.11*lift;
      const dusk=span(t,.121,.325)*(1-span(t,.625,.938));
      hemi.intensity=1.04-.41*dusk;main.intensity=2.12-.81*dusk;
      const base=new T.Color(townSettings.background).convertLinearToSRGB();
      const rgb=[base.r,base.g,base.b].map((c,i)=>Math.round(255*c*(1-[.4,.417,.117][i]*dusk)));
      document.body.style.backgroundColor=dusk?'rgb('+rgb.join(',')+')':'';
    }
    fold(1-closing);
    const flash=Math.sin(Math.PI*span(t,complete?.5:.31,complete?.731:.64));
    flare.visible=flash>.001;
    flare.material.opacity=flash*.84;
    starlight.intensity=(complete?6.4:3)*flash;
    nightLights.children.forEach((point,i)=>{
      const q=span(t,.078+(i%9)*.012,.593);
      point.visible=q>0&&q<1;
      point.position.y=.13+q*(1.25+(i%6)*.42);
      point.scale.setScalar(Math.sin(q*Math.PI));
    });
    world.updateMatrixWorld(true);
    for(let i=0;!complete&&i<count;i++){
      const spark=skyMessengers.children[i];
      spark.visible=true;
      const angle=TAU*i/count;
      const q=span(t,.099+.012*i,.407+.004*i);
      const join=span(t,.398,.533);
      const radius=(1.82+.28*Math.sin(angle*2))*(1-join);
      const theta=angle+q*1.91;
      const end=vec(Math.cos(theta)*radius,3.70+.30*Math.sin(theta)*(1-join),Math.sin(theta)*radius);
      spark.position.lerpVectors(anchors[i],end,q);
      spark.position.y+=.721*Math.sin(Math.PI*q);
      spark.rotation.set(0,-yaw,theta);
      let scale=span(t,.081+.012*i,.139+.012*i);
      if(t>.536){
        const land=span(t,.665+i*.009,.839+i*.009);
        const socket=world.worldToLocal(namedStars[i].getWorldPosition(vec()));
        const drift=(1-land)*(1.13+.67*Math.sin(Math.PI*land));
        spark.position.copy(socket);
        spark.position.x+=drift*Math.sin(angle+.52);
        spark.position.y+=drift*Math.cos(angle+.52)+1.54*(1-land);
        spark.position.z+=.48*Math.sin(land*Math.PI);
        scale=span(t,.553,.724)*(1-land);
        namedStars[i].visible=land>.94;
      }else{
        namedStars[i].visible=false;
        scale*=1-join;
      }
      spark.scale.setScalar(scale);
    }
    if(complete){
      const arrive=span(t,.944,.99);
      littleSun.visible=arrive>0;
      littleSun.scale.setScalar(arrive+.16*Math.sin(arrive*Math.PI));
      emptyStar.visible=arrive<.1;
    }
  },()=>{
    festival=-1;party.visible=false;phase='gift';yaw=-.11;pitch=.158;zoom=1.103;
    littleSun.scale.setScalar(1);
    refreshStory();
  });
}

// All motion stays on the hinged tile, including the travelling actor and its shadow.
const streets=hamlets.map((district,zone)=>{
  const greeting=group(district);
  const affection=jewel(greeting,'heart',jam,0,0,0,.128);
  halo(greeting,0,0,.057,.8,.94).material.color.set(0xff7c6e);
  const prints=[];
  for(let n=0;n<6;n++){
    const pin=group(district);
    jewel(pin,'star',starMat,0,0,0,.042,n).rotation.x=-quarter;
    halo(pin,0,.016,0,.228,.66);
    prints.push(pin);
  }
  const shade=shadow(district,0,.057,0,.566,.43,.7);
  greeting.visible=shade.visible=false;
  prints.forEach(p=>p.visible=false);
  return {district,zone,greeting,prints,shade,clock:zone*1.71,lastSize:0};
});
function rigCitizen(model){
  const d=model.userData;
  if(d.citizen)return d.citizen;
  const body=d.guest||d.flying||d.friend?.animal||d.small||d.snail||d.butterfly;
  const boots=group(body);
  if(d.guest){
    const mat=model.name==='rabbit'?cloud:bread;
    fleece(oval(boots,mat,0,-.476,0,.366,.39,.306),540);
    oval(boots,cloud,0,-.55,.156,.255,.236,.17);
    for(const side of [-1,1])oval(boots,mat,side*.178,-.801,.117,.15,.105,.168);
    oval(boots,cloud,0,-.64,-.303,.143);
  }
  boots.visible=false;
  return d.citizen={body,boots,base:body.position.clone(),orientation:body.rotation.clone(),scale:body.scale.clone()};
}
function settle(model){
  const {body,boots,base,orientation,scale}=rigCitizen(model);
  body.position.copy(base);body.rotation.copy(orientation);body.scale.copy(scale);
  boots.visible=false;
  playPuppet(model,model.name,0);
}
let villageClock=0,lastLife=0,festival=-1;
function townLife(now){
  const dt=Math.min(.12,Math.max(0,(now-lastLife)/1000));
  lastLife=now;
  if(reduced||!residents.size)return;
  const live=phase==='town'&&giftAmount<.01&&!active&&playAmount<.01;
  if(live)villageClock+=dt;
  const t=Math.floor(villageClock*12)/12;
  for(const block of streets){
    const {district,zone,prints,shade,greeting}=block;
    greeting.visible=shade.visible=false;
    prints.forEach(p=>p.visible=false);
    const homes=saved.map(id=>residents.get(id)).filter(m=>m&&m!==active&&m.parent===district);
    const n=homes.length;
    if(!n)continue;
    if(live&&n!==block.lastSize){
      block.lastSize=n;
      block.clock=n===2?-.17:zone*.83;
    }
    if(live&&festival<0)block.clock+=dt;
    const time=Math.floor(Math.max(0,block.clock)*12)/12,round=Math.floor(time/7.5),s=time%7.5;
    const walker=homes[round%n],host=homes[(round+1+Math.floor(round/n)%(Math.max(1,n-1)))%n];
    const weight=(1-span(playAmount,0,.39))*(1-span(visitAmount,0,.31))*(1-span(giftAmount,0,.16))*(1-span(festival,0,.123));
    const meeting=n>1&&weight>0&&s>.38&&s<6.69;
    for(const model of homes){
      const id=model.name,d=model.userData;
      settle(model);
      const i=names.indexOf(id),local=t+i*1.57;
      const {body}=d.citizen;
      const beat=(local%(5.67+i%4*.77))/2.07;
      const salute=meeting&&model===host?span(s,2.36,4.53):0;
      const wave=festival>0?clamp((festival-.046-(i%4)*.016)*5.8):0;
      const pose=wave>0?wave:salute>0?salute:beat<1?beat:0;
      playPuppet(model,id,pose);
      body.rotation.y+=.185*Math.sin(local*1.83);
      body.rotation.z+=.054*Math.sin(local*2.36);
      body.position.y+=.032*(1+Math.sin(local*3));
      if(d.friend){
        if((local%3.24)<.11)d.friend.eyes.forEach(e=>e.scale.y=.09);
        d.friend.head.rotation.y+=.28*Math.sin(local*1.64);
      }
      if(d.guest){
        d.ears[1].rotation.z-=.119*Math.sin(local*4);
        if((local%3.29)<.092)d.eyes.forEach(e=>e.scale.y=.003);
      }
      if(d.butterfly)d.wings.forEach((wing,j)=>wing.rotation.y=(j?1:-1)*Math.sin(local*12));
      if(d.flying)d.flying.position.y+=.13*(1+Math.sin(local*1.75));
      if(meeting&&model===host)body.rotation.y+=Math.sign(walker.position.x-host.position.x)*.7*Math.sin(Math.PI*span(s,1.47,5.64))*weight;
    }
    if(!meeting)continue;
    const {body,boots,base,scale}=walker.userData.citizen;
    const sign=Math.sign(host.position.x-walker.position.x)||1;
    const flyHigh=['balloon','heart','wand','post','tower'].includes(walker.name);
    const depart=span(s,.38,1.28)*(1-span(s,5.83,6.69))*weight;
    const q=(span(s,.46,2.77)-span(s,4.41,6.61))*weight;
    const origin=district.worldToLocal(body.parent.localToWorld(base.clone()));
    const goal=host.position.clone();
    goal.x-=sign*host.scale.x*.88;
    goal.z=Math.min(.676,goal.z+.34);
    const path=u=>{
      const p=origin.clone().lerp(goal,u);
      p.z+=Math.min(.34,.75-Math.max(origin.z,goal.z))*Math.sin(u*Math.PI);
      return p;
    };
    const p=path(q),stride=Math.pow(Math.abs(Math.sin((s-.46)*Math.PI*2.48)),.74);
    const step=(1-span(s,2.46,2.81)+span(s,4.36,4.8));
    const h=walker.userData.guest?.324:walker.userData.snail||walker.userData.small?.108:.217;
    p.y=lerp(origin.y,h+(flyHigh?.39+.1*Math.sin(s*4):.114*stride*step)+.083*Math.sin(s*7)**2*(1-step),depart);
    p.y+=.23*Math.sin(Math.PI*depart);
    const size=1+depart*(walker.userData.guest?.12:walker.userData.flying?-.29:.36);
    body.position.copy(body.parent.worldToLocal(district.localToWorld(p.clone())));
    body.scale.copy(scale).multiplyScalar(size);
    boots.visible=depart>.23;
    const direction=sign*(1-2*span(s,4.21,4.76));
    body.rotation.y=direction*.856*depart;
    if(walker.userData.snail||walker.userData.small)body.rotation.y=direction>0?0:-Math.PI*depart;
    body.rotation.z=.15*Math.sin(s*7.83)*depart;
    shade.visible=depart>.046;
    shade.position.set(p.x,.062,p.z);shade.material.opacity=.58*depart;
    const happy=span(s,2.72,4.46);
    greeting.visible=happy>0&&happy<1;
    greeting.position.set(p.x+sign*.21,.615+.603*happy,p.z);
    greeting.rotation.z=.16*Math.sin(s*7);
    greeting.scale.setScalar(Math.sin(happy*Math.PI)*weight);
    prints.forEach((pin,i)=>{
      const u=(i+.4)/6.41;
      pin.visible=u<q;
      if(pin.visible){pin.position.copy(path(u));pin.position.y=.095;pin.scale.setScalar(span(q,u,u+.12));}
    });
  }
}
function tickTown(now){
  if(!document.hidden&&phase==='town'&&!animating&&residents.size&&now-(tickTown.last||0)>78){
    tickTown.last=now;
    renderer.shadowMap.needsUpdate=true;
    invalidate();
  }
  requestAnimationFrame(tickTown);
}
if(!reduced)requestAnimationFrame(tickTown);
// Screen-facing constellation at a fixed distance from the lens. The flight
// begins at the actual porch and ends precisely at the embroidered socket.
const party=group(scene),garland=group(party),bursts=group(party);
const glowRose=new T.MeshStandardMaterial({color:0xffb4be,emissive:0xff5857,emissiveIntensity:.93});
const garlandBeads=[];
const voile=mesh(party,new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({color:0x200c32,transparent:true,opacity:0,depthWrite:false}),0,0,-.035);
voile.renderOrder=11;
const outline=Array.from({length:300},(_,i)=>{
  const a=TAU*i/300;
  return vec(Math.sin(a)**3*.391,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.023+.083,0);
});
const heartCurve=new T.CatmullRomCurve3(outline,true);
const heartNodes=heartCurve.getSpacedPoints(144);
const lacing=new T.LineLoop(new T.BufferGeometry().setFromPoints(heartNodes),new T.LineBasicMaterial({color:0xffcb88,transparent:true,opacity:0,depthWrite:false}));
party.add(lacing);lacing.renderOrder=14;

const orbitStars=Array.from({length:12},(_,i)=>{
  const dot=group(party);
  jewel(dot,'star',i%3?starMat:glowRose,0,0,0,.033);
  const aura=halo(dot,0,0,.004,.2,.96);
  if(!(i%3))aura.material.color.set(0xff8a91);
  const stream=Array.from({length:7},()=>halo(party,0,0,0,.031,.62));
  for(let j=0;j<12;j++){
    const pearl=halo(garland,0,0,.002,j%3===0?.057:.032,.96);
    if(i%3===0)pearl.material.color.set(0xff898e);
    garlandBeads.push(pearl);
  }
  return {dot,stream};
});
const fire=[];
for(const [x,y,birth,radius,tint] of [[-.281,.255,.364,.19,0xffb867],[.289,.251,.405,.176,0xff9aa9],[-.322,-.118,.489,.147,0xfba7ff],[.29,-.163,.522,.157,0xffe2a3],[-.26,.212,.855,.183,0xffaa7e],[.264,.234,.879,.212,0xffde83]]){
  const burst=group(bursts,x,y,0);
  for(let j=0;j<40;j++){
    const pin=halo(burst,0,0,0,.031,.99);
    pin.material.color.set(j%4?tint:0xfff1bf);
  }
  fire.push({burst,birth,radius});
}
party.traverse(n=>{
  if(n.isSprite)n.renderOrder=15;
  if(n.isMesh&&n!==voile){
    n.renderOrder=13;n.material=n.material.clone();n.material.transparent=true;
  }
});
party.visible=false;
function ceremony(){
  party.visible=festival>=0;
  if(!party.visible)return;
  const t=festival;
  voile.material.opacity=.48*span(t,.255,.378)*(1-span(t,.515,.624));
  const size=2*4*Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect);
  party.quaternion.copy(camera.quaternion);
  party.position.copy(camera.position).add(vec(0,0,-4).applyQuaternion(camera.quaternion));
  party.scale.setScalar(size);
  world.updateMatrixWorld(true);
  const project=o=>{
    const p=o.getWorldPosition(vec()).project(camera);
    return vec(p.x*Math.max(1,camera.aspect)*.5,p.y*Math.max(1,1/camera.aspect)*.5,0);
  };
  const from=homeLights.map(h=>project(h.children[1])),to=namedStars.map(project);
  const crown=project(finial);
  if(t>.624)crown.lerp(vec(0,.326,0),span(t,.624,.71));
  function contour(a,u){
    const swing=1-span(u,.271,.404),v=a+2.84*swing;
    const {x,y}=heartNodes[Math.round(a*144/TAU)%144];
    return vec(lerp(x,.371*Math.sin(v),swing),lerp(y,.319*Math.cos(v)+.037,swing),0);
  }
  function locate(i,u){
    const lift=span(u,.053+.009*i,.262+.008*i);
    const a=TAU*i/12;
    const p=from[i].clone().lerp(contour(a,u),lift);
    p.y+=.118*Math.sin(Math.PI*lift);
    const foldIn=span(u,.51,.629);
    p.lerp(crown,foldIn);
    const settle=span(u,.628+i*.011,.832+i*.011);
    const end=to[i];
    p.lerp(end,settle);
    p.x+=Math.sin(Math.PI*settle)*(.38*Math.sin(a+.18));
    p.y+=Math.sin(Math.PI*settle)*(.16+.14*Math.cos(a));
    return p;
  }
  orbitStars.forEach(({dot,stream},i)=>{
    const start=.053+i*.009;
    const land=span(t,.628+i*.011,.832+i*.011);
    const visible=span(t,start,start+.048)*(1-span(land,.838,1));
    namedStars[i].visible=land>.936;
    dot.position.copy(locate(i,t));
    dot.scale.setScalar(visible*(.83+.14*Math.sin(t*53+i))*(1-.64*span(t,.522,.63)));
    dot.rotation.z=-.16+.26*Math.sin(t*36+i)+TAU*span(t,start,.379);
    stream.forEach((pin,j)=>{
      pin.position.copy(locate(i,t-.002*(j+1)));
      pin.material.opacity=visible*(1-j/7)*.77*(1-span(t,.34,.428)+span(t,.5,.59));
    });
  });
  const pulse=span(t,.316,.395)*(1-span(t,.511,.55));
  lacing.material.opacity=.875*span(t,.392,.411)*(1-span(t,.507,.528));
  garland.visible=pulse>0;
  if(garland.visible)garlandBeads.forEach((p,i)=>{
    p.position.copy(contour(TAU*i/garlandBeads.length,t));
    p.material.opacity=pulse*(.71+.27*Math.sin(i*.47-t*57));
  });
  for(const {burst,birth,radius} of fire){
    const q=clamp((t-birth)/.108);
    burst.visible=q>0&&q<1;
    if(burst.visible)burst.children.forEach((pin,j)=>{
      const a=TAU*(j%20)/20+j*.006;
      const d=radius*(1-(1-q)**3)*(j<20?1:.7)*(.93+.08*Math.sin(j*31));
      pin.position.set(Math.sin(a)*d,Math.cos(a)*d-.068*q*q,0);
      pin.material.opacity=Math.min(1,q*27)*(1-q*q);
      pin.scale.setScalar((j%4?.037:.065)*(1-q*.75));
    });
  }
}
