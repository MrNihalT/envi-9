import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { exposeLoop, loop } from "../scene/loopDirector";

/** A single, scroll-driven courtyard behind the public programme. */
export function EstateBackdrop({ passage }: { passage: MutableRefObject<((arrive: () => void) => Promise<void>) | null> }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    const directory = element?.parentElement?.parentElement;
    if (!element || !directory || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
    } catch {
      return;
    }
    const phone = matchMedia("(max-width: 760px), (max-height: 470px)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1 : 1.25));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    element.append(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x101923);
    scene.fog = new THREE.FogExp2(0x101923, .035);
    const camera = new THREE.PerspectiveCamera(58, 1, .1, 95);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const loader = new THREE.TextureLoader();
    const sky = loader.load("/images/scene/asylum-sunset.webp");
    sky.colorSpace = THREE.SRGBColorSpace;
    scene.background = sky;
    scene.backgroundIntensity = .65;
    const masonry = loader.load(phone ? "/images/scene/mobile/asylum-aged-stone.webp" : "/images/scene/asylum-aged-stone.webp");
    masonry.colorSpace = THREE.SRGBColorSpace;
    masonry.wrapS = masonry.wrapT = THREE.RepeatWrapping;
    masonry.repeat.set(2, 2);
    const mat = (color: number, options: THREE.MeshStandardMaterialParameters = {}) => {
      const material = new THREE.MeshStandardMaterial({ color, roughness: .95, ...options });
      materials.add(material);
      return material;
    };
    const stone = mat(0x79828c, { map: masonry });
    const trim = mat(0x7d8386, { map: masonry });
    const iron = mat(0x262b32, { metalness: .4 });
    const roof = mat(0x3b4652);
    const glass = mat(0xba8951, { emissive: 0xe6ab64, emissiveIntensity: 1.6 });
    const ground = mat(0x384450, { map: masonry });
    const place = (geo: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
      geometries.add(geo);
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.set(x,y,z);
      scene.add(mesh);
      return mesh;
    };
    const boxGeometry = new THREE.BoxGeometry(1,1,1);
    const box = (x: number,y: number,z: number,w: number,h: number,d: number,material: THREE.Material) => {
      const mesh = place(boxGeometry,material,x,y,z);
      mesh.scale.set(w,h,d);
      return mesh;
    };
    // Original cloister: stone buttresses, lancet arches, iron tracery and warm lanterns.
    // Carry the floor beyond the return portal. At the old far edge (-61.5)
    // downward camera rays missed the stone and sampled the sunset sky.
    box(0,-.25,-28,32,.5,87,ground);
    for (const side of [-1,1]) {
      box(side * 10.7,4.2,-23,.7,8.4,76,stone);
      box(side * 10.25,.45,-23,1,.9,76,trim);
      box(side * 10.25,8.2,-23,1,.35,76,trim);
    }
    // Behind the gallery lies the original-style stone infirmary, with two
    // offset towers and a row of illuminated, recessed lancet windows.
    const endZ = -62;
    // The tower and facade share a walkable opening on the cloister axis.
    const doorHeight = 4.4, doorWidth = 2.8, frontZ = endZ + 4.35;
    for (const side of [-1,1]) {
      const width = (24 - doorWidth) / 2;
      box(side * (width + doorWidth) / 2, 7, endZ, width, 14, 6, stone);
      box(side * 2.1, doorHeight / 2, endZ + 1.5, 1.4, doorHeight, 5.7, stone);
      box(side * 1.52, doorHeight / 2, frontZ, .25, doorHeight, .48, trim);
      box(side * 2, 3.45, frontZ + .24, .24, .46, .25, glass);
    }
    box(0, (14 + doorHeight) / 2, endZ, doorWidth, 14-doorHeight, 6, stone);
    box(0, doorHeight + .1, frontZ, 3.4, .26, .5, trim);
    const hinge = new THREE.Group();
    hinge.position.set(-doorWidth / 2, 0, frontZ - .1);
    scene.add(hinge);
    const panel = (x:number,y:number,z:number,w:number,h:number,d:number,m:THREE.Material) => {
      const piece = new THREE.Mesh(boxGeometry,m);
      piece.position.set(x,y,z); piece.scale.set(w,h,d); hinge.add(piece);
    };
    panel(1.4,2.2,0,2.76,4.36,.16,iron);
    for (const y of [1.08,3.22]) {
      panel(1.4,y,.09,2.42,1.88,.09,trim);
      panel(1.4,y,.15,2.24,1.68,.08,iron);
    }
    panel(2.44,2.1,.21,.33,.09,.15,trim);
    // Shallow joints give the walking surface depth as the door swings past.
    for (let row = 0; row < 9; row++) {
      const z = frontZ + 1.5 - row * 1.05;
      for (const side of [-1, 1]) {
        box(side * .7, .025, z, 1.38, .05, 1.03, trim);
      }
    }
    const thresholdLight = new THREE.PointLight(0xedc18e, 10, 8);
    thresholdLight.position.set(.9, 2.7, endZ);
    scene.add(thresholdLight);

    // Clear just the end of the passage to reveal the live entrance underneath.
    const opening = new THREE.MeshBasicMaterial({ color:0x000000, transparent:true, opacity:0, premultipliedAlpha:true, fog:false, toneMapped:false, blending:THREE.NoBlending });
    materials.add(opening);
    const portal = box(0,2.2,endZ-2.8,2.85,4.45,.1,opening);
    portal.visible = false;

    box(0,13.8,endZ,24.5,.45,6.4,trim);
    const spireGeometry = new THREE.ConeGeometry(1,1,4);
    for (const side of [-1,1]) {
      const x=side*9.5;
      box(x,9.4,endZ+1.3,4.4,18.8,5,stone);
      box(x,18.9,endZ+1.3,4.8,.5,5.4,trim);
      const spire=place(spireGeometry,roof,x,22.1,endZ+1.3);
      spire.scale.set(3.6,6.2,3.6);spire.rotation.y=Math.PI/4;
    }
    box(0,(23.2+doorHeight)/2,endZ+1.5,5.6,23.2-doorHeight,5.7,stone);
    box(0,23.4,endZ+1.5,6,.5,6,trim);
    const central=place(spireGeometry,roof,0,27.2,endZ+1.5);
    central.scale.set(4.5,7.4,4.5);central.rotation.y=Math.PI/4;
    const windowShape=new THREE.Shape();
    windowShape.moveTo(-.7,0);windowShape.lineTo(-.7,2.3);
    windowShape.quadraticCurveTo(-.7,2.9,0,3.3);
    windowShape.quadraticCurveTo(.7,2.9,.7,2.3);windowShape.lineTo(.7,0);windowShape.closePath();
    const windowGeometry=new THREE.ShapeGeometry(windowShape,8);
    for (const x of [-10,-6.5,-3.4,3.4,6.5,10]) {
      for(const y of [6.1,10.2]){
        const surround=place(windowGeometry,trim,x,y,endZ+4.03);surround.scale.set(1.23,1.08,1);
        place(windowGeometry,glass,x,y+.08,endZ+4.05);
        box(x,y+1.55,endZ+4.1,.1,2.95,.1,iron);
      }
    }
    const archPoints = [
      new THREE.Vector3(-9.1,5.5,0),new THREE.Vector3(-8.2,7.1,0),new THREE.Vector3(-5,9.1,0),
      new THREE.Vector3(0,11.7,0),new THREE.Vector3(5,9.1,0),new THREE.Vector3(8.2,7.1,0),new THREE.Vector3(9.1,5.5,0),
    ];
    const arch = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPoints),30,.34,6,false);
    const innerArch = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPoints.map(p=>new THREE.Vector3(p.x*.96,p.y-.35,0))),30,.12,6,false);
    const lanternCap = new THREE.ConeGeometry(.47,.48,4);
    for(let z=9;z>=-54;z-=7){
      place(arch,stone,0,0,z);
      // Squared crown blocks and projecting brackets emphasize the stone ribs.
      box(0,11.55,z,.7,.85,.8,trim);
      place(innerArch,trim,0,0,z+.22);
      for(const side of [-1,1]){
        const x=side*9.1;
        box(x,2.85,z,.85,5.7,.95,stone);
        box(x,.28,z,1.35,.56,1.45,trim);
        box(x,5.4,z,1.25,.48,1.36,trim);
        box(x-side*.56,3.65,z,.22,.24,.64,iron);
        box(x-side*.83,3.35,z,.36,.67,.36,glass);
        box(x-side*.83,2.94,z,.52,.12,.52,iron);
        for(const a of [-1,1])for(const b of [-1,1])
          box(x-side*.83+a*.2,3.35,z+b*.2,.045,.7,.045,iron);
        box(x,6.15,z,.72,1.05,.75,trim);
        place(lanternCap,iron,x-side*.83,3.91,z).rotation.y=Math.PI/4;
        // Recessed openings with iron bars between the ribs.
        box(side*10.31,4.25,z-3.5,.08,5,2.9,iron);
        for(let bar=-1;bar<=1;bar++)box(side*10.2,4.25,z-3.5+bar*.7,.12,4.8,.075,trim);
      }
    }
    // Instance repeated static geometry by material and geometry to keep draw calls low.
    const instanceBatches: THREE.InstancedMesh[] = [];
    const batches = new Map<string, THREE.Mesh[]>();
    for (const object of scene.children) {
      if (!(object instanceof THREE.Mesh)) continue;
      const key = object.geometry.id + ":" + (object.material as THREE.Material).id;
      const list = batches.get(key) ?? [];
      list.push(object);batches.set(key,list);
    }
    for(const list of batches.values()){
      if(list.length < 2)continue;
      const batch = new THREE.InstancedMesh(list[0].geometry,list[0].material,list.length);
      list.forEach((mesh,i)=>{mesh.updateMatrix();batch.setMatrixAt(i,mesh.matrix);scene.remove(mesh);});
      batch.computeBoundingSphere();scene.add(batch);
      instanceBatches.push(batch);
    }
    // Three soft pools of light follow the traveller through the cloister.
    scene.add(new THREE.HemisphereLight(0x90b9e3,0x3a302d,2.4));
    const moon=new THREE.DirectionalLight(0x9bbde8,2.6);
    moon.position.set(-9,16,7);scene.add(moon);
    const doorLight = new THREE.PointLight(0xffc998, 26, 7);
    doorLight.position.set(-1.4, 3.8, frontZ + 1.6);
    scene.add(doorLight);
    const lamps=[-1,1].map(side=>{
      const light=new THREE.PointLight(0xffb96b,36,15,1.8);
      light.position.set(side*8.1,3.5,0);scene.add(light);return light;
    });

    // Soft points of floating dust, distributed in real 3D depth.
    const dustGeometry=new THREE.BufferGeometry();
    const dustCount=phone ? 24 : 65;
    const dustPositions=new Float32Array(dustCount*3);
    for(let i=0;i<dustCount;i++){
      dustPositions[i*3]=Math.sin(i*23.71)*10;
      dustPositions[i*3+1]=.5+(i*1.73)%8;
      dustPositions[i*3+2]=12-(i*3.89)%65;
    }
    dustGeometry.setAttribute("position",new THREE.BufferAttribute(dustPositions,3));
    geometries.add(dustGeometry);
    const dustMaterial=new THREE.PointsMaterial({color:0xe8d1a6,size:.07,transparent:true,opacity:.45,depthWrite:false,sizeAttenuation:true});
    materials.add(dustMaterial);
    const dust=new THREE.Points(dustGeometry,dustMaterial);
    scene.add(dust);
    // Small articulated bats in the near and far air, independent of the page content.
    const shape=new THREE.Shape();
    shape.moveTo(0,0);shape.quadraticCurveTo(.35,.32,.64,.19);shape.quadraticCurveTo(1.12,.32,1.26,-.12);
    shape.quadraticCurveTo(.95,.04,.84,-.32);shape.quadraticCurveTo(.55,-.08,.38,-.35);shape.lineTo(0,-.16);shape.closePath();
    const wingGeometry=new THREE.ShapeGeometry(shape,7);
    geometries.add(wingGeometry);
    const batMaterial=new THREE.MeshBasicMaterial({color:0x080d14,side:THREE.DoubleSide});
    materials.add(batMaterial);
    const bats=Array.from({length:4},(_,i)=>{
      const bat=new THREE.Group();scene.add(bat);
      const wings=[-1,1].map(side=>{
        const pivot=new THREE.Group();const mesh=new THREE.Mesh(wingGeometry,batMaterial);
        mesh.scale.x=side;pivot.add(mesh);bat.add(pivot);return pivot;
      });
      bat.scale.setScalar(.42+i*.08);
      return {bat,wings};
    });
    // A handful of weathered playing cards tumble in the courtyard breeze.
    const face = document.createElement("canvas");
    face.width=96;face.height=136;
    const ctx=face.getContext("2d")!;
    ctx.fillStyle="#d8c9ad";ctx.fillRect(0,0,96,136);
    ctx.strokeStyle="#6a5148";ctx.lineWidth=2;ctx.strokeRect(5,5,86,126);
    ctx.fillStyle="#6b2832";ctx.font="bold 22px Georgia";ctx.fillText("J",10,27);
    ctx.save();ctx.translate(86,126);ctx.rotate(Math.PI);ctx.fillText("J",0,0);ctx.restore();
    ctx.textAlign="center";ctx.font="54px Georgia";ctx.fillText("♦",48,86);
    const cardTexture=new THREE.CanvasTexture(face);cardTexture.colorSpace=THREE.SRGBColorSpace;
    const cardMaterial=new THREE.MeshStandardMaterial({map:cardTexture,side:THREE.DoubleSide,roughness:.9});
    materials.add(cardMaterial);
    const cardGeometry=new THREE.PlaneGeometry(.37,.53);geometries.add(cardGeometry);
    const cards=Array.from({length:6},()=>place(cardGeometry,cardMaterial,0,0,0));

    let frame=0,visible=false,last=0,progress=0;
    let journey: { start:number; from:THREE.Vector3; rotation:THREE.Quaternion; arrive:(()=>void) | null; resolve:()=>void } | null = null;
    const finish = () => {
      if (!journey) return;
      element.append(renderer.domElement);
      renderer.domElement.classList.remove("estate-passage-canvas");
      renderer.domElement.style.removeProperty("opacity");
      camera.fov = 58; resize();
      portal.visible = false; hinge.rotation.y = 0; loop.farDoor = loop.passage = 0;
      journey.resolve(); journey = null;
    };
    passage.current = arrive => {
      if (!element.dataset.ready || renderer.getContext().isContextLost()) { arrive(); return Promise.resolve(); }
      return new Promise<void>(resolve => {
        journey = { start:performance.now(), from:camera.position.clone(), rotation:camera.quaternion.clone(), arrive, resolve };
        document.body.append(renderer.domElement);
        renderer.domElement.classList.add("estate-passage-canvas");
        renderer.domElement.style.opacity = "0";
        portal.visible = true;
        sync();
      });
    };
    let hallCanvas = document.querySelector<HTMLCanvasElement>(".asylum-canvas");
    const resize=()=>{
      const width=element.clientWidth,height=element.clientHeight;
      if(!width||!height)return;
      renderer.setSize(width,height,false);
      camera.aspect=width/height;camera.updateProjectionMatrix();
    };
    const render=(time:number)=>{
      if((!visible && !journey)||document.hidden){frame=0;return;}
      frame=requestAnimationFrame(render);
      if(time-last<1000/(phone ? 24 : 30))return;
      last=time;
      const bounds=directory.getBoundingClientRect();
      // Let the hall renderer itself mask the courtyard while its door opens.
      // Once the visitor is through, the same canvas resumes its sticky position.
      hallCanvas ??= document.querySelector<HTMLCanvasElement>(".asylum-canvas");
      element.style.visibility = bounds.top > element.clientHeight ? "hidden" : "";
      const inHall = !journey && bounds.top > element.clientHeight && hallCanvas?.parentElement;
      if (inHall && renderer.domElement.parentElement !== inHall) {
        inHall.insertBefore(renderer.domElement, hallCanvas);
        renderer.domElement.classList.add("courtyard-through-door");
      } else if (!inHall && !journey && renderer.domElement.parentElement !== element) {
        renderer.domElement.classList.remove("courtyard-through-door");
        element.append(renderer.domElement);
      }
      const target=THREE.MathUtils.clamp(-bounds.top/Math.max(1,bounds.height-innerHeight),0,1);
      progress=loop.courtyard=THREE.MathUtils.lerp(progress,target,phone ? .1 : .08);
      const z = 6 - progress * 52;
      const sway=Math.sin(progress*Math.PI*2)*1.5;
      camera.position.set(sway,3.7,z);
      camera.lookAt(sway*.25,6.7,z-21);
      // Frame the real doorway low in the same view used behind the footer.
      const landing = THREE.MathUtils.smoothstep(target,.9,1);
      if (landing && !journey) {
        const distance = camera.position.z - frontZ;
        const sillPitch = Math.atan2(-camera.position.y, distance);
        const screenOffset = .94; // keep the sill just above the bottom edge
        const pitch = sillPitch + Math.atan(screenOffset * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
        camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, pitch, landing);
      }
      if (journey) {
        const elapsed = time - journey.start;
        const reveal = THREE.MathUtils.smoothstep(elapsed, 0, 360);
        renderer.domElement.style.opacity = String(reveal);
        if (reveal === 1 && journey.arrive) {
          journey.arrive();
          journey.arrive = null;
        }
        const t = THREE.MathUtils.clamp((elapsed - 360) / 1900, 0, 1);
        const walk = THREE.MathUtils.smootherstep(t, 0, 1);
        loop.passage = t;
        loop.farDoor = THREE.MathUtils.smoothstep(t, .14, .72);
        hinge.rotation.y = 1.55 * loop.farDoor;
        camera.position.copy(journey.from);
        camera.position.x *= 1-walk;
        camera.position.y = THREE.MathUtils.lerp(journey.from.y, 2.2, walk);
        camera.position.z = THREE.MathUtils.lerp(journey.from.z, endZ-2.45, walk);
        camera.lookAt(0, 2.2, endZ-4);
        camera.quaternion.slerp(journey.rotation, 1-THREE.MathUtils.smoothstep(t,0,.58));
        if (t === 1) { finish(); return; }
      }
      lamps.forEach((light,i)=>{light.position.z=z-6-(i*4);});
      dust.position.y=Math.sin(time*.0003)*.35;
      bats.forEach(({bat,wings},i)=>{
        const phase=time*.00045+i*1.8;
        bat.position.set(Math.sin(phase)*8,8.9+Math.sin(phase*1.3)*.65+i*.2,z-11-i*2);
        bat.rotation.y=Math.sin(phase)*.45;
        const flap=Math.sin(time*.009+i)*.65;
        wings[0].rotation.z=-flap;wings[1].rotation.z=flap;
      });
      cards.forEach((card,i)=>{
        const t=(time*.000075+i*.167)%1;
        const side=i%2===0?-1:1;
        card.position.set(side*(4.1+Math.sin(t*6.28+i)*1.8),8.1-t*6.6,z-6-i*.45);
        card.rotation.set(t*Math.PI*2+i,t*Math.PI*1.7,i+t*3);
      });
      renderer.render(scene,camera);
      element.dataset.ready="true";
    };
    const sync=()=>{if((visible || journey)&&!document.hidden&&!frame)frame=requestAnimationFrame(render);};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(element.parentElement!);
    const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(element);
    document.addEventListener("visibilitychange",sync);
    resize();
    exposeLoop("yard", { camera, renderer, frame: () => renderer.render(scene, camera) });
    return ()=>{
      passage.current = null; finish();
      cancelAnimationFrame(frame);observer.disconnect();sizeObserver.disconnect();
      document.removeEventListener("visibilitychange",sync);
      instanceBatches.forEach(batch=>batch.dispose());
      geometries.forEach(geo=>geo.dispose());materials.forEach(material=>material.dispose());masonry.dispose();sky.dispose();cardTexture.dispose();
      renderer.dispose();renderer.domElement.remove();delete element.dataset.ready;
    };
  },[passage]);
  return <div className="estate-world" aria-hidden="true"><div className="estate-world-stage" ref={host}/></div>;
}
