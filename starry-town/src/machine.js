'use strict';
// 机身、旋钮、穹顶与玻璃材质
// The wall wraps from one jamb around the back to the other jamb.
function body(){
  const vertices=[],uv=[],faces=[],steps=180,rows=72;
  for(let j=0;j<=rows;j++){
    const y=.048+j/rows*1.302,r=1.103-.095*y;
    const halfWidth=Math.sqrt(Math.max(0,.409**2-Math.max(0,y-.315)**2));
    const start=Math.asin(halfWidth/r);
    for(let i=0;i<=steps;i++){
      const theta=start+(TAU-2*start)*i/steps;
      vertices.push(r*Math.sin(theta),y,r*Math.cos(theta));
      uv.push(theta/TAU,j/rows);
      const k=j*(steps+1)+i;
      if(i&&j)faces.push(k-steps-2,k-steps-1,k,k-steps-2,k,k-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);geo.computeVertexNormals();
  fleece(mesh(machine,geo,felt(0x8673a3,7,1.5)),65500,.021);
  const arch=[[-.405,.045],[-.405,.30]];
  for(let i=0;i<=48;i++)arch.push([-.405*Math.cos(Math.PI*i/48),.315+.405*Math.sin(Math.PI*i/48)]);
  arch.push([.405,.045]);
  const edge=arch.map(([x,y])=>[x,y,Math.sqrt((1.103-.095*y)**2-x*x)]);
  const wall=[],indices=[];
  edge.forEach(([x,y,z],i)=>{
    wall.push(x,y,z,x,y,.29);
    const n=i*2;
    if(i)indices.push(n-2,n-1,n,n,n-1,n+1);
  });
  const lining=new T.BufferGeometry();
  lining.setAttribute('position',new T.Float32BufferAttribute(wall,3));
  lining.setIndex(indices);lining.computeVertexNormals();
  mesh(machine,lining,cavity);
  mesh(machine,new T.BoxGeometry(.84,.70,.035),cavity,0,.38,.30);
  fleece(thread(machine,felt(ivory,2,.42),edge,.067,100),6200,.018);
  fleece(oval(machine,darkFelt,0,.062,1.002,.482,.058,.394),2100);
  const lip=[];
  for(let i=0;i<=50;i++){
    const a=Math.PI*i/50;
    lip.push([.457*Math.cos(a),.069,1.008+.37*Math.sin(a)]);
  }
  thread(machine,metal,lip,.022,64);
  const boot=new T.TorusGeometry(1.081,.076,18,144,TAU-.821);
  const trim=fleece(mesh(machine,boot,felt(ivory,6,.48),0,.095,0),9400,.021);
  trim.rotation.order='YXZ';trim.rotation.x=-quarter;trim.rotation.y=.4105-quarter;
  lathe(machine,felt(0x704d85,5,.55),[[0,.025],[1.018,.025],[1.064,.05],[1.06,.108],[0,.108]]);
  ring(machine,oldGold,.87,.016,.025);
  for(let i=0;i<8;i++){
    const a=TAU*i/8;
    const deco=jewel(machine,'star',goldFelt,.63*Math.cos(a),.018,.63*Math.sin(a),.083);
    deco.rotation.x=quarter;deco.rotation.z=a;
  }
  jewel(machine,'moon',cloud,0,.012,0,.32).rotation.x=quarter;
}
body();
for(let i=0;i<4;i++){
  const a=.96+i*1.47;
  const medallion=mount(machine,a,.738,1.031);
  fleece(oval(medallion,darkFelt,0,0,0,.299,.308,.06),1400,.016);
  const embroidery=jewel(medallion,i%2?'star':'moon',goldFelt,0,0,.067,.224,i%2?-.22:.22);
  embroidery.rotation.x=-.10;
  ring(medallion,felt(0xb58bb6),.273,.011,0,false).position.z=.025;
}
for(let j=0;j<4;j++){
  for(let i=0;i<22;i++){
    const a=(i+rand(-.23,.23))*TAU/22+j*.109, y=.277+j*.272+rand(-.065,.065);
    if(Math.cos(a)>.846 || [0,1,2,3].some(k=>Math.hypot(Math.sin((a-.96-k*1.47)/2)*2,y-.74)<.331))continue;
    const piece=mount(machine,a,y,1.102-y*.095);
    if(random()<.72)jewel(piece,'star',random()<.77?goldFelt:cloud,0,0,.012,rand(.031,.082),rand(-.4,.45));
    else oval(piece,pearl,0,0,0,.019);
  }
}
for(const side of [-1,1]){
  for(const [x,y,r] of [[.555,.88,.083],[.352,1.13,.044],[.486,.416,.064],[.629,.278,.037],[.438,.67,.024]]){
    const badge=mount(machine,side*x,y,1.112-y*.095);
    jewel(badge,'star',goldFelt,0,0,0,r,side*.26);
  }
}
for(let i=0;i<98;i++){
  const a=TAU*i/98;
  const stitch=mount(machine,a,1.228,.994);
  oval(stitch,cloud,0,0,.003,.022,.006,.007).rotation.z=.30;
}
for(const [y,r,w,mat] of [[1.283,1.004,.038,metal],[1.345,1.015,.068,felt(lavender,6,.45)],[1.395,1.018,.016,metal]]){
  const trim=ring(machine,mat,r,w,y);
  if(w>.05)fleece(trim,8900,.023);
}
lathe(machine,felt(0x684975,4,1),[[0,1.248],[.992,1.26],[1.038,1.354],[.99,1.391],[0,1.391]]);
const crank=group(machine,0,1.023,1.025);
ring(crank,oldGold,.25,.038,0,false);
ring(crank,metal,.23,.017,0,false).position.z=.045;
oval(crank,metal,0,0,.035,.237,.237,.063);
fleece(oval(crank,cloud,0,0,.098,.176,.176,.056),1300,.013);
const handle=group(crank,0,0,.151);
fleece(oval(handle,felt(0xe7b56c),0,0,0,.206,.083,.083),2400,.014);
for(let j=0;j<24;j++){
  const a=TAU*j/24;
  oval(crank,metal,.253*Math.cos(a),.253*Math.sin(a),.034,.009);
}
const topY=3.013;
const cap=mesh(machine,new T.SphereGeometry(1,100,36,0,TAU,0,quarter),felt(0x88739e,5,1.55),0,topY,0);
cap.scale.set(.952,.504,.952);
fleece(cap,34600,.022);
lathe(machine,darkFelt,[[0,2.997],[.938,2.997],[.941,3.013],[0,3.013]]);
fleece(ring(machine,felt(ivory,6,.55),.949,.079,topY),13200,.022);
ring(machine,metal,.939,.019,topY-.065);
function braid(radius,y,loops,thickness,color){
  const path=[];
  for(let i=0;i<=loops*8;i++){
    const a=TAU*i/(loops*8), r=radius+thickness*Math.cos(a*loops);
    path.push([r*Math.sin(a),y+thickness*Math.sin(a*loops),r*Math.cos(a)]);
  }
  thread(machine,color,path,thickness*.69,loops*8);
}
braid(1.021,3.019,106,.009,felt(0xeab878,5,.2));
braid(1.076,1.347,118,.008,felt(0xd3a4c0,5,.2));
braid(1.038,1.277,96,.007,metal);
for(let i=0;i<38;i++){
  const a=i*2.4, y=rand(.115,.468),r=.952*Math.sqrt(1-(y/.504)**2);
  if(r*Math.cos(a)>.72&&Math.abs(r*Math.sin(a))<.31)continue;
  const piece=mount(machine,a,topY+y,r);
  piece.rotateX(-Math.atan(y*.952**2/(r*.504**2)));
  if(i%4===1)oval(piece,pearl,0,0,.012,.018);
  else jewel(piece,'star',i%3?goldFelt:cloud,0,0,.009,rand(.034,.079),rand(-.5,.5));
}
for(let i=0;i<4;i++){
  const badge=mount(machine,i*quarter,3.104,.946);
  if(i%2)badge.scale.setScalar(.38);
  else for(let j=0;j<21;j++){
    const a=TAU*j/21;
    oval(badge,cloud,.249*Math.cos(a),.261*Math.sin(a),.041,.015,.004,.005).rotation.z=a+quarter;
  }
  fleece(oval(badge,violet,0,0,0,.286,.30,.084),2000,.016);
  jewel(badge,i%2?'star':'moon',goldFelt,0,.008,.08,.235,.20);
}
fleece(oval(machine,cloud,0,3.514,0,.225,.078,.225),1300,.014);
fleece(oval(machine,violet,0,3.627,0,.124,.115,.124),1100,.014);
const finial=jewel(machine,'star',goldFelt,0,3.808,0,.145,-.08);
finial.scale.z=.32;
// An off-camera light tent supplies the reflections on glass and brass.
const studio=texture(1024,512,(c,w,h)=>{
  c.fillStyle='#372334';c.fillRect(0,0,w,h);
  function card(x,y,rx,ry,tint){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,tint);g.addColorStop(.32,tint+'bb');g.addColorStop(1,tint+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  card(170,254,106,180,'#eb9b56');
  card(515,90,220,115,'#fff5dc');
  card(885,200,80,144,'#ffcb90');
  for(const x of [92,339,687,710,916]){
    c.fillStyle='#ffebce';c.fillRect(x,120,x===687?19:7,139);
  }
  for(let i=0;i<68;i++)card(rand(0,1024),rand(120,380),rand(3,13),rand(4,13),'#ffcd79');
});
studio.colorSpace=T.SRGBColorSpace;
const environment=studio.clone();
environment.mapping=T.EquirectangularReflectionMapping;
environment.needsUpdate=true;
scene.environment=environment;
const glassVertex=`
varying vec3 vNormalEye, vPositionEye;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  vPositionEye=p.xyz;
  vNormalEye=normalMatrix*normal;
  gl_Position=projectionMatrix*p;
}`;
const glassFragment=`
uniform sampler2D plate;
uniform float power;
varying vec3 vNormalEye, vPositionEye;
float bar(vec2 coord, vec2 center, vec2 size){
  vec2 d=abs((coord-center)/size);
  return exp(-pow(d.x,3.)-pow(d.y,4.));
}
void main(){
  vec3 N=normalize(vNormalEye), V=normalize(-vPositionEye);
  float f=clamp(abs(dot(V,N)),0.,1.);
  vec3 R=reflect(-V,N);
  vec2 uv=vec2(.5+atan(R.x,R.z)*.159155,.5-asin(R.y)*.31831);
  vec3 col=texture2D(plate,uv).rgb;
  float edge=pow(1.-f,3.);
  float shine=bar(N.xy,vec2(-.42,.43),vec2(.068,.033))+
              bar(N.xy,vec2(-.52,.39),vec2(.018,.041))+
              bar(N.xy,vec2(.57,.44),vec2(.019,.065));
  float arc=bar(vec2(f,N.y),vec2(.394,.14),vec2(.021,.42))+
            bar(vec2(f,N.y),vec2(.46,.06),vec2(.01,.29))*.56;
  float gloss=pow(max(dot(N,normalize(vec3(-.57,.8,.46))),0.),68.);
  float line=exp(-abs(f-.18)*53.);
  float lamp=pow(max(dot(N,normalize(vec3(-.44,.53,.69))),0.),36.);
  float rimLight=exp(-abs(f-.30)*17.)*smoothstep(.05,.34,abs(N.y));
  float reflection=.038+edge*.54+arc*.36+shine*.75+line*.66+gloss*.53+lamp*.34+rimLight*.23;
  col=mix(col*1.25,vec3(1.,.82,.68),.23)+vec3(1.,.93,.82)*(arc+shine+line+gloss+lamp*.66+rimLight*.7);
  gl_FragColor=vec4(col,clamp(power*(reflection+length(col)*.089),.02,.89));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function crystal(strength){
  return new T.ShaderMaterial({vertexShader:glassVertex,fragmentShader:glassFragment,
    uniforms:{power:{value:strength},plate:{value:studio}},transparent:true,depthWrite:false});
}
const clear=crystal(.96),bubble=crystal(.92);
const bowl=mesh(machine,new T.SphereGeometry(1.241,128,88,0,TAU,.823,1.482),clear,0,2.195,0);
bowl.renderOrder=7;
const bottomHalf=new T.SphereGeometry(1,32,16,0,TAU,quarter,quarter);
const gem=new T.MeshStandardMaterial({color:0xf65a70,roughness:.13,metalness:.43,emissive:0x702115,envMapIntensity:1.8});
const eggs=[];
function egg(parent,x,y,z,r,type,tilt,base){
  const ball=group(parent,x,y,z);
  const lining=group(ball);
  lining.rotation.z=tilt;
  const shell=mesh(lining,bottomHalf,felt(base),0,0,0);
  const cup=mesh(lining,bottomHalf,felt(0xb99c9d),0,0,0);
  cup.material.side=T.BackSide;
  cup.scale.setScalar(.962*r);
  shell.scale.setScalar(r*.984);
  fleece(shell,570,.014);
  ring(lining,metal,r*.979,.005,0);
  const lens=oval(ball,bubble,0,0,0,r);
  lens.renderOrder=4;
  const trinket=group(ball,0,-.012,0);
  if(base!==ivory&&r>.255){
    const patch=mount(lining,-.04,-r*.39,r*.906);
    patch.rotation.x=.41;
    jewel(patch,'star',goldFelt,0,0,.003,r*.21,.32);
  }
  if(type==='key')key(trinket,0,0,.042,1.19,-.29);
  else if(type==='heart'){
    jewel(trinket,'heart',gem,0,-.012,.018,.143,.07).scale.z=.29;
    ring(trinket,metal,.033,.008,.108,false);
    light(trinket,-.035,.006,.097,.009);
    for(let i=0;i<6;i++){
      const x=.086*Math.sin(i*2.4),y=.05*Math.cos(i*1.2);
      oval(trinket,spot,x,y,.089,.0036);
    }
  }else{
    const color=type==='moon'?goldFelt:base===ivory?violet:goldFelt;
    jewel(trinket,type,color,0,0,.034,.154,rand(-.5,.5)).scale.z=.36;
    for(let i=0;i<3;i++)oval(trinket,pearl,rand(-.13,.13),-.118,rand(-.08,.08),.026);
  }
  ball.userData.parts={lining,lens,trinket};
  return ball;
}
