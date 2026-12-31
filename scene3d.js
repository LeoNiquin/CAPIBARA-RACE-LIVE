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
  // Obstáculos grandes y claramente visibles: barro y troncos atravesando la pista.
  const obstacleGroup = new THREE.Group(); scene.add(obstacleGroup);
  const mudMat = mat(0x382316,.98), mudEdgeMat = mat(0x9a6738,.9);
  const logMat = mat(0x75401f,.9), logEndMat = mat(0xd19a5d,.85);
  const warningMat = mat(0xffc928,.72), postMat = mat(0xe56b24,.8);
  const obstacleMarks = [18,36,54,72,88];
  obstacleMarks.forEach((mark,index)=>{
    const x = startX + (finishX-startX)*mark/100;
    // Barro ancho bajo el tronco, con borde elevado para que destaque.
    const mud = new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.3,.12,24),mudMat);
    mud.rotation.x=0; mud.scale.set(1,1,.92); mud.position.set(x,.015,-1); mud.receiveShadow=true; obstacleGroup.add(mud);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.05,.09,8,24),mudEdgeMat);
    rim.rotation.x=Math.PI/2; rim.position.set(x,.09,-1); rim.scale.set(1,.9,1); obstacleGroup.add(rim);
    // Tronco grueso que cruza prácticamente todos los carriles.
    const log = new THREE.Mesh(new THREE.CylinderGeometry(.29,.34,10.5,16),logMat);
    log.rotation.x=Math.PI/2; log.position.set(x,.42,-1); log.castShadow=true; log.receiveShadow=true; obstacleGroup.add(log);
    for(const side of [-1,1]){
      const end = new THREE.Mesh(new THREE.CircleGeometry(.29,16),logEndMat);
      end.position.set(x,.42,-1+side*5.26); end.rotation.x=Math.PI/2; obstacleGroup.add(end);
      const post = new THREE.Mesh(new THREE.BoxGeometry(.22,1.05,.22),postMat);
      post.position.set(x,.52,-1+side*5.45); post.castShadow=true; obstacleGroup.add(post);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(.12,.42,.72),warningMat);
      flag.position.set(x,.95,-1+side*5.45); obstacleGroup.add(flag);
    }
  });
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
    const fur = mat(r.color,.94), muzzleMat=mat(0xc99568,.9);
    const earMat=mat(0x69452d,.9), innerEar=mat(0xa96e50,.92), black=mat(0x17100c,.25);
    const pawMat=mat(0x493326,.95);
    // Silueta lisa, baja y alargada: sin mechones ni bultos que parezcan lana.
    const body=sphere(root,'body',r.color,[-.04,.68,0],[1.08,.53,.57],fur);
    sphere(root,'back',r.color,[-.12,.91,0],[.83,.34,.49],fur);
    sphere(root,'shoulder',r.color,[.48,.72,0],[.39,.47,.46],fur);
    // Cuello corto y cabeza compacta, integrada al cuerpo.
    sphere(root,'neck',r.color,[.57,.83,0],[.36,.43,.39],fur);
    sphere(root,'head',r.color,[.76,.91,0],[.39,.43,.38],fur);
    // Hocico ancho, romo y ligeramente cuadrado, rasgo reconocible del capibara.
    sphere(root,'snout',0xc99568,[1.04,.68,0],[.34,.235,.31],muzzleMat);
    sphere(root,'nose',0x21170f,[1.345,.735,0],[.085,.09,.145],black);
    for(const side of [-1,1]){
      sphere(root,'nostril',0x090806,[1.405,.76,side*.062],[.014,.021,.022],black);
      sphere(root,'eye',0x120d09,[.82,1.055,side*.333],[.052,.06,.035],black);
      sphere(root,'eye-glint',0xffedcf,[.835,1.08,side*.36],[.014,.016,.009],mat(0xffedcf,.2));
      // Orejas pequeñas y redondeadas, colocadas a los lados de la cabeza.
      sphere(root,'ear',0x69452d,[.56,1.245,side*.285],[.105,.12,.095],earMat);
      sphere(root,'ear-inner',0xa96e50,[.575,1.255,side*.36],[.052,.065,.025],innerEar);
    }
    // Cuatro patas cortas, gruesas y separadas del vientre.
    const legs=[];
    for(const x of [-.62,.57]) for(const z of [-.36,.36]){
      const leg=new THREE.Group();leg.position.set(x,.48,z);root.add(leg);
      const upper=new THREE.Mesh(new THREE.CylinderGeometry(.125,.115,.29,12),fur);
      upper.position.y=-.09;upper.castShadow=true;leg.add(upper);
      const paw=sphere(leg,'paw',0x493326,[.025,-.245,0],[.15,.075,.13],pawMat);
      legs.push(leg);
    }
    // La flor distingue a las capibaras femeninas sin alterar su anatomía.
    if(r.gender==='female'){
      const petalMat=mat(0xff79b8,.58),centerMat=mat(0xffd65c,.5);
      const flower=new THREE.Group();flower.position.set(.48,1.37,-.12);root.add(flower);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5;
        const petal=new THREE.Mesh(new THREE.SphereGeometry(.085,12,10),petalMat);
        petal.position.set(Math.cos(a)*.085,Math.sin(a)*.085,0);petal.scale.set(1,.82,.48);flower.add(petal);
      }
      const center=new THREE.Mesh(new THREE.SphereGeometry(.06,12,10),centerMat);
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
  function render(){const t=clock.getElapsedTime();for(const [id,obj] of racers){obj.body.position.y=.68+Math.sin(t*9+obj.phase)*.025;obj.body.rotation.z=Math.sin(t*4+obj.phase)*.025;obj.legs.forEach((leg,i)=>{leg.rotation.z=Math.sin(t*13+obj.phase+(i%2)*Math.PI)*.48;});}renderer.render(scene,camera);}
  return { sync, render, dispose(){observer.disconnect();renderer.dispose();host.replaceChildren();} };
}
