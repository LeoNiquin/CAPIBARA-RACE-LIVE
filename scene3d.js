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
    const fur = mat(r.color,.96), furLight=mat(0xc18b5e,.98), muzzleMat=mat(0xd6a477,.88);
    const earMat=mat(0x68462e,.9), innerEar=mat(0xb97859,.92), black=mat(0x17100c,.28);
    const cream=mat(0xf0d7a2,.72), pawMat=mat(0x493326,.95);
    // Cuerpo bajo, ancho y alargado: silueta característica del capibara.
    const body=sphere(root,'body',r.color,[-.02,.72,0],[.98,.61,.53],fur);
    sphere(root,'rump',r.color,[-.48,.72,0],[.53,.57,.52],fur);
    sphere(root,'shoulder',r.color,[.42,.78,0],[.48,.57,.49],fur);
    sphere(root,'belly',0x9a6846,[.03,.39,0],[.68,.22,.39],mat(0x9a6846,.98));
    // Cabeza ancha, hocico cuadrado y nariz oscura.
    sphere(root,'head',r.color,[.69,1.02,0],[.48,.53,.43],fur);
    sphere(root,'cheek-left',0xb77e53,[.84,.79,-.29],[.28,.24,.16],furLight);
    sphere(root,'cheek-right',0xb77e53,[.84,.79,.29],[.28,.24,.16],furLight);
    sphere(root,'snout',0xd6a477,[1.04,.76,0],[.38,.27,.34],muzzleMat);
    sphere(root,'nose-bridge',r.color,[1.03,.96,0],[.27,.25,.26],fur);
    sphere(root,'nose',0x24180f,[1.365,.84,0],[.105,.105,.18],black);
    // Fosas nasales y brillo húmedo de la nariz.
    for(const side of [-1,1]){
      sphere(root,'nostril',0x090806,[1.432,.865,side*.075],[.018,.027,.027],black);
      sphere(root,'eye',0x120d09,[.82,1.17,side*.365],[.067,.078,.048],black);
      sphere(root,'eye-glint',0xffedcf,[.84,1.202,side*.405],[.019,.022,.012],mat(0xffedcf,.22));
      sphere(root,'ear',0x68462e,[.43,1.43,side*.285],[.16,.19,.14],earMat);
      sphere(root,'ear-inner',0xb97859,[.47,1.45,side*.392],[.085,.105,.035],innerEar);
      // Bigotes discretos a ambos lados del hocico.
      for(let i=0;i<2;i++){
        const whisker=new THREE.Mesh(new THREE.CylinderGeometry(.006,.009,.28,5),mat(0x3d3025));
        whisker.position.set(1.03,.72-i*.055,side*(.37+i*.025));
        whisker.rotation.x=side*(.72+i*.22);whisker.rotation.z=.25-i*.42;
        root.add(whisker);
      }
    }
    // Dos incisivos pequeños, visibles bajo el hocico.
    for(const side of [-1,1]){
      const tooth=new THREE.Mesh(new THREE.BoxGeometry(.075,.105,.065),cream);
      tooth.position.set(1.22,.535,side*.047);tooth.rotation.z=-.12;root.add(tooth);
    }
    // Mechones suaves sobre el lomo para dar textura sin cargar el móvil.
    for(let i=0;i<11;i++){
      const x=-.72+i*.135;
      const tuft=sphere(root,'fur-tuft',0xb27a50,[x,1.255-Math.abs(x)*.12,Math.sin(i*2.1)*.055],[.12,.075,.095],i%3===0?furLight:fur);
      tuft.rotation.z=-.12;
    }
    // Patas cortas y robustas con pequeñas pezuñas y dedos.
    const legs=[];
    for(const x of [-.59,.48]) for(const z of [-.32,.32]){
      const leg=new THREE.Group();leg.position.set(x,.48,z);root.add(leg);
      const upper=new THREE.Mesh(new THREE.CylinderGeometry(.13,.115,.34,12),fur);
      upper.position.y=-.11;upper.castShadow=true;leg.add(upper);
      const ankle=new THREE.Mesh(new THREE.CylinderGeometry(.105,.12,.13,10),pawMat);
      ankle.position.y=-.31;ankle.castShadow=true;leg.add(ankle);
      const paw=sphere(leg,'paw',0x493326,[.045,-.37,0],[.17,.085,.145],pawMat);
      for(let toe=-1;toe<=1;toe++){
        sphere(leg,'toe',0x6b4934,[.16,-.39,toe*.075],[.065,.045,.035],pawMat);
      }
      legs.push(leg);
    }
    // Flor rosada: distintivo visual de las capibaras femeninas del juego.
    if(r.gender==='female'){
      const petalMat=mat(0xff79b8,.58),centerMat=mat(0xffd65c,.5);
      const flower=new THREE.Group();flower.position.set(.38,1.58,-.12);root.add(flower);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5;
        const petal=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),petalMat);
        petal.position.set(Math.cos(a)*.105,Math.sin(a)*.105,0);petal.scale.set(1,.82,.48);flower.add(petal);
      }
      const center=new THREE.Mesh(new THREE.SphereGeometry(.075,12,10),centerMat);
      center.position.z=.035;flower.add(center);
    }
    const nameTag=makeNameTag(r.name);root.add(nameTag);
    const shadow=new THREE.Mesh(new THREE.CircleGeometry(.9,24),new THREE.MeshBasicMaterial({color:0x061009,transparent:true,opacity:.32}));
    shadow.rotation.x=-Math.PI/2;shadow.position.y=-.16;root.add(shadow);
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
