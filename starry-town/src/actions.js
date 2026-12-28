'use strict';
// 镜头、开盒、出蛋、揭晓和收藏
function view(){
  const width=innerWidth,height=innerHeight,aspect=width/height;
  const townDistance=Math.max(19.42,18.96/aspect);
  const giftDistance=Math.max(12.48,13.02/aspect);
  const playDistance=11.34/Math.min(1,aspect*1.51);
  const visitDistance=8.78/Math.min(1,aspect*1.33);
  const distance=lerp(lerp(lerp(townDistance,giftDistance,giftAmount),playDistance,playAmount),visitDistance,visitAmount)/zoom;
  const effectivePitch=pitch+tiltY*giftAmount;
  world.rotation.y=yaw+tiltX*giftAmount;
  const h=lerp(lerp(1.079,1.227,giftAmount),1.765,playAmount);
  focus.set(0,lerp(h,1.39,visitAmount),lerp(0,3.28,visitAmount));
  focus.y-=dolly*.79;
  focus.z+=dolly*.773;
  focus.applyAxisAngle(vec(0,1,0),world.rotation.y);
  const inspect=span(zoom,1.22,2.63)*(1-playAmount)*(1-visitAmount)*(1-giftAmount);
  focus.lerp(vec(0,.394,2.93),inspect);
  const shotDistance=distance*(1-dolly*.324);
  camera.position.set(0,shotDistance*Math.sin(effectivePitch),shotDistance*Math.cos(effectivePitch)).add(focus);
  camera.up.set(0,Math.cos(effectivePitch),-Math.sin(effectivePitch));
  camera.lookAt(focus);camera.updateMatrixWorld();
  floor.visible=pitch>.023&&pitch<1.27;
  floor.material.opacity=.79*(1-visitAmount);
  townLife(performance.now());
  ceremony();
  updateGravity(performance.now());
  if(view.yaw!==yaw||view.phase!==phase||animating||drag?.action==='turn'||phase==='gift')renderer.shadowMap.needsUpdate=true;
  view.yaw=yaw;view.phase=phase;
  if(phase==='gift'&&!animating)renderer.shadowMap.needsUpdate=view.lastTilt!==tiltX;
  view.lastTilt=tiltX;
  renderLayers();
  const target=phase==='gift'?bow:phase==='town'&&!saved.length?crank:phase==='ready'?handle:phase==='egg'?ballOut:phase==='reveal'&&!visiting?sealStar:null;
  const back=(phase==='ready'||phase==='egg')&&Math.cos(yaw)*Math.cos(pitch)<.48;
  hintDot.hidden=!target||!!drag||animating||back;
  if(!hintDot.hidden){
    const p=target.getWorldPosition(vec()).project(camera);
    hintDot.style.left=(1+p.x)*50+'%';
    hintDot.style.top=(1-p.y)*50+'%';
  }
}
function animate(duration,update,done=()=>{}){
  duration/=Math.max(0.1,townSettings.speed);
  animating=true;
  const start=performance.now();
  function step(now){
    const t=reduced?1:clamp((now-start)/duration);
    update(t);
    if(t<1){view();requestAnimationFrame(step);}
    else{animating=false;done();invalidate();}
  }
  requestAnimationFrame(step);
}
function fly(t,startYaw,startPitch,startZoom,targetYaw,targetPitch){
  yaw=startYaw+wrap(targetYaw-startYaw)*t;
  pitch=startPitch+wrap(targetPitch-startPitch)*t;
  zoom=lerp(startZoom,1,t);
}
function fold(t){
  const opening=span(t,.225,.696);
  giftAmount=1-opening;
  lid.position.y=2.25+2.27*span(t,.115,.395);
  lid.rotation.z=.168*span(t,.11,.44);
  lid.scale.setScalar(1-.999*span(t,.252,.442));
  lid.visible=t<.442;
  const knot=span(t,0,.214);
  bow.scale.set(1+.68*knot,1-.914*knot,1-.55*knot);
  bow.rotation.y=-.21-.48*knot;
  for(const [i,panel] of panels.entries()){
    const fraction=span(t,.206+i*.025,.607+i*.027);
    panel.rotation.x=-quarter*(1-fraction);
  }
  const rise=span(t,.34,.845);
  const stretch=1+.052*Math.sin(rise*Math.PI*2);
  machine.visible=props.visible=rise>.001;
  machine.scale.set(rise,rise*stretch,rise);
  props.scale.setScalar(rise);
  const unfolding=span(t,.46,.89);
  horizon.visible=unfolding>.002;
  horizon.scale.setScalar(Math.max(.001,unfolding));
  for(const item of residents.values()){
    item.visible=t>.26;
    item.scale.setScalar(lot(saved.indexOf(item.name)).k*span(t,.44,.89));
  }
}

