'use strict';
// 画质、声音、镜头状态与分层渲染
function invalidate(){
  if(queued)return;
  queued=true;
  requestAnimationFrame(()=>{
    queued=false;
    if(!animating)view();
  });
}
function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia("(pointer:coarse)").matches?1.6:2,Math.sqrt(townSettings.pixelBudget/(w*h))));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  invalidate();
}

let audio;
function sound(notes){
  if(townSettings.volume<=0)return;
  try{
    audio ||= new(window.AudioContext||window.webkitAudioContext)();
    audio.resume();
    for(const [frequency,delay,volume,length] of notes){
      const wave=audio.createOscillator(),gain=audio.createGain(), t=audio.currentTime+delay;
      wave.frequency.value=frequency;gain.gain.setValueAtTime(volume*townSettings.volume,t);
      gain.gain.exponentialRampToValueAtTime(.0001,t+length);
      wave.connect(gain);gain.connect(audio.destination);wave.start(t);wave.stop(t+length);
    }
  }catch{}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=t=>Math.min(1,Math.max(t,0));
const smooth=t=>t*t*(3-2*t);
const span=(t,start,end)=>smooth(clamp((t-start)/(end-start)));
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t));
const lerp=T.MathUtils.lerp;
let phase='gift',animating=false,queued=false,yaw=-.39,pitch=.34,zoom=1;
let giftAmount=1,playAmount=0,visitAmount=0;
let active=null,currentId=null,visiting=false;
let drag=null,tiltX=0,tiltY=0;
const stage=group(world);
const focus=vec();
add(world,new T.PointLight(0xffb260,1.8,4.2),-.82,1.25,2.41);
const floor=shadow(scene,0,-.241,0,6.83,5.7,.92);
// Draw repeated stationary stitches, studs and flower buds as instances. Keep
// every hinged panel and every collectible in its own local coordinate system.
function instanceDetails(root,omit){
  const batches=new Map();
  const visitNode=node=>{
    if(omit.has(node))return;
    if(node.isMesh&&!node.children.length&&!node.material.transparent){
      const groupID=[node.geometry.id,node.material.id,node.castShadow,node.receiveShadow].join('/');
      if(!batches.has(groupID))batches.set(groupID,[]);
      batches.get(groupID).push(node);
    }
    node.children.forEach(visitNode);
  };
  visitNode(root);
  const inverse=root.matrixWorld.clone().invert();
  for(const batch of batches.values()){
    if(batch.length<3)continue;
    const sample=batch[0];
    const instanced=new T.InstancedMesh(sample.geometry,sample.material,batch.length);
    instanced.castShadow=sample.castShadow;
    instanced.receiveShadow=sample.receiveShadow;
    batch.forEach((node,index)=>{
      instanced.setMatrixAt(index,node.matrixWorld.clone().premultiply(inverse));
      node.removeFromParent();
    });
    root.add(instanced);
  }
}
world.updateMatrixWorld(true);
const moving=new Set([moonFace,...residents.values(),...eggs.map(e=>e.ball),...pendants.map(p=>p.hinge),bow,handle,ballOut]);
for(const root of [machine,horizon,lid,props,...panels])instanceDetails(root,moving);
// Keep the foreground tactile as the camera approaches an opened capsule.
// The distant layer is still drawn from the current camera on every move.
const sceneryTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false});
sceneryTarget.texture.colorSpace=T.SRGBColorSpace;
const softScene=new T.Scene();
const screenCamera=new T.OrthographicCamera(-1,1,1,-1,0,2);
const softMaterial=new T.ShaderMaterial({
  depthWrite:false,depthTest:false,transparent:true,premultipliedAlpha:true,
  uniforms:{image:{value:sceneryTarget.texture},stepUV:{value:new T.Vector2()},strength:{value:0}},
  vertexShader:`
    varying vec2 st;
    void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
    uniform sampler2D image;
    uniform vec2 stepUV;
    uniform float strength;
    varying vec2 st;
    void main(){
      vec4 blur=vec4(0.);
      for(int i=0;i<20;i++){
        float u=float(i)+.5;
        float a=u*2.399963;
        vec2 d=vec2(cos(a),sin(a))*sqrt(u*.05);
        blur+=texture2D(image,st+stepUV*d);
      }
      blur*=.05;
      blur.rgb*=mix(vec3(1.),vec3(.47,.405,.485),strength);
      gl_FragColor=blur;
      #include <colorspace_fragment>
    }
  `
});
softScene.add(new T.Mesh(new T.PlaneGeometry(2,2),softMaterial));
let isolated=null;
function portraitLayer(object,layer){
  object.traverse(node=>node.layers.set(layer));
}
function renderLayers(){
  const isolatedNow=visitAmount>.015?active:null;
  if(isolatedNow!==isolated){
    if(isolated)portraitLayer(isolated,0);
    isolated=isolatedNow;
    portraitLayer(ballOut,isolated?1:0);
    if(isolated){
      portraitLayer(isolated,1);
      scene.traverse(node=>{if(node.isLight)node.layers.enable(1);});
    }
  }
  if(!isolated){renderer.render(scene,camera);return;}
  const scale=Math.min(1,970/innerWidth);
  sceneryTarget.setSize(Math.round(innerWidth*scale),Math.round(innerHeight*scale));
  renderer.setRenderTarget(sceneryTarget);
  renderer.render(scene,camera);
  renderer.setRenderTarget(null);
  const t=span(visitAmount,.025,.93);
  softMaterial.uniforms.strength.value=t;
  const radius=t*Math.min(innerWidth,innerHeight)*.010;
  softMaterial.uniforms.stepUV.value.set(radius/innerWidth,radius/innerHeight);
  renderer.render(softScene,screenCamera);
  camera.layers.set(1);
  renderer.autoClear=false;
  renderer.clearDepth();
  renderer.render(scene,camera);
  renderer.autoClear=true;
  camera.layers.set(0);
}
