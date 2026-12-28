'use strict';
// 拾取、鼠标、触控、快捷键与流星光标
const ray=new T.Raycaster();ray.params.Line.threshold=.002;
function hit(x,y){
  const point=new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2);
  ray.setFromCamera(point,camera);
  if(phase==='gift')return 'unwrap';
  if(phase==='reveal'){
    if(!visiting){
      const button=sealStar.getWorldPosition(vec()).project(camera);
      if(Math.hypot((button.x-point.x)*innerWidth/2,(button.y-point.y)*innerHeight/2)<Math.max(27,innerHeight*.071*zoom))return 'collect';
    }
    const center=active.getWorldPosition(vec()).project(camera);
    const scale=Math.min(innerHeight,innerWidth*1.33)*zoom;
    const dx=(point.x-center.x)*innerWidth*.5/scale;
    const dy=(point.y-center.y)*innerHeight*.5/scale;
    if(Math.abs(dx)<.274&&dy>-.077&&dy<.49)return 'greet';
    return 'collect';
  }
  const front=Math.cos(yaw)*Math.cos(pitch);
  if(phase==='town'){
    const top=finial.getWorldPosition(vec()).project(camera);
    if(saved.length&&Math.hypot((top.x-point.x)*innerWidth/2,(top.y-point.y)*innerHeight/2)<Math.max(20,innerHeight*.028))return 'goodnight';
    if(!residents.size)return 'enter';
    const candidates=[machine,...residents.values()];
    const result=ray.intersectObjects(candidates,true).find(h=>{
      if(!h.object.isMesh)return false;
      for(let o=h.object;o;o=o.parent)if(!o.visible)return false;
      return true;
    });
    if(result){
      let node=result.object;
      while(node&&node!==machine&&!residents.has(node.name))node=node.parent;
      if(node&&node!==machine)return node.name;
    }
    return 'enter';
  }
  if(front<.35||Math.cos(pitch)<.4)return 'align';
  const object=phase==='egg'?ballOut:crank;
  const center=object.getWorldPosition(vec()).project(camera);
  const d=Math.hypot((center.x-point.x)*innerWidth/2,(center.y-point.y)*innerHeight/2);
  if(d<Math.max(26,(phase==='egg'?.103:.07)*Math.min(innerHeight,innerWidth*1.51)*zoom))return phase==='egg'?'open':'turn';
  if(phase==='ready'&&ray.intersectObject(bowl,false).length)return 'knock';
  return '';
}
function act(action){
  if(animating)return;
  const actions={unwrap:openBox,enter,turn,open:openEgg,collect,greet,goodnight,knock,align:()=>{
    const start=[yaw,pitch,zoom];
    animate(752,t=>fly(smooth(t),...start,-.106,.172));
  }};
  if(actions[action])actions[action]();
  else if(residents.has(action))visit(action);
}
canvas.style.cursor='pointer';
const touches=new Map();
let pinchStart=null;
function fingerSpan(){
  const [a,b]=touches.values();
  return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
}
canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||phase==='gift'||animating)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  canvas.setPointerCapture(e.pointerId);
  if(touches.size>1){
    drag=null;handle.rotation.z=0;
    pinchStart={d:fingerSpan(),zoom};
    e.stopImmediatePropagation();
  }
},true);
canvas.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinchStart&&touches.size>=2){
    zoom=T.MathUtils.clamp(pinchStart.zoom*fingerSpan()/pinchStart.d,.69,phase==='town'?2.79:1.42);
    invalidate();e.stopImmediatePropagation();
  }
},true);
for(const event of ['pointerup','pointercancel','lostpointercapture']){
  canvas.addEventListener(event,e=>{
    if(!touches.delete(e.pointerId)||!pinchStart)return;
    if(touches.size<2){
      pinchStart=null;
      if(zoom<=.70&&phase==='ready'&&!animating)overview();
    }
  },true);
}
canvas.onpointerdown=e=>{
  if(animating||e.button!==0||drag)return;
  sound([[1120,0,.087,.047],[452,.003,.12,.066],[218,.014,.072,.086]]);
  hintDot.hidden=true;
  const center=crank.getWorldPosition(vec()).project(camera);
  const cx=(center.x+1)*innerWidth/2,cy=(1-center.y)*innerHeight/2;
  drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,action:hit(e.clientX,e.clientY),cx,cy,
    theta:Math.atan2(e.clientY-cy,e.clientX-cx),moved:false,twist:0,angle:active?.rotation.y,tilt:active?.rotation.x};
  canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
};
canvas.onpointermove=e=>{
  if(animating)return;
  if(!drag){
    if(phase==='gift'&&!reduced){
      tiltX=(e.clientX/innerWidth-.5)*.28;tiltY=(e.clientY/innerHeight-.5)*.18;invalidate();
    }
    return;
  }
  if(drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>5)drag.moved=true;
  if(!drag.moved)return;
  if(drag.action==='unwrap'){
    const stretch=clamp(Math.hypot(dx,dy)/122);
    bow.scale.set(1+.32*stretch,1-.36*stretch,1);
    bow.rotation.y=-.21+dx*.002;
  }else if(drag.action==='turn'){
    const theta=Math.atan2(e.clientY-drag.cy,e.clientX-drag.cx);
    const arc=wrap(theta-drag.theta);
    drag.theta=theta;drag.twist+=arc;
    handle.rotation.z=-drag.twist;
    stir(Math.min(.56,Math.abs(arc)*1.38));
    wake(900);
  }else if(phase==='reveal'){
    active.rotation.y=drag.angle+dx*.011;
    active.rotation.x=T.MathUtils.clamp(drag.tilt+dy*.005,-.21,.54);
  }else{
    const span=Math.min(innerWidth,innerHeight);
    yaw=drag.yaw+TAU*dx/(.84*span);
    pitch=drag.pitch+TAU*dy/(1.43*span);
  }
  invalidate();
};
canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {action,moved,twist:dragAngle}=drag;
  drag=null;canvas.style.cursor='grab';
  pitch=wrap(pitch);yaw=wrap(yaw);
  if(action==='turn'&&moved&&Math.abs(dragAngle)<.26){
    const from=handle.rotation.z;
    animate(230,t=>{handle.rotation.z=from*(1-smooth(t));});
  }else if(!moved||action==='turn'||action==='unwrap')act(action);
  invalidate();
};
canvas.onlostpointercapture=()=>{
  if(drag){drag=null;handle.rotation.z=0;if(phase==='gift')fold(0);invalidate();}
};
canvas.onwheel=e=>{
  e.preventDefault();
  if(animating||drag||phase==='gift')return;
  zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.0012),.69,phase==='town'?2.79:1.71);
  if(zoom<=.70&&phase==='ready')overview();
  invalidate();
};
window.onkeydown=e=>{
  if(animating||drag)return;
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();
    act({gift:'unwrap',town:'enter',ready:'turn',egg:'open',reveal:e.key===' '?'greet':'collect'}[phase]);
    return;
  }
  if(phase==='gift')return;
  if(phase==='reveal'&&e.key.startsWith('Arrow')){
    active.rotation.y+=e.key==='ArrowLeft'?-.17:.17;invalidate();return;
  }
  if(e.key==='ArrowLeft')yaw-=.14;
  if(e.key==='ArrowRight')yaw+=.14;
  if(e.key==='ArrowDown')pitch-=.14;
  if(e.key==='ArrowUp')pitch+=.14;
  if(e.key==='Home'){yaw=-.106;pitch=.172;zoom=1;}
  if(e.key==='Escape'){if(phase==='town'&&saved.length)goodnight();else overview();}
  invalidate();
};
window.onresize=resize;
// The sky and shooting star are independent of the camera and of each other.
const sky=document.querySelector('#sky'),meteor=document.querySelector('#meteor');
const trail=meteor.getContext('2d');
const cursor={x:0,y:0,visible:false,down:false},tail=[];
function stars(){
  sky.replaceChildren();
  const count=innerWidth<650?11:21;
  for(let i=0;i<count;i++){
    const pin=document.createElement('i');
    const x=i%2?rand(.035,.329):rand(.68,.967);
    pin.style.left=x*100+'%';
    pin.style.top=((i*.618+Math.random()*.077)%1)*95+2+'%';
    pin.style.setProperty('--d',rand(5,11)+'s');
    pin.style.setProperty('--a',rand(-18,17)+'px');
    pin.style.setProperty('--b',rand(-20,15)+'px');
    pin.style.setProperty('--delay',-random()*10+'s');
    pin.style.setProperty('--r',rand(2,5.8)+'px');
    sky.appendChild(pin);
  }
}
stars();
let trailFrame=0;
function fitTrail(){
  const dpr=Math.min(devicePixelRatio,2);
  meteor.width=Math.ceil(innerWidth*dpr);meteor.height=Math.ceil(innerHeight*dpr);
  trail.setTransform(dpr,0,0,dpr,0,0);
  tail.length=0;
}
fitTrail();window.addEventListener('resize',fitTrail);
function paintStar(x,y,r,angle){
  trail.beginPath();
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5+angle;
    const d=j%2?r*.49:r;
    trail[j?'lineTo':'moveTo'](x+Math.sin(a)*d,y-Math.cos(a)*d);
  }
  trail.closePath();
  trail.fill();
}
function drawTrail(now){
  trailFrame=0;
  trail.clearRect(0,0,innerWidth,innerHeight);
  while(tail.length&&now-tail[0].t>266)tail.shift();
  if(!cursor.visible)return;
  trail.lineCap='round';
  for(let i=0;i<tail.length;i++){
    const p=tail[i],q=tail[i+1]||cursor;
    const fade=clamp(1-(now-p.t)/266);
    trail.globalAlpha=fade*.78;
    trail.strokeStyle='#ffc67e';trail.lineWidth=3.8*fade;
    trail.beginPath();trail.moveTo(p.x,p.y);trail.lineTo(q.x,q.y);trail.stroke();
    if(i%3===0){
      trail.fillStyle='#fff5c1';
      paintStar(p.x+p.dx,p.y+p.dy+13*(1-fade),2.9*fade,.32);
    }
  }
  trail.globalAlpha=1;
  const radius=cursor.down?7.2:10.8;
  if(cursor.target&&!cursor.down){
    trail.strokeStyle='#ffda83';trail.lineWidth=1.2;
    trail.beginPath();trail.arc(cursor.x,cursor.y,15,0,TAU);trail.stroke();
  }
  trail.shadowColor='#ffac3e';trail.shadowBlur=9;trail.fillStyle='#ffcc66';
  paintStar(cursor.x,cursor.y,radius,-.275);
  trail.shadowBlur=0;trail.lineWidth=1.18;trail.strokeStyle='#793c29';trail.stroke();
  trail.fillStyle='#fff5c5';paintStar(cursor.x-.65,cursor.y-.88,radius*.66,-.275);
  if(tail.length)trailFrame=requestAnimationFrame(drawTrail);
}
function point(e){
  const visible=e.pointerType==='mouse'||e.pointerType==='pen';
  if(!reduced&&cursor.visible&&visible&&Math.hypot(cursor.x-e.clientX,cursor.y-e.clientY)>1){
    tail.push({x:cursor.x,y:cursor.y,dx:rand(-6,6),dy:rand(-6,6),t:performance.now()});
    if(tail.length>34)tail.shift();
  }
  cursor.target=visible&&!animating&&(
    (phase==='reveal'&&hit(e.clientX,e.clientY)==='greet')||
    (phase==='town'&&saved.length&&Math.abs(e.clientY-(1-finial.getWorldPosition(vec()).project(camera).y)*innerHeight/2)<23&&hit(e.clientX,e.clientY)==='goodnight')||
    ((phase==='ready'||phase==='egg')&&['open','turn'].includes(hit(e.clientX,e.clientY))));
  cursor.visible=visible;cursor.x=e.clientX;cursor.y=e.clientY;cursor.down=!!e.buttons;
  canvas.classList.toggle('shooting',visible);
  if(!trailFrame)trailFrame=requestAnimationFrame(drawTrail);
}
for(const kind of ['pointermove','pointerdown','pointerup'])canvas.addEventListener(kind,point);
function leave(){
  cursor.visible=false;tail.length=0;
  trail.clearRect(0,0,innerWidth,innerHeight);canvas.classList.remove('shooting');
}
canvas.addEventListener('pointerleave',leave);
window.addEventListener('blur',leave);

resize();
