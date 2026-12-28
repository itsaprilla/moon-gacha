'use strict';
// 存档、奖品构建、地块和抽取规则
const names=['rabbit','bear','cocoa','balloon','tree','swan','wand','mushroom','heart','bakery','post','tower'];
const storageKey=townSettings.saveKey;
function readTown(){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey)||'[]');
    if(Array.isArray(data))return [...new Set(data.filter(n=>names.includes(n)))];
  }catch{}
  return [];
}
const saved=readTown();
const residents=new Map();
const amber=new T.MeshBasicMaterial({color:0xffda86});
const furniture=felt(0xb57655);
function tree(parent,x,z,k){
  const item=group(parent,x,0,z);
  item.scale.setScalar(k);
  mesh(item,new T.CylinderGeometry(.069,.094,.37,12),furniture,0,.187,0);
  for(let j=0;j<3;j++){
    const r=.39-j*.067;
    fleece(mesh(item,new T.ConeGeometry(r,.61,24),j===1?pine:moss,0,.49+.187*j,0),380);
    oval(item,cloud,0,.311+j*.187,0,r*.82,.038,r*.82);
  }
  jewel(item,'star',goldFelt,0,1.18,0,.11);
  return item;
}
function mushroom(parent,x,z,k){
  const item=group(parent,x,0,z);
  item.scale.setScalar(k);
  oval(item,cloud,0,.334,0,.205,.338,.187);
  fleece(oval(item,jam,0,.65,0,.443,.24,.443),1250);
  for(let j=0;j<7;j++){
    const a=j*2.4,r=j%2?.23:.36;
    oval(item,cloud,r*Math.sin(a),j%2?.84:.775,r*Math.cos(a),.056);
  }
  for(const side of [-1,1])oval(item,cavity,.077*side,.315,.174,.022,.029,.018);
  return item;
}
function lampPost(parent,x,z,k){
  const item=group(parent,x,0,z);
  item.scale.setScalar(k);
  mesh(item,new T.CylinderGeometry(.034,.048,.88,10),metal,0,.44,0);
  oval(item,metal,0,.07,0,.145,.072,.145);
  oval(item,amber,0,.925,0,.118,.16,.118);
  mesh(item,new T.ConeGeometry(.183,.166,8),oldGold,0,1.133,0);
  halo(item,0,.91,.10,.95,.77);
  return item;
}
function cottage(parent,id,d){
  const bakery=id==='bakery',clock=id==='tower';
  const h=clock?1.26:.78;
  const wall=bakery?pink:clock?mist:cloud;
  const roof=bakery?jam:clock?pine:violet;
  const block=group(parent,0,.05,-.05);
  cushion(block,wall,0,h/2,0,.99,h,.83,.064,1900);
  const tiles=mesh(block,new T.ConeGeometry(.92,.596,4),roof,0,h+.29,0);
  tiles.rotation.y=quarter*.5;
  fleece(tiles,2100,.021);
  for(const side of [-1,1]){
    const wall=mount(block,quarter*side,h*.54,.49);
    for(const x of [-.174,.174]){
      cushion(wall,oldGold,x,0,0,.24,.32,.062,.026);
      cushion(wall,amber,x,0,.033,.19,.27,.028,.012);
      mesh(wall,new T.BoxGeometry(.022,.28,.025),furniture,x,0,.052);
    }
  }
  cushion(block,furniture,0,.235,.431,.299,.48,.08,.035);
  jewel(block,'heart',pink,0,.338,.489,.069);
  oval(block,metal,.087,.178,.491,.03);
  for(const side of [-1,1]){
    const x=side*.319;
    oval(block,oldGold,x,.397,.426,.119,.16,.052);
    oval(block,amber,x,.397,.451,.097,.136,.041);
    halo(block,x,.397,.499,.51,.6);
  }
  if(clock){
    oval(block,cloud,0,.91,.425,.24,.24,.041);
    ring(block,metal,.228,.022,.908,false).position.z=.469;
    d.hand=group(block,0,.91,.481);
    thread(d.hand,cavity,[[0,0,0],[-.048,.052,0],[-.097,.114,0]],.014,9);
    thread(block,cavity,[[0,.91,.481],[.061,.93,.481],[.109,.961,.477]],.014,9);
    jewel(block,'star',goldFelt,0,h+.647,0,.15);
    for(let i=0;i<12;i++){
      const a=TAU*i/12;
      oval(block,oldGold,.186*Math.sin(a),.909+.186*Math.cos(a),.463,.011,.017,.011).rotation.z=-a;
    }
    for(const s of [-1,1])jewel(block,'star',goldFelt,s*.358,.992,.439,.067);
  }else{
    for(let i=0;i<9;i++)oval(block,i%2?cloud:roof,(i-4)*.126,.689,.526,.072,.078,.149);
    cushion(block,furniture,.322,h+.239,-.2,.16,.41,.17,.031);
    for(let j=0;j<3;j++)oval(block,cloud,.322+.052*j,h+.51+.12*j,-.2,.065+j*.022);
    const badge=group(block,0,1.002,.475);
    badge.rotation.x=-.46;
    if(bakery){
      const loaf=oval(badge,bread,0,0,0,.208,.095,.061);
      loaf.rotation.z=.12;
      for(let i=-1;i<=1;i++)oval(badge,cloud,i*.083,.013,.053,.012,.052,.012).rotation.z=-.35;
      const basket=group(parent,.532,.085,.554);
      cushion(basket,honey,0,.064,0,.35,.122,.209,.034);
      for(let j=-1;j<=1;j++){
        const bun=oval(basket,bread,j*.10,.193,0,.059,.146,.071);
        bun.rotation.z=-j*.24;
      }
      const fruit=strawberry.clone();
      block.add(fruit);fruit.position.set(0,h+.544,0);
    }else{
      jewel(block,'moon',goldFelt,0,h+.617,0,.212,.17);
      cushion(badge,cloud,0,0,0,.331,.206,.042,.02);
      for(const side of [-1,1])thread(badge,rose,[[side*.15,.082,.025],[side*.077,.02,.025],[0,-.022,.025]],.009,13);
      jewel(badge,'heart',jam,0,-.026,.032,.039);
      const mailbox=group(parent,.46,.057,.618);
      mesh(mailbox,new T.CylinderGeometry(.024,.024,.325,10),furniture,0,.151,0);
      cushion(mailbox,jam,0,.353,0,.222,.209,.164,.044);
      cushion(mailbox,cavity,0,.38,.084,.146,.026,.019,.009);
      oval(mailbox,metal,0,.31,.086,.018);
    }
  }
  tree(parent,-.697,-.258,.773);
  lampPost(parent,.702,.261,.705);
  mushroom(parent,-.641,.306,.38);
  for(let i=0;i<4;i++)oval(parent,cloud,.062*Math.sin(i*2),.041,.511+i*.125,.132,.027,.052);
  for(let j=0;j<7;j++)light(parent,rand(-.81,.81),rand(.44,1.55),rand(-.294,.496),.011);
}
function createReward(id){
  const model=new T.Group(),d=model.userData;
  const pad=oval(model,id==='post'?mist:moss,0,0,0,1,.085,.92);
  shadow(model,0,.083,0,1.56,1.28,.37);
  const platform=group(model,0,.058,0);
  ring(model,metal,.933,.015,.036).scale.y=.92;
  if(id==='rabbit'||id==='bear'){
    const toy=roll.clone();
    toy.position.y=.389;
    if(id==='bear'){
      toy.children[3].visible=false;
      toy.children[2].material=goldFelt;
      for(let j=-1;j<=1;j++){
        const mark=oval(toy,cloud,j*.271,.182,.815-.041*Math.abs(j),.038,.171,.036);
        mark.rotation.z=-.481;
      }
    }
    toy.scale.setScalar(.555);
    const head=toy.children[0];
    head.position.set(0,1,.15);
    if(id==='bear'){
      head.children[0].scale.y=.48;head.children[0].position.y=.173;
      for(const ear of head.children[0].children)ear.children[0].material=bread;
      head.children[1].material=bread;
    }
    model.userData.guest=head;
    platform.add(toy);
    pad.material=mist;
  }else if(id==='cocoa'){
    fleece(lathe(platform,pink,[[.001,0],[.314,.03],[.422,.225],[.446,.70],[.434,.74],[.367,.74],[.356,.62],[.001,.615]]),1650);
    ring(platform,cloud,.437,.044,.74);
    oval(platform,furniture,0,.729,0,.414,.032,.414);
    ring(platform,pink,.208,.067,.434,false).position.x=.506;
    jewel(platform,'heart',jam,0,.48,.451,.152);
    for(let i=0;i<4;i++)oval(platform,cloud,.18*Math.cos(i*quarter),.78,.18*Math.sin(i*quarter),.073);
    thread(platform,furniture,[[-.18,.718,0],[-.235,.902,0],[-.37,1.165,0]],.045,8);
  }else if(id==='balloon'){
    const body=d.flying=group(platform);
    cushion(body,honey,0,.227,0,.436,.35,.429,.056,830);
    oval(body,rose,0,1.16,0,.399,.492,.399);
    for(let i=0;i<8;i++){
      const strip=mount(body,i*TAU/8,1.15,.207);
      oval(strip,i%2?pink:cloud,0,0,0,.222,.547,.283);
      if(i%2)thread(strip,metal,[[0,-.81,.02],[0,-.46,.165],[0,-.203,.229]],.013,13);
    }
    jewel(body,'star',goldFelt,0,.232,.232,.117);
  }else if(id==='swan'){
    const body=d.bird=group(platform);
    d.feathers=[];
    oval(body,cloud,0,.337,0,.641,.334,.38);
    thread(body,cloud,[[.321,.334,0],[.548,.617,0],[.446,.974,0],[.29,1.03,0]],.126);
    oval(body,cloud,.292,1.034,0,.218,.165,.161);
    oval(body,honey,.103,1.01,0,.142,.049,.092);
    for(const side of [-1,1]){
      oval(body,cavity,.234,1.07,side*.142,.023);
      const wing=oval(body,mist,-.15,.415,.294*side,.377,.163,.128);
      wing.rotation.z=-.32;d.feathers.push(wing);
    }
    jewel(body,'star',goldFelt,.315,1.239,0,.096);
  }else if(id==='tree'){
    d.fir=tree(platform,0,0,1.34);
    for(let j=0;j<9;j++)light(platform,.36*Math.sin(j*2.4),.54+.087*j,.36*Math.cos(j*2.4),.035);
  }else if(id==='mushroom'){
    d.caps=[mushroom(platform,-.156,0,1.36),mushroom(platform,.46,.22,.688)];
  }else if(id==='wand'||id==='heart'){
    const wand=d.wand=group(platform,0,.65,0);
    wand.rotation.z=id==='wand'?-.26:.18;
    mesh(wand,new T.CylinderGeometry(.038,.038,1.14,12),metal,0,-.08,0);
    jewel(wand,id==='wand'?'star':'heart',id==='wand'?goldFelt:jam,0,.51,0,.41,.134);
    ring(wand,metal,.495,.015,.51,false);
    for(let i=0;i<9;i++)light(wand,.49*Math.cos(i*.698),.51+.49*Math.sin(i*.698),.023,.015);
  }else cottage(platform,id,d);
  sceneDetails(model,id,platform);
  dressStage(id,model,pad);
  return model;
}
const plots=[
  [0,-1.02,.18,.53],[0,1.02,.18,.53],
  [1,-.71,-.12,.612],[1,.72,-.15,.558],
  [3,.717,-.151,.56],[3,-.731,-.106,.58],
  [2,-.62,-.46,.433],[2,.60,-.46,.433],
  [2,-.691,.492,.427],[2,.682,.488,.427],
  [1,0,.60,.365],[3,0,.60,.365]
];
function lot(index){
  const [zone,x,z,k]=plots[index];
  return {zone,x,z,k};
}
function place(id,index,model){
  const {zone,x,z,k}=lot(index);
  model.name=id;
  model.position.set(x,.024+k*.074,z);
  model.rotation.set(0,0,0);
  model.scale.setScalar(k);
  hamlets[zone].add(model);
  residents.set(id,model);
}
saved.forEach((id,index)=>place(id,index,createReward(id)));
function nextReward(){
  if(!saved.length)return names.includes(townSettings.firstGift) ? townSettings.firstGift : 'rabbit';
  const remaining=names.filter(id=>!residents.has(id));
  const houses=remaining.filter(id=>names.indexOf(id)>=9);
  const objects=remaining.filter(id=>names.indexOf(id)<9);
  if(!remaining.length){
    const choices=names.filter(id=>id!==currentId);
    return choices[Math.floor(Math.random()*choices.length)];
  }
  const special=houses.length&&(!objects.length||saved.length===2||(saved.length>2&&Math.random()<townSettings.houseChance));
  const list=special?houses:objects;
  return list[Math.floor(Math.random()*list.length)];
}
for(let i=0;i<4;i++){
  const district=hamlets[i];
  for(let j=0;j<9;j++){
    const z=j*.173-.835;
    const x=.09*Math.sin(5*z+i);
    const path=oval(district,j%2?mist:cloud,x,.02,z,.094,.016,.057);
    path.rotation.y=Math.sin(z*4)*.27;
  }
  tree(district,-1.38,-.67,.49);
  lampPost(district,1.399,-.675,.598);
  mushroom(district,-1.259,-.396,.225);
  const fence=group(district,0,.015,.799);
  for(let n=0;n<6;n++){
    const x=.703+n*.153;
    oval(fence,cloud,x,.107,0,.038,.144,.038);
  }
  mesh(fence,new T.BoxGeometry(.851,.052,.052),cloud,1.089,.118,-.023);
  for(let j=0;j<6;j++){
    const a=TAU*j/6;
    oval(district,rose,-1.365+.088*Math.sin(a),.098,.696+.088*Math.cos(a),.065);
  }
  oval(district,goldFelt,-1.365,.107,.696,.079);
}
