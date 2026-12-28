'use strict';
// 兔子、礼盒、街区与远景
// Miniature rewards use the same felt, light rig and orbit as the machine.
const roll=group(prize,0,1.32,0), guest=group(roll), earPair=group(guest);
const bread=felt(0xe9a96a,2,1), jam=felt(berry);
fleece(oval(roll,bread,0,-.075,0,1.15,.62,.85),7100);
fleece(oval(roll,cloud,0,.16,0,1.04,.52,.83),4800);
const swirl=[];
for(let i=0;i<116;i++){
  const a=i*.114,r=.037+i*.004;
  const x=r*Math.cos(a), y=r*.76*Math.sin(a);
  swirl.push([x,y+.166,Math.max(.83*Math.sqrt(1-(x/1.04)**2-(y/.52)**2),.85*Math.sqrt(1-(x/1.15)**2-((y+.241)/.62)**2))+.014]);
}
thread(roll,jam,swirl,.034,125);

fleece(oval(guest,felt(0xffeed9),0,0,0,.532,.466,.441),5100,.023);
for(const side of [-1,1]){
  const ear=group(earPair,.247*side,.52,0);
  ear.rotation.z=-side*.24;
  fleece(oval(ear,cloud,0,0,0,.152,.385,.14),1600,.017);
  oval(ear,felt(0xf5a4a1),0,.042,.095,.087,.267,.051);
  oval(guest,cavity,side*.186,.017,.414,.033,.043,.024);
  oval(guest,pearl,side*.186-.009,.032,.434,.008);
  oval(guest,felt(0xf0a29f),side*.285,-.076,.361,.072,.044,.026).rotation.y=.46*side;
  fleece(oval(guest,cloud,.238*side,-.351,.391,.113,.122,.131),670);
}
oval(guest,felt(0x924f52),0,-.052,.443,.037,.024,.021);
for(const side of [-1,1])thread(guest,cavity,[[0,-.068,.445],[side*.032,-.10,.435],[side*.067,-.075,.439]],.006,9);
const strawberry=group(guest,0,-.322,.508);
strawberry.name='strawberry';
fleece(oval(strawberry,jam,0,0,0,.142,.164,.122),800);
for(let j=-1;j<=1;j++)oval(strawberry,felt(0x66874b),j*.059,.145,.023,.032,.085,.043).rotation.z=-j*.94;
for(let i=0;i<8;i++)oval(strawberry,cloud,(i%3-1)*.065,Math.floor(i/3)*.076-.072,.112,.008,.013,.008);
const dish=group(prize,0,.56,0);
oval(dish,violet,0,0,0,1.36,.117,1.12);
ring(dish,metal,1.31,.033,.032).scale.y=.82;
shadow(dish,0,.118,0,2.68,2,.80);

