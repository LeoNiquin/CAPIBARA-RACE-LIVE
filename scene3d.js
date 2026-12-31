import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function createRaceScene(host) {
  const mobileMode = !!host.closest('body.mobile-test');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(mobileMode ? 0x183b27 : 0x10271b);
  scene.fog = new THREE.Fog(0x10271b, 24, 58);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, mobileMode ? 11.5 : 13, mobileMode ? 20 : 22);
  camera.lookAt(0, mobileMode ? 0.25 : 0, -1);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileMode ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.replaceChildren(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';

  scene.add(new THREE.HemisphereLight(0xd8f4d2, 0x263b29, 2.0));
  const sun = new THREE.DirectionalLight(0xffe2b6, 3.0);
  sun.position.set(-7, 15, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(mobileMode ? 1024 : 2048, mobileMode ? 1024 : 2048);
  sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  scene.add(sun);

  const mat = (color, roughness=0.82) => new THREE.MeshStandardMaterial({ color, roughness });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), mat(0x183b25));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.22; ground.receiveShadow = true; scene.add(ground);

  const track = new THREE.Group(); scene.add(track);
  const laneMaterials = [mat(0x294b32), mat(0x223f2c)];
  const laneMeshes = [];
  const startX = -9.2, finishX = 9.2;
  const lineMat = mat(0xb7c8a6);
  const startLine = new THREE.Mesh(new THREE.BoxGeometry(.12,.035,12), lineMat);
  startLine.position.set(startX, -.02, -1); track.add(startLine);
  const finishLine = new THREE.Group(); finishLine.position.set(finishX, .02, -1); track.add(finishLine);
  for(let z=-6;z<5.9;z+=.65) for(let x=0;x<2;x++){
    const tile = new THREE.Mesh(new THREE.BoxGeometry(.34,.05,.34), mat((Math.round(z/.65)+x)%2?0xf2f0df:0x25352a));
    tile.position.set((x-.5)*.35,0,z); finishLine.add(tile);
  }
  const trees = new THREE.Group(); scene.add(trees);
  for(let i=0;i<34;i++){
    const side = i%2 ? 1 : -1, z = -17 + (i*1.13)%32, x = side*(11.5+(i%4)*1.1);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.13,.22,1.5,7),mat(0x65462d));
    trunk.position.set(x,.55,z); trunk.castShadow=true; trees.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(.8+(i%3)*.18,10,8),mat(i%2?0x397044:0x285b37));
    crown.position.set(x,1.65,z); crown.scale.set(1,1.15,1); crown.castShadow=true; trees.add(crown);
  }
  if(mobileMode){
    // Detalle extra exclusivo de la edición móvil: carriles, bordes y portal de meta.
    const edgeMat=mat(0x9cbd76), laneMat=mat(0x8db36a), stoneMat=mat(0x53694a);
    for(let z=-6;z<=4.8;z+=2.4){
      const stripe=new THREE.Mesh(new THREE.BoxGeometry(18.3,.035,.055),laneMat);
      stripe.position.set(0,-.015,z);track.add(stripe);
    }
    for(const x of [startX,finishX]){
      const edge=new THREE.Mesh(new THREE.BoxGeometry(.16,.12,12.4),edgeMat);
      edge.position.set(x,.02,-1);track.add(edge);
    }
    const gate=new THREE.Group();gate.position.set(finishX,0,-1);scene.add(gate);
    const postMat=mat(0x76502e), bannerMat=mat(0xc7f36b);
    for(const z of [-6.3,4.3]){
      const post=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,3.4,10),postMat);
      post.position.set(0,1.7,z);post.castShadow=true;gate.add(post);
      const cap=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),bannerMat);
      cap.position.set(0,3.45,z);gate.add(cap);
    }
    const beam=new THREE.Mesh(new THREE.BoxGeometry(.28,.3,10.9),bannerMat);
    beam.position.set(0,3.25,-1);beam.castShadow=true;gate.add(beam);
    const rocks=new THREE.Group();scene.add(rocks);
    for(let i=0;i<24;i++){
      const side=i%2?1:-1,z=-15+(i*1.37)%29,x=side*(9.8+(i%3)*.55);
      const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.22+(i%3)*.08,0),stoneMat);
      rock.position.set(x,.02,z);rock.scale.set(1,.55,1.3);rock.rotation.y=i*.7;rock.castShadow=true;rocks.add(rock);
      const tuft=new THREE.Mesh(new THREE.ConeGeometry(.16,.55,5),mat(i%2?0x4c914d:0x6ca75a));
      tuft.position.set(x+side*.25,.22,z+.25);tuft.rotation.z=side*-.25;rocks.add(tuft);
    }
  }

  const racers = new Map();
  const sphere = (parent, name, color, pos, scale, material=null) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1,20,14), material || mat(color));
    mesh.name=name; mesh.position.set(...pos); mesh.scale.set(...scale); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
  };
  function makeNameTag(name) {
    const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=128;
    const c=canvas.getContext('2d');
    c.fillStyle='rgba(8,24,15,.94)'; c.beginPath(); c.roundRect(12,12,488,104,28); c.fill();
    c.strokeStyle='#c7f36b'; c.lineWidth=6; c.stroke();
    c.font='bold 54px Arial'; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#f5ffe9';
    c.fillText(name.length>22?name.slice(0,21)+'…':name,256,65,450);
    const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace;
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
    sprite.scale.set(2.65,.66,1); sprite.position.set(.05,2.35,0); sprite.renderOrder=10;
    sprite.userData.label=name; return sprite;
  }
  function makeCapy(r) {
    const root = new THREE.Group(); scene.add(root);
    const fur = mat(r.color), dark = mat(0x68462e), inner = mat(0xd59a70), black = mat(0x17130f,.4);
    const body = sphere(root,'body',r.color,[0,.72,0],[.86,.62,.48],fur);
    sphere(root,'head',r.color,[.68,.91,-.01],[.48,.48,.43],fur);
    sphere(root,'snout',0xd6a477,[1.02,.72,-.02],[.32,.23,.3],mat(0xd6a477));
    sphere(root,'nose',0x24180f,[1.27,.83,-.02],[.11,.08,.12],black);
    sphere(root,'eye',0x17130f,[.87,1.08,-.36],[.065,.075,.045],black);
    if(mobileMode){sphere(root,'eye-glint',0xffffff,[.89,1.11,-.397],[.018,.02,.012],mat(0xffffff,.18));sphere(root,'cheek',0xb87950,[.91,.78,-.34],[.13,.09,.055],mat(0xb87950));}
    for(const side of [-1,1]){
      sphere(root,'ear',0x68462e,[.48,1.32,side*.27],[.16,.18,.13],dark);
      sphere(root,'ear-inner',0xd59a70,[.5,1.34,side*.365],[.08,.09,.035],inner);
    }
    if(r.gender==='female'){
      const petalMat=mat(0xff79b8,.58),centerMat=mat(0xffd65c,.5);
      const flower=new THREE.Group(); flower.position.set(.43,1.48,-.08); root.add(flower);
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const petal=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),petalMat);petal.position.set(Math.cos(a)*.105,Math.sin(a)*.105,0);petal.scale.set(1,.82,.48);flower.add(petal);}
      const center=new THREE.Mesh(new THREE.SphereGeometry(.075,12,10),centerMat);center.position.z=.035;flower.add(center);
    }
    const legs=[];
    for(const x of [-.53,.48]) for(const z of [-.29,.29]){
      const leg=new THREE.Group(); leg.position.set(x,.48,z); root.add(leg);
      const limb=new THREE.Mesh(new THREE.CylinderGeometry(.105,.12,.46,10),dark);
      limb.position.y=-.18; limb.castShadow=true; leg.add(limb); legs.push(leg);
    }
    const nameTag=makeNameTag(r.name); root.add(nameTag);
    const shadow=new THREE.Mesh(new THREE.CircleGeometry(.85,24),new THREE.MeshBasicMaterial({color:0x061009,transparent:true,opacity:.32}));
    shadow.rotation.x=-Math.PI/2; shadow.position.y=-.16; root.add(shadow);
    return {root,body,legs,nameTag,phase:r.phase||0,boostGlow:new THREE.PointLight(0xcaff68,0,4)};
  }
  function sync(list, selectedId) {
    const alive=new Set(list.map(r=>r.id));
    for(const [id,obj] of racers) if(!alive.has(id)){scene.remove(obj.root);racers.delete(id);}
    for(const r of list){
      let obj=racers.get(r.id); if(!obj){obj=makeCapy(r);racers.set(r.id,obj);obj.root.position.y=0;}
      if(obj.nameTag.userData.label!==r.name){
        obj.root.remove(obj.nameTag); obj.nameTag.material.map.dispose(); obj.nameTag.material.dispose();
        obj.nameTag=makeNameTag(r.name); obj.root.add(obj.nameTag);
      }
      const laneGap= Math.max(.105, Math.min(1.9, 11.5/Math.max(3,list.length)));
      const z=(list.indexOf(r)-(list.length-1)/2)*laneGap-1;
      const x=startX+(finishX-startX)*r.progress/100;
      obj.root.position.set(x,0,z); obj.root.rotation.y=0;
      obj.root.scale.setScalar(list.length>40?.18:list.length>20?.25:list.length>10?.42:list.length>6?.65:.9);
      obj.boostGlow.position.set(-.2,1.6,0); obj.root.add(obj.boostGlow);
      obj.boostGlow.intensity=r.boost>0?2.5:0;
      obj.root.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive){m.material.emissive.setHex(r.id===selectedId?0x10200a:0x000000);}});
    }
  }
  function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  const clock = new THREE.Clock();
  function render(){const t=clock.getElapsedTime();for(const [id,obj] of racers){obj.body.position.y=.72+Math.sin(t*9+obj.phase)*.035;obj.body.rotation.z=Math.sin(t*4+obj.phase)*.025;obj.legs.forEach((leg,i)=>{leg.rotation.z=Math.sin(t*13+obj.phase+(i%2)*Math.PI)*.48;});}renderer.render(scene,camera);}
  return { sync, render, dispose(){observer.disconnect();renderer.dispose();host.replaceChildren();} };
}