fold(0);
ballOut.visible=eggShade.visible=false;
function openBox(){
  const startYaw=yaw+tiltX,startPitch=pitch+tiltY,startZoom=zoom;
  tiltX=tiltY=0;
  sound([[660,.08,.044,.47],[494,.43,.044,.54],[587,.97,.051,.65],[740,1.31,.038,.69],[988,1.78,.032,.78],[1318,2.01,.022,.92]]);
  animate(2650,t=>{
    fold(t);
    fly(span(t,.14,.952),startYaw,startPitch,startZoom,-.53,.54);
  },()=>{phase='town';});
}
function enter(){
  const from=[yaw,pitch,zoom];
  sound([[392,0,.04,.44],[523,.18,.035,.68]]);
  animate(1290,t=>{
    playAmount=smooth(t);
    fly(playAmount,...from,-.106,.172);
  },()=>{phase='ready';});
}
function overview(){
  if(animating||phase==='gift')return;
  if(phase==='reveal'){collect();return;}
  const from=[yaw,pitch,zoom],mix=playAmount,startDolly=dolly;
  animate(940,t=>{
    const q=smooth(t);
    dolly=startDolly*(1-q);playAmount=mix*(1-q);fly(q,...from,-.53,.54);
  },()=>{phase='town';restoreEgg();});
}
const {lining,lens,trinket}=ballOut.userData.parts;
const clamshell=group(lining,0,0,-.249);
clamshell.add(lens);
lens.geometry=new T.SphereGeometry(1,60,26,0,TAU,0,quarter);
lens.position.set(0,0,.249);
lens.material=bubble.clone();
lens.material.uniforms.plate.value=studio;
const clasp=ring(clamshell,metal,.249,.004,0);
clasp.position.z=.249;
for(const side of [-1,1]){
  const joint=mesh(lining,new T.CylinderGeometry(.014,.014,.044,12),metal,.031*side,0,-.249);
  joint.rotation.z=quarter;
}
const seal=group(ballOut,0,-.092,.258);
seal.rotation.x=.11;
oval(seal,oldGold,0,0,0,.059,.059,.012);
oval(seal,darkFelt,0,0,.006,.054,.054,.012);
const sealStar=jewel(seal,'star',goldFelt,0,0,.02,.043);
halo(seal,0,0,.032,.19,.67);
const seamGlow=halo(ballOut,0,.008,.074,.81,.81);
seamGlow.visible=false;
const confetti=Array.from({length:14},(_,i)=>{
  const mote=jewel(ballOut,i%4?'star':'heart',i%4?wick:pink,0,0,0,.01);
  mote.visible=false;return mote;
});
const colorsOfShell=[lavender,0xb46f78,0xa2674e,0xe0978d,0x51897a,0x6699b0,0x7d679f,0xc55b66,0xcd7487,0xc48068,0x736197,0x557f81];
const fineStep=(t,n)=>lerp(Math.round(t*n)/n,t,.135);
let dolly=0;
function turn(){
  if(animating||phase!=='ready')return;
  currentId=nextReward();
  lining.children[0].material=felt(colorsOfShell[names.indexOf(currentId)]);
  const from=wrap(handle.rotation.z),start=[yaw,pitch,zoom];
  sound([[153,0,.04,.068],[223,.17,.04,.084],[179,.285,.038,.08],[118,.604,.051,.137],
    [93,.85,.067,.116],[131,.976,.057,.133],[227,1.193,.044,.156],[181,1.414,.029,.146],
    [659,1.68,.044,.47],[988,1.73,.019,.51]]);
  wake(2170);stir(1.38);
  let kicked=false;
  animate(2010,t=>{
    fly(span(t,0,.291),...start,-.032,.168);
    const twist=span(t,0,.31)*.76+span(t,.372,.474)*.24;
    handle.rotation.z=lerp(from,-TAU,twist)-.086*Math.sin(Math.PI*span(t,.474,.65));
    if(!kicked&&t>.264){stir(.93);kicked=true;}
    dolly=span(t,.265,.893);
    const q=fineStep(clamp((t-.384)/.548),17);
    const travel=span(q,0,.756)+.049*Math.sin(Math.PI*span(q,.71,.929));
    ballOut.visible=eggShade.visible=q>0;
    const contact=span(q,0,.265);
    const bounce=.143*(1-contact)+.075*Math.abs(Math.sin(3*Math.PI*contact))*(1-contact)
      +.046*Math.sin(Math.PI*span(q,.31,.58));
    const wobble=Math.sin(q*Math.PI*4)*(1-q);
    ballOut.position.set(-.112*(1-travel)+.024*wobble,.369+bounce,.568+.549*travel);
    ballOut.rotation.set((travel-1)*2.39,.174*wobble,.27*wobble);
    eggShade.position.z=ballOut.position.z;eggShade.position.x=ballOut.position.x;
    eggShade.material.opacity=.85-2*bounce;
  },()=>{phase='egg';handle.rotation.z=0;});
}
function openEgg(){
  const start=[yaw,pitch,zoom];
  visiting=false;
  active=residents.get(currentId)||createReward(currentId);
  if(residents.has(currentId))settle(active);
  active.visible=false;
  stage.add(active);
  stage.position.set(0,.914,3.28);
  active.rotation.set(0,0,0);active.position.set(0,0,0);
  const note=melody[names.indexOf(currentId)];
  sound([[358,.12,.025,.24],[241,.95,.044,.065],[476,1.169,.042,.124],
    [note,1.37,.051,.56],[note*1.25,1.655,.037,.77],[note*1.5,2.088,.041,.77],[note*2,2.49,.016,.68]]);
  animate(3420,t=>{
    const glide=span(t,0,.422);
    visitAmount=span(t,.034,.482);
    dolly=1-glide;
    fly(glide,...start,0,.225);
    const hop=fineStep(span(t,.023,.354),16);
    const settle=span(t,.317,.434);
    const arc=Math.sin(hop*Math.PI);
    ballOut.position.set(-.176*arc,.369+.485*hop+.403*arc+.048*Math.sin(settle*Math.PI),1.117+2.163*hop);
    ballOut.scale.setScalar(1+3.19*hop);
    ballOut.rotation.z=.14*arc+.064*Math.sin(settle*TAU)*(1-settle);
    eggShade.visible=t<.115;
    lining.rotation.z=.25*(1-hop);
    const unlock=span(t,.278,.381);
    sealStar.rotation.z=-.34*unlock;
    const crack=fineStep(span(t,.368,.632),12);
    const click=.082*span(t,.306,.337)-.052*span(t,.342,.366);
    clamshell.rotation.x=-click-1.734*crack-.092*Math.sin(Math.PI*span(t,.591,.684));
    lens.material.uniforms.power.value=.92-.57*crack;
    seamGlow.visible=t>.305&&t<.749;
    seamGlow.material.opacity=.91*Math.sin(Math.PI*span(t,.306,.749));
    trinket.scale.setScalar(1-span(t,.415,.518));trinket.visible=t<.518;
    confetti.forEach((mote,i)=>{
      const p=clamp((t-.407-i*.007)/.329);
      const a=i*2.4+.68*p;
      mote.visible=p>0&&p<1;
      mote.position.set(Math.sin(a)*p*.369,.418*p+.088*Math.sin(Math.PI*p),Math.cos(a)*p*.234);
      mote.scale.setScalar(.013*Math.sin(p*Math.PI));
      mote.rotation.z=a+p*2;
    });
    active.visible=t>.486;
    const growth=fineStep(span(t,.486,.748),12);
    active.scale.setScalar(growth+.046*Math.sin(Math.PI*span(t,.706,.811)));
    active.position.y=-.231*(1-growth);
    active.rotation.y=.476*(1-growth);
    playPuppet(active,currentId,span(t,.582,1),true);
  },()=>{phase='reveal';});
}
function restoreEgg(){
  dolly=0;
  ballOut.visible=eggShade.visible=false;
  ballOut.position.set(0,.369,1.117);ballOut.scale.setScalar(1);
  ballOut.rotation.set(0,0,0);clamshell.rotation.x=0;
  trinket.visible=true;trinket.scale.setScalar(1);
  lens.material.uniforms.power.value=.92;
  lining.rotation.z=.25;sealStar.rotation.z=0;
}