// The four walls hinge down into separate districts around the machine.
const moss=felt(0x7b9d87),rose=felt(0xcc7889),pink=felt(0xfab9ac),plum=felt(0x654572,3,2);
const honey=felt(0xe9ac64),mist=felt(0xb9a5cf),pine=felt(0x4a736c);
const center=group(world),lid=group(world,0,2.25,0),bow=group(lid,0,.24,0);
const panels=[],hamlets=[];
let moonFace,emptyStar;
const frameWidth=3.44,wallHeight=2.23;
function cushion(parent,mat,x,y,z,width,height,depth,r,tufts=0){
  const geometry=new T.BoxGeometry(width,height,depth,10,10,10);
  const positions=geometry.attributes.position,normals=geometry.attributes.normal;
  const half=vec(width,height,depth).multiplyScalar(.5).addScalar(-r);
  const low=half.clone().negate(),q=vec(),inner=vec(),n=vec();
  for(let i=0;i<positions.count;i++){
    q.fromBufferAttribute(positions,i);
    inner.copy(q).clamp(low,half);
    n.subVectors(q,inner).normalize();
    q.copy(inner).addScaledVector(n,r);
    positions.setXYZ(i,q.x,q.y,q.z);normals.setXYZ(i,n.x,n.y,n.z);
  }
  const piece=mesh(parent,geometry,mat,x,y,z);
  if(tufts)fleece(piece,tufts,.019);
  return piece;
}
function border(parent,w,d,y,mat,size){
  const a=w/2,b=d/2,k=.084;
  const p=[[a,y,b-k],[a-k,y,b],[-a+k,y,b],[-a,y,b-k],[-a,y,-b+k],[-a+k,y,-b],[a-k,y,-b],[a,y,-b+k]];
  for(let i=6;i>=0;i-=2){
    const v=p[i+1],u=p[(i+2)%8];
    p.splice(i+2,0,[v[0]*.92+u[0]*.08,y,v[2]*.92+u[2]*.08],[u[0]*.92+v[0]*.08,y,u[2]*.92+v[2]*.08]);
  }
  const curve=new T.CatmullRomCurve3(p.map(t=>vec(...t)),true);
  return mesh(parent,new T.TubeGeometry(curve,144,size,7,true),mat);
}
cushion(center,plum,0,-.114,0,3.54,.205,3.54,.084,9500);
border(center,3.42,3.42,-.023,honey,.025);
cushion(center,violet,0,-.035,0,3.38,.068,3.38,.03);
ring(center,metal,1.22,.012,.008);
jewel(center,'moon',goldFelt,0,-.238,0,.62).rotation.x=quarter;
for(let i=0;i<4;i++){
  const hinge=mount(world,i*quarter,-.091,1.734);
  hinge.rotation.order="YXZ";
  panels.push(hinge);
  const tile=group(hinge,0,0,wallHeight/2);
  cushion(tile,plum,0,0,0,frameWidth,.18,wallHeight,.084,18500);
  const inner=group(tile,0,.099,0);
  hamlets.push(inner);
  cushion(inner,[violet,moss,rose,mist][i],0,-.016,0,3.31,.052,2.09,.022);
  border(inner,3.22,1.99,.012,cloud,.015);
  const face=group(tile,0,-.09,0);
  face.rotation.x=quarter;
  border(tile,3.28,2.06,-.087,honey,.016);
  for(let j=0;j<35;j++){
    const x=rand(-1.54,1.54),y=rand(-.96,.96);
    if(Math.abs(x)<.36||Math.hypot(x,y)<.79)continue;
    if(j%3)oval(face,pearl,x,y,.016,rand(.01,.027));
    else jewel(face,'star',j%2?cloud:goldFelt,x,y,.023,rand(.046,.104),rand(-.4,.4));
  }
  cushion(face,pink,0,0,.02,.387,2.206,.048,.019,1800);
  for(const sign of [-1,1]){
    thread(face,metal,[[sign*.16,-1.091,.047],[sign*.16,0,.048],[sign*.16,1.091,.047]],.009,8);
    for(let j=0;j<10;j++){
      oval(face,cloud,sign*1.567,j*.19-.86,.009,.009,.046,.009).rotation.z=.3;
    }
  }
  for(const [x,y,size] of [[-.94,.47,.145],[1.06,-.36,.13],[.8,.62,.088],[-.87,-.46,.083]]){
    jewel(face,'star',goldFelt,x,y,.038,size,.21*x);
  }
  fleece(oval(face,violet,0,-.018,.077,.624,.624,.095),3800,.014);
  ring(face,metal,.569,.02,-.018,false).position.z=.121;
  jewel(face,i%2?'star':'moon',goldFelt,0,-.018,.198,.421,.12);
  if(i===0){
    moonFace=face;emptyStar=jewel(face,'star',darkFelt,.179,.096,.179,.154,-.107);
  }else if(i===2)jewel(face,'star',cloud,.193,.127,.179,.122,-.2);
  for(let j=0;j<12;j++){
    const a=TAU*j/12;
    oval(face,pearl,.515*Math.sin(a),.515*Math.cos(a)-.018,.136,.016);
  }
  for(let j=0;j<13;j++){
    const side=j%2?1:-1;
    const obj=jewel(inner,'star',j%3?cloud:goldFelt,side*rand(.2,1.52),.024,rand(-.88,.88),rand(.033,.066));
    obj.rotation.x=-quarter;
  }
}
cushion(lid,felt(0x9b7cb0,3,3),0,0,0,3.85,.38,3.85,.12,48000);
border(lid,3.79,3.79,-.101,cloud,.034);
border(lid,3.69,3.69,.163,honey,.024);
for(let i=0;i<4;i++){
  const band=mount(lid,i*quarter,0,0);
  cushion(band,pink,0,.199,.936,.415,.05,1.922,.021,1600);
  cushion(band,pink,0,.022,1.921,.415,.353,.047,.02);
  for(const x of [-.177,.177]){
    thread(band,metal,[[x,.23,0],[x,.23,1.8],[x,.202,1.907],[x,.118,1.948],[x,-.138,1.948]],.01,39);
  }
  for(let j=0;j<9;j++){
    const pos=rand(.39,1.68);
    const star=jewel(band,'star',j%2?cloud:goldFelt,rand(.36,1.71),.20,pos,rand(.038,.10));
    star.rotation.x=-quarter;
  }
}
const velvet=felt(0xf2a5a3,2,1);
velvet.side=T.DoubleSide;
function ribbon(points,width,tail){
  const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
  const geom=new T.PlaneGeometry(1,1,10,72),positions=geom.attributes.position;
  const edges=[[],[]];
  for(let i=0;i<=72;i++){
    const t=i/72,mid=curve.getPoint(t),tangent=curve.getTangent(t);
    const lateral=tail?vec(tangent.z,0,-tangent.x).normalize():vec(0,Math.sin(t*TAU)*.27,1).normalize();
    const across=vec().crossVectors(tangent,lateral).normalize();
    for(let j=0;j<=10;j++){
      const u=(j-5)/5;
      const p=mid.clone().addScaledVector(lateral,u*width*(.72+.28*Math.sin(Math.PI*t)));
      p.addScaledVector(across,.042*(1-u*u)+.013*Math.cos(4*u));
      if(tail)p.addScaledVector(tangent,-.135*(1-Math.abs(u))*Math.pow(t,10));
      positions.setXYZ(i*11+j,p.x,p.y,p.z);
      if(j===1||j===9)edges[j===1?0:1].push(p.toArray());
    }
  }
  geom.computeVertexNormals();
  fleece(mesh(bow,geom,velvet),5200,.015);
  for(const edge of edges)thread(bow,honey,edge,.012,80);
}
for(const side of [-1,1]){
  ribbon([[0,.12,0],[side*.44,.456,0],[side*.92,.70,-.04],[side*1.14,.51,-.09],[side*1.04,.213,-.03],[side*.66,.113,.014],[0,.121,0]],.266,false);
  ribbon([[0,.13,.03],[side*.38,.102,.33],[side*.54,.074,.91],[side*1.06,.062,1.37]],.222,true);
}
fleece(oval(bow,pink,0,.255,.035,.279,.261,.319),4500,.013);
jewel(bow,'star',goldFelt,0,.275,.344,.149,-.06);
bow.rotation.y=-.21;
// Two wings fold out of the rear corners. All scenery is parented to the town.
const horizon=group(world);
const lilac=felt(0xb197c8), dusk=felt(0x725783), butter=felt(0xf2ba69);
const brassWire=new T.MeshStandardMaterial({color:0xba8055,metalness:.62,roughness:.47});
const wick=new T.MeshBasicMaterial({color:0xffeba3,toneMapped:false});
function lantern(parent,x,y,z,k){
  const lamp=group(parent,x,y,z);
  lamp.scale.setScalar(k);
  for(const h of [.06,.59]){
    mesh(lamp,new T.CylinderGeometry(.238,.256,.071,32),oldGold,0,h,0);
    ring(lamp,metal,.229,.021,h+.028);
  }
  mesh(lamp,new T.CylinderGeometry(.085,.261,.149,12),metal,0,.693,0);
  ring(lamp,metal,.079,.018,.856,false);
  oval(lamp,metal,0,.782,0,.065,.049,.065);
  for(let i=0;i<6;i++){
    const a=TAU*i/6;
    mesh(lamp,new T.CylinderGeometry(.016,.019,.535,8),metal,.21*Math.sin(a),.331,.21*Math.cos(a));
  }
  mesh(lamp,new T.CylinderGeometry(.199,.204,.49,32),bubble,0,.324,0).renderOrder=4;
  oval(lamp,wick,0,.302,0,.107,.187,.107);
  halo(lamp,0,.335,.074,1.62,1.21);
  halo(lamp,0,.315,.157,2.54,.62);
  halo(lamp,0,.337,-.074,1.41,.81);
}
function lavenderBush(parent,x,z,k){
  const tuft=group(parent,x,.05,z);
  tuft.scale.setScalar(k);
  for(let i=0;i<7;i++){
    const stalk=group(tuft,rand(-.096,.096),0,rand(-.09,.09));
    stalk.rotation.z=(i-3)*.154;
    stalk.rotation.x=rand(-.41,.33);
    const height=rand(.71,1.15);
    mesh(stalk,new T.CylinderGeometry(.008,.013,height,6),pine,0,height/2,0);
    for(let j=0;j<8;j++){
      const a=j*2.4;
      const bud=oval(stalk,[lilac,violet,rose,dusk][(i+j)%4],.037*Math.cos(a),height-j*.044,.037*Math.sin(a),.038,.064,.038);
      bud.rotation.z=-Math.cos(a)*.44;
    }
    for(const sign of [-1,1])oval(stalk,moss,sign*.054,.269,0,.037,.148,.027).rotation.z=-sign*.43;
  }
}
const facets=new T.MeshStandardMaterial({color:0xcda4e7,metalness:.34,roughness:.12,envMapIntensity:1.79,flatShading:true,transparent:true,opacity:.72});
function amethyst(parent,x,z,height){
  const base=group(parent,x,.062,z);
  base.rotation.z=rand(-.22,.22);
  mesh(base,new T.CylinderGeometry(.123,.132,height,6),facets,0,height/2,0);
  mesh(base,new T.ConeGeometry(.124,.193,6),facets,0,height+.096,0);
  for(let j=0;j<4;j++)light(base,rand(-.068,.068),rand(.04,height),rand(-.086,.086),.008);
}
for(const side of [-1,1]){
  const seat=group(horizon,side*2.47,-.016,-2.486);
  fleece(oval(seat,dusk,0,-.114,0,1.023,.212,1.019),3600,.025);
  ring(seat,metal,.983,.021,-.106);
  oval(seat,violet,0,-.044,0,.928,.148,.919);
  lavenderBush(seat,side*.50,-.25,1.247);
  lavenderBush(seat,-side*.399,-.461,.85);
  if(side<0)lantern(seat,-.087,.077,.124,1.32);
  else{
    const moon=jewel(seat,'moon',butter,.116,.759,-.006,.762,.16);
    moon.rotation.y=-.25;
    moon.scale.z=1.02;
    for(const sign of [-1,1]){
      const arc=[];
      for(let j=0;j<=10;j++){
        const u=j/10;
        arc.push([-.429+.175*u,.753-.044*Math.sin(Math.PI*u),sign*.259]);
      }
      thread(seat,darkFelt,arc,.011,16);
    }
    jewel(seat,'star',cloud,.253,.691,.177,.153,.28);
  }
  for(const [x,z,h] of [[-.55,.353,.53],[-.31,.63,.26],[.502,.429,.292]])amethyst(seat,x*side,z,h);
  for(let i=0;i<5;i++)oval(seat,i%2?lilac:rose,rand(-.54,.58),.108,rand(.44,.692),.073,.073,.072);
  const stem=group(seat,0,0,-.418);
  mesh(stem,new T.CylinderGeometry(.021,.047,3.68,16),brassWire,0,1.86,0);
  for(const y of [1.25,3.28,3.6,3.70])oval(stem,metal,0,y,0,.055);
  jewel(stem,'star',goldFelt,0,3.858,0,.151,side*.16);
}
const lineY=x=>3.69-.32*(1-(x/2.47)**2);
const wire=[],pendants=[];
for(let i=0;i<=32;i++){
  const x=4.94*(i/32-.5);
  wire.push([x,lineY(x),-2.904]);
}
thread(horizon,brassWire,wire,.009,64);
for(let i=-6;i<=6;i++){
  const x=i*.359,y=lineY(x),z=-2.904;
  if(i%2===0){
    const drop=i%4===0?.21:.306;
    const hinge=group(horizon,x,y,z);
    pendants.push({hinge,x});
    thread(hinge,metal,[[0,0,0],[0,-drop*.56,0],[0,-drop,0]],.006,6);
    const star=jewel(hinge,'star',butter,0,-drop,0,.113,.21);
    star.material=star.material.clone();
    star.material.emissive.set(0xffac41);star.material.emissiveIntensity=.55;
    halo(hinge,0,-drop,.044,.86,.82);
  }else light(horizon,x,y,z,.024);
}
// Tiny lanterns mark the far ends of the side streets.
for(const zone of [1,3])lantern(hamlets[zone],-1.32,.04,.12,.49);
