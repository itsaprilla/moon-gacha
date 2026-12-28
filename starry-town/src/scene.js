'use strict';
// 场景、灯光、羊毛纹理与基础造型
const T = THREE, TAU = Math.PI * 2;
const canvas = document.querySelector('#town');
const hintDot=document.getElementById('tip');
const scene = new T.Scene(), camera = new T.PerspectiveCamera(25,1,.05,55);
const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=townSettings.exposure;
const vec=(...args)=>new T.Vector3(...args);
let seed=23111;
function random(){
  seed=1664525*seed+1013904223>>>0;
  return seed/4294967296;
}
const rand=(a,b)=>a+(b-a)*random();
function add(parent,item,x=0,y=0,z=0){
  item.position.set(x,y,z);
  parent.add(item);
  return item;
}
const group=(...args)=>add(args[0],new T.Group(),...args.slice(1));
const world=group(scene), machine=group(world), prize=group(world), props=group(world);
prize.visible=false;
const hemi=add(scene,new T.HemisphereLight(0xffeadc,0xb89cbe,1.04));
const main=add(scene,new T.DirectionalLight(0xffdeb0,2.12),-4,7,4);
main.castShadow=true;
Object.assign(main.shadow.camera,{left:-3.4,right:3.4,top:5,bottom:-2,near:.4,far:16});
const sidePixels=matchMedia("(pointer:coarse)").matches?1024:2048;main.shadow.mapSize.set(sidePixels,sidePixels);
main.shadow.normalBias=.006;
main.shadow.bias=-.00023;
main.shadow.radius=4;
const rim=add(scene,new T.DirectionalLight(0xffb665,3.32),3,3,-4);
const cool=add(scene,new T.DirectionalLight(0xe6cfff,.62),-3,2,-4);
add(scene,new T.PointLight(0xffa147,2.69,5),1.85,.7,1.4);
add(scene,new T.PointLight(0xffb45f,2.05,4),-1.7,1,1.15);
function texture(width,height,paint){
  const surface=document.createElement('canvas');
  surface.width=width;surface.height=height;
  paint(surface.getContext('2d'),width,height);
  const map=new T.CanvasTexture(surface);
  map.anisotropy=4;
  return map;
}
// The pattern is sampled in the material's own space, so the nap follows the
// fabric even as a ball rolls. A coarse layer of roving sits below short curls.
const woolMap=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#a9a9a9';c.fillRect(0,0,w,h);
  c.lineCap='round';
  for(let pass=0;pass<3;pass++){
    const count=[8900,55000,98000][pass];
    for(let i=0;i<count;i++){
      const x=random()*w,y=random()*h;
      const a=Math.sin(x*.031+y*.024)*1.44+Math.cos(y*.019-x*.012)+rand(-1,1)*(.46+pass*.68);
      const r=rand(.49,1.47)*[24,11,6][pass],curl=rand(-1.83,1.83);
      const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      const light=random()>.45;
      c.strokeStyle=light?['#f5f5f520','#ffffff44','#ffffff86'][pass]:['#16161624','#14141447','#15151572'][pass];
      c.lineWidth=rand(.56,1.37)*[6.5,2.25,1.07][pass];
      c.beginPath();
      const wrapX=x<50?w:x>w-50?-w:0,wrapY=y<50?h:y>h-50?-h:0;
      for(const offsetX of wrapX?[0,wrapX]:[0]){
        for(const offsetY of wrapY?[0,wrapY]:[0]){
          const xx=x+offsetX,yy=y+offsetY;
          c.moveTo(xx-dx,yy-dy);
          c.bezierCurveTo(xx-.23*dx+dy*curl,yy-.23*dy-dx*curl,xx+.26*dx-dy*curl*.64,yy+.26*dy+dx*curl*.64,xx+dx,yy+dy);
        }
      }
      c.stroke();
    }
  }
});
woolMap.wrapS=woolMap.wrapT=T.RepeatWrapping;
const glowMap=texture(128,128,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,1],[.07,.84],[.2,.38],[.5,.09],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,w,h);
});
const shadowMap=texture(256,256,(c,w,h)=>{
  const g=c.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,'#fff');g.addColorStop(.51,'#ffffffed');g.addColorStop(.76,'#ffffff6a');g.addColorStop(1,'#fff0');
  c.fillStyle=g;c.fillRect(0,0,w,h);
});
const materials=new Map();
function felt(color,u=1,v=.65){
  const key=[color,u,v].join();
  if(!materials.has(key)){
    const mat=new T.MeshStandardMaterial({color,roughness:1,envMapIntensity:.19});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.nap={value:woolMap};
      shader.vertexShader='varying vec3 clothPos,clothN;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 dims=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
        #ifdef USE_INSTANCING
          dims*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        #endif
        clothPos=position*dims;
        clothN=normal/max(dims,vec3(.0001));
      `);
      shader.fragmentShader=`
        uniform sampler2D nap;
        varying vec3 clothPos,clothN;
        float wool(vec3 p,vec3 w){
          return dot(w, vec3(texture2D(nap,p.zy).r,texture2D(nap,p.xz).r,texture2D(nap,p.xy).r));
        }
      `+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 w=abs(normalize(clothN));
        w*=w;w*=w;w/=max(.001,w.x+w.y+w.z);
        float weave=wool(clothPos*.51,w);
        float wisps=wool(clothPos*.192+.241,w);
        float fibers=.65*weave+.35*wisps;
        diffuseColor.rgb*=clamp(.73+(weave-.64)*.66+(wisps-.64)*.39,.23,1.35);
      `).replace('#include <normal_fragment_maps>',`
        vec3 baseN=normal;
        vec3 dPdx=dFdx(-vViewPosition),dPdy=dFdy(-vViewPosition);
        vec3 rx=cross(dPdy,normal),ry=cross(normal,dPdx);
        float det=dot(dPdx,rx);
        vec3 gradient=(dFdx(fibers)*rx+dFdy(fibers)*ry)/max(.000001,abs(det));
        normal=normalize(normal-sign(det)*gradient*.0044);
      `).replace('#include <opaque_fragment>',`
        float grazing=1.-abs(dot(normalize(vViewPosition),baseN));
        vec3 fiberColor=sqrt(diffuseColor.rgb);
        outgoingLight=outgoingLight*.91+fiberColor*(.013+.073*fibers);
        outgoingLight+=fiberColor*pow(grazing,2.3)*(.11+fibers*.29)*vec3(1.,.78,.55);
        #include <opaque_fragment>
      `);
    };
    materials.set(key,mat);
  }
  return materials.get(key);
}
// Rounded, stuffed cross sections for the quilted badges.
function padded(type){
  const vertices=[],uv=[],indices=[];
  const moon=type==='moon',cols=moon?56:60,rows=18;
  for(let i=0;i<=cols;i++){
    const t=i/cols,angle=moon?1.13+t*4.51:t*TAU;
    const c=Math.cos(angle),s=Math.sin(angle);
    const starRadius=.555+.416*Math.pow(.5+.5*Math.cos(5*(angle-Math.PI*.5)),1.75);
    const bulge=Math.pow(Math.max(.000001,Math.sin(t*Math.PI)),.69);
    for(let j=0;j<=rows;j++){
      const v=j/rows,phi=v*TAU;
      if(moon){
        const radius=.966-.257*bulge+.345*Math.cos(phi)*bulge;
        vertices.push(.035+c*radius,.065+s*radius,.265*bulge*Math.sin(phi));
      }else{
        const lat=(v-.5)*Math.PI;
        const radius=starRadius*Math.cos(lat);
        vertices.push(c*radius,s*radius,.29*Math.sin(lat)*(1-.28*radius));
      }
      uv.push(t,v);
      const k=i*(rows+1)+j;
      if(i&&j)indices.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
const { ivory, lavender, grape, yellow, berry } = townSettings.palette;
const metal=new T.MeshStandardMaterial({color:0xebb05e,metalness:.74,roughness:.275,envMapIntensity:1.25});
const oldGold=metal.clone();oldGold.color.set(0x9d5720);
const pearl=new T.MeshStandardMaterial({color:0xffebcf,metalness:.22,roughness:.29});
const spot=new T.MeshBasicMaterial({color:0xfff1bb,toneMapped:false});
const cavity=new T.MeshStandardMaterial({color:0x27182e,roughness:1,side:T.DoubleSide});
const sphereGeometry=new T.SphereGeometry(1,32,22);
const tinySphere=new T.SphereGeometry(1,16,12);
function mesh(parent,geo,mat,x=0,y=0,z=0){
  const item=add(parent,new T.Mesh(geo,mat),x,y,z);
  item.castShadow=item.receiveShadow=!mat.transparent;
  return item;
}
function oval(parent,mat,x,y,z,a,b=a,c=a){
  const item=mesh(parent,a<.07?tinySphere:sphereGeometry,mat,x,y,z);
  item.scale.set(a,b,c);
  return item;
}
function lathe(parent,mat,profile,y=0){
  const shape=new T.LatheGeometry(profile.map(([x,h])=>new T.Vector2(x,h)),128);
  return mesh(parent,shape,mat,0,y,0);
}
function ring(parent,mat,radius,width,y,flat=true){
  const obj=mesh(parent,new T.TorusGeometry(radius,width,14,Math.max(40,Math.ceil(radius*146))),mat,0,y,0);
  if(flat)obj.rotation.x=-Math.PI/2;
  return obj;
}
function thread(parent,mat,points,radius,segments=48){
  const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
  return mesh(parent,new T.TubeGeometry(curve,segments,radius,8),mat);
}
function halo(parent,x,y,z,diameter=.28,power=.66){
  const sprite=new T.Sprite(new T.SpriteMaterial({color:0xffac42,map:glowMap,blending:T.AdditiveBlending,
    depthWrite:false,opacity:power,toneMapped:false}));
  sprite.scale.setScalar(diameter);sprite.renderOrder=10;
  return add(parent,sprite,x,y,z);
}
function light(parent,x,y,z,r=.012){
  oval(parent,spot,x,y,z,r).castShadow=false;
  halo(parent,x,y,z,r*25,.93);
}
function shadow(parent,x,y,z,sx,sz,opacity=.84){
  const obj=mesh(parent,new T.PlaneGeometry(sx,sz),new T.MeshBasicMaterial({
    map:shadowMap,color:0x170a1d,transparent:true,opacity,depthWrite:false,side:T.DoubleSide
  }),x,y,z);
  obj.rotation.x=-Math.PI/2;
  return obj;
}
// Sample the actual surfaces, bending a short strand from each root.
const strandMats=new Map();
function fleece(item,count,length=.016){
  const geo=item.geometry, pos=geo.attributes.position, n=geo.attributes.normal, idx=geo.index;
  const coords=new Float32Array(count*12), tints=new Float32Array(count*12);
  const faces=[], a=vec(),b=vec(),c=vec(),p=vec(),dir=vec(),side=vec(),tip=vec();
  let area=0;
  const pick=k=>idx?idx.getX(k):k;
  for(let k=0;k<(idx?idx.count:pos.count);k+=3){
    a.fromBufferAttribute(pos,pick(k));b.fromBufferAttribute(pos,pick(k+1));c.fromBufferAttribute(pos,pick(k+2));
    area+=b.sub(a).multiply(item.scale).cross(c.sub(a).multiply(item.scale)).length();
    faces.push(area);
  }
  const tint=item.material.color.clone();
  const inverse=vec(1,1,1).divide(item.scale);
  for(let i=0;i<count;i++){
    const value=random()*area;
    let lo=0,hi=faces.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(faces[mid]<value)lo=mid+1;else hi=mid;}
    const j=lo*3, u=Math.sqrt(random()),v=random();
    p.set(0,0,0);dir.set(0,0,0);
    for(let k=0;k<3;k++){
      const f=k===0?1-u:k===1?u*(1-v):u*v;
      p.addScaledVector(a.fromBufferAttribute(pos,pick(j+k)),f);
      dir.addScaledVector(b.fromBufferAttribute(n,pick(j+k)),f);
    }
    dir.multiply(inverse).normalize();
    side.set(rand(-1,1),rand(-1,1),rand(-1,1)).cross(dir).normalize();
    const longFiber=random()<.058;
    const len=length*(longFiber?rand(1.65,2.95):rand(.45,1.72));
    const h=len*rand(.19,.76);
    p.toArray(coords,i*12);
    tip.copy(dir).multiplyScalar(h*1.28).addScaledVector(side,len*.54).multiply(inverse).add(p);
    tip.toArray(coords,i*12+3);tip.toArray(coords,i*12+6);
    tip.copy(dir).multiplyScalar(h*rand(.08,1.12)).addScaledVector(side,len).multiply(inverse).add(p);
    tip.toArray(coords,i*12+9);
    const shade=rand(.25,1.53);
    for(let j=0;j<4;j++){
      const offset=i*12+j*3;
      tints[offset]=(tint.r+.11)*shade;tints[offset+1]=(tint.g+.077)*shade;tints[offset+2]=(tint.b+.051)*shade;
    }
  }
  const threads=new T.BufferGeometry();
  threads.setAttribute('position',new T.BufferAttribute(coords,3));
  threads.setAttribute('color',new T.BufferAttribute(tints,3));
  if(!strandMats.has('wool'))strandMats.set('wool',new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.204,depthWrite:false}));
  const hair=new T.LineSegments(threads,strandMats.get('wool'));
  hair.renderOrder=1;item.add(hair);
  return item;
}
function charmGeometry(type){
  const shape=new T.Shape();
  if(type==='moon'){
    shape.moveTo(.42,.9);
    shape.bezierCurveTo(-.41,1.04,-.97,.43,-.93,-.14);
    shape.bezierCurveTo(-.88,-1.02,.26,-1.31,.86,-.43);
    shape.bezierCurveTo(-.08,-.81,-.47,.52,.42,.9);
  }else if(type==='heart'){
    shape.moveTo(0,-.85);
    shape.bezierCurveTo(-2,.36,-.6,1.35,0,.53);
    shape.bezierCurveTo(.6,1.35,2,.36,0,-.85);
  }else{
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,r=i%2?.47:.92;
      shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
    }
  }
  shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:.13,bevelThickness:.145,bevelSize:.108,bevelSegments:5,curveSegments:22});
  geo.center();
  // Soften the silhouette where the two padded faces meet their seam.
  const normals=geo.attributes.normal;
  const positions=geo.attributes.position;
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    const normal=vec().fromBufferAttribute(normals,i);
    const factor=.43*Math.min(1,Math.abs(z)*5);
    normal.x+=factor*x;normal.y+=factor*y;
    normal.normalize();
    normals.setXYZ(i,normal.x,normal.y,normal.z);
  }
  return geo;
}
const smallStar=charmGeometry('star');
const outlines={star:padded('star'),moon:padded('moon'),heart:charmGeometry('heart')};
function jewel(parent,type,mat,x,y,z,size,angle=0){
  const geometry=size<.095&&type==='star'?smallStar:outlines[type];
  const j=mesh(parent,geometry,mat,x,y,z);
  j.rotation.z=angle;j.scale.setScalar(size);
  if(size>.10&&!mat.metalness)fleece(j,Math.ceil(6400*size),.015);
  return j;
}
function mount(parent,angle,height,r){
  const holder=group(parent,Math.sin(angle)*r,height,Math.cos(angle)*r);
  holder.rotation.y=angle;
  return holder;
}
function key(parent,x,y,z,k,angle){
  const handle=group(parent,x,y,z);
  handle.scale.setScalar(k);handle.rotation.z=angle;
  for(const [xx,yy] of [[-.034,.072],[.034,.072],[0,.114]]){
    const hoop=ring(handle,metal,.037,.008,yy,false);
    hoop.position.x=xx;
  }
  mesh(handle,new T.CylinderGeometry(.014,.014,.16,12),metal,0,-.045,0);
  for(const yy of [.023,-.066,-.122])oval(handle,metal,0,yy,0,.024,.01,.024);
  for(const yy of [-.084,-.117])mesh(handle,new T.BoxGeometry(.044,.018,.023),metal,.022,yy,0);
  return handle;
}
const goldFelt=felt(yellow), cloud=felt(ivory), violet=felt(lavender), darkFelt=felt(grape);
const quarter=TAU/4;