function visit(id){
  if(!residents.has(id))return;
  const start=[yaw,pitch,zoom];
  active=residents.get(id);settle(active);currentId=id;visiting=true;
  world.attach(active);
  const source=active.position.clone(),k=active.scale.x;
  active.rotation.set(0,0,0);
  animate(1230,t=>{
    const q=smooth(t);
    visitAmount=q;
    fly(q,...start,0,.24);
    active.position.lerpVectors(source,vec(0,.914,3.28),q);
    active.position.y+=1.31*Math.sin(q*Math.PI);
    active.scale.setScalar(lerp(k,1,q));
    playPuppet(active,currentId,span(t,.24,1));
  },()=>{phase='reveal';});
}
function collect(){
  if(phase!=='reveal'||animating)return;
  const id=currentId;
  const firstVisit=!saved.includes(id);
  if(firstVisit){
    saved.push(id);
    try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch{}
  }
  const index=saved.indexOf(id);
  const {zone,x,z,k}=lot(index);
  const start=[yaw,pitch,zoom];
  world.attach(active);
  const from=active.position.clone(),startRotation=active.rotation.y;
  const end=world.worldToLocal(hamlets[zone].localToWorld(vec(x,.024+k*.074,z)));
  const mix=playAmount;
  sound([[587,.12,.03,.54],[880,.83,.032,.68]]);
  animate(1410,t=>{
    const q=smooth(t);
    visitAmount=1-q;
    playAmount=mix*(1-q);
    fly(q,...start,-zone*quarter-.37,.558);
    const drop=span(t,.14,.918);
    active.position.lerpVectors(from,end,drop);
    active.position.y+=1.56*Math.sin(drop*Math.PI);
    active.scale.setScalar(lerp(1,k,q));
    active.rotation.x*=1-q;
    active.rotation.y=startRotation+wrap(zone*quarter-startRotation)*drop;
    if(!visiting)ballOut.scale.setScalar(4.19*(1-span(t,0,.39)));
  },()=>{
    if(!visiting)restoreEgg();
    place(id,index,active);
    active=null;phase='town';
    if(firstVisit)welcome(index);
  });
}
