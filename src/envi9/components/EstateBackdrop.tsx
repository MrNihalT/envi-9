import { useEffect, useRef } from "react";
import * as THREE from "three";
import { addAir, updateYardAir } from "../scene/airFog";
import { updateYardFlames } from "../scene/flicker";
import { createShaft } from "../scene/lightShafts";
import { createRain } from "../scene/rain";
import { addTranslucency } from "../scene/translucency";
import { readGust } from "../scene/wind";
import { createYardMirror } from "../scene/yardMirror";
import { connectVignette, connectWorld, exposeLoop, HALL_DOOR, loop, onTick, smoothstep, worlds, YARD_DOOR, YARD_WALK } from "../scene/loopDirector";
import { createDecals, createDoorShade, muddyTrail, type Decal } from "../scene/decals";
import { createDuskSky } from "../scene/duskSky";
import { createEstateGround } from "../scene/estateGround";
import { MOON, OPEN_BAYS, PILLARS, WINDOW, YARD, pillarZ } from "../scene/estateLayout";
import { addEstateLook, addGlassHalo, type EstateLook } from "../scene/estateSurface";
import { estateSurroundings } from "../scene/roomLight";
import { air, stormNoise, startStorm } from "../scene/storm";
import { addSurfaceDetail, detailTexture } from "../scene/surfaceDetail";
import { FEATURES } from "../scene/features";
import { createBloom, GLOW } from "../scene/bloom";
import { eye, lensParts, startLens } from "../scene/lensDirector";
import { createLensPass } from "../scene/lensPass";
import { ANTIALIAS, onQuality, quality } from "../scene/quality";
import { DOOR_EXPOSURE, sharedToneMapping } from "../scene/toneMapping";

/** The night courtyard behind the public programme. The loop director decides where the visitor stands in it. */
export function EstateBackdrop() {
  const host = useRef<HTMLDivElement>(null);
  const vignette = useRef<HTMLDivElement>(null);
  useEffect(() => connectVignette("shared", vignette.current!), []);
  useEffect(() => {
    const element = host.current;
    const directory = element?.parentElement?.parentElement;
    if (!element || !directory) return;
    const phone = matchMedia("(max-width: 760px), (max-height: 470px)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !phone && ANTIALIAS && FEATURES.edgeSmoothing, alpha: true, powerPreference: phone ? "low-power" : "high-performance" });
    } catch {
      // Tells the hall not to wait: its back door then opens onto a dark night.
      const nothing = () => undefined;
      return connectWorld("yard", { ready: () => false, failed: () => true, cover: nothing, reveal: nothing, openPortal: nothing, land: nothing });
    }
    const setSharpness = () => renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1 : quality.settings.pixelRatio));
    setSharpness();
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = FEATURES.sharedTone ? sharedToneMapping() : THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    element.append(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x101923);
    // A dome, not a flat picture: it turns with the camera, so the yard has depth through the doorway.
    const noise = stormNoise(), sky = createDuskSky(FEATURES.stormSky ? noise : null);
    scene.add(sky.mesh);
    scene.fog = new THREE.FogExp2(0x101923, .035);
    const camera = new THREE.PerspectiveCamera(58, 1, .1, 95);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const pictures: Promise<unknown>[] = [];
    const loader = new THREE.TextureLoader();
    const picture = (url: string) => {
      let loaded = () => undefined as void;
      pictures.push(new Promise<void>(done => { loaded = done; }));
      return loader.load(url, loaded, undefined, loaded);
    };
    const masonry = picture(phone ? "/images/scene/mobile/asylum-aged-stone.webp" : "/images/scene/asylum-aged-stone.webp");
    masonry.colorSpace = THREE.SRGBColorSpace;
    masonry.wrapS = masonry.wrapT = THREE.RepeatWrapping;
    masonry.repeat.set(2, 2);
    const mat = (color: number, options: THREE.MeshStandardMaterialParameters = {}) => {
      const material = new THREE.MeshStandardMaterial({ color, roughness: .95, ...options });
      materials.add(material);
      return material;
    };
    const weathered = FEATURES.weatheredStone, lampCount = phone ? 2 : 4, reflective = FEATURES.surroundings && !phone;
    // Metal with nothing to reflect looks like black plastic, so without surroundings it stays half stone.
    const metalness = reflective ? .8 : .4;
    const stone = mat(0x98a2ad, { map: masonry });
    const trim = mat(0x8f9699, { map: masonry });
    const iron = mat(0x262b32, { metalness, roughness: .5 });
    const roof = mat(0x3b4652);
    const glass = mat(0xba8951, { emissive: 0xe6ab64, emissiveIntensity: 1.6 });
    // The door swings, so its grain hangs on the door instead of the world.
    const doorIron = mat(0x262b32, { metalness, roughness: .5 }), doorTrim = mat(0x6f7578, { roughness: .9 });
    // About a quarter of a phone's drawing time here went into grain that is finer than its pixels.
    const detail = FEATURES.surfaceDetail && !phone ? detailTexture(512) : null;
    const wear = (material: THREE.MeshStandardMaterial, look: Partial<EstateLook>, kind?: "stone" | "iron", local = false) => {
      addEstateLook(material, { lamps: lampCount, ...(weathered ? look : {}) });
      if (detail && kind) addSurfaceDetail(material, kind, detail, { mobile: false, local });
    };
    wear(stone, { soaks: .8, moss: true }, "stone");
    wear(trim, { soaks: .8, moss: true }, "stone");
    wear(iron, { soaks: .5 }, "iron");
    wear(roof, { soaks: .9 }, "stone");
    wear(glass, { glass: true });
    wear(doorIron, { soaks: .4 }, "iron", true);
    wear(doorTrim, { soaks: .4 }, "stone", true);
    /** Baked light: three grey fields per picture, read as plain numbers. */
    const baked = (name: string) => {
      const texture = picture(`/images/scene/estate/${phone ? "mobile/" : ""}${name}.webp`);
      texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
      return texture;
    };
    const bakedLight = [baked("light-floor"), baked("light-wall-west"), baked("light-wall-east")] as const;
    // The mirror draws the yard a second time, so it is decided by the quality the page starts with.
    const mirror = !phone && FEATURES.yardMirror && quality.settings.yardMirror ? createYardMirror(scene) : null;
    const groundwork = createEstateGround(scene, {
      mirror, ripples: !phone && FEATURES.ripples, sheen: !mirror, phone, noise, stone, baked: FEATURES.bakedCourtyard, weathered,
      parallax: !phone && FEATURES.parallaxCobbles && quality.tier === "high", floorLight: bakedLight[0], wallLight: [bakedLight[1], bakedLight[2]],
    });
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
    for (const side of [-1,1]) {
      box(side * 10.25,.45,-23,1,.9,76,trim);
      box(side * 10.25,8.2,-23,1,.35,76,trim);
    }
    // Behind the gallery lies the original-style stone infirmary, with two
    // offset towers and a row of illuminated, recessed lancet windows.
    const { endZ, frontZ } = YARD;
    // The tower and facade share a walkable opening on the cloister axis.
    const doorHeight = 4.4, doorWidth = 2.8;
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
    panel(1.4,2.2,0,2.76,4.36,.16,doorIron);
    for (const y of [1.08,3.22]) {
      panel(1.4,y,.09,2.42,1.88,.09,doorTrim);
      panel(1.4,y,.15,2.24,1.68,.08,doorIron);
    }
    panel(2.44,2.1,.21,.33,.09,.15,doorTrim);
    const doorShade = createDoorShade(doorWidth, .06);
    hinge.add(doorShade.mesh);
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
    // Three bays of the right wall stand open to the moon; their barred light lies on the floor (see the bake script).
    const moonPane = new THREE.MeshBasicMaterial({ color: 0x62799a, toneMapped: false });
    materials.add(moonPane);
    for(let bay=0;bay<PILLARS.count;bay++){
      const z=pillarZ(bay);
      place(arch,stone,0,0,z);
      // Squared crown blocks and projecting brackets emphasize the stone ribs.
      box(0,11.55,z,.7,.85,.8,trim);
      place(innerArch,trim,0,0,z+.22);
      for(const side of [-1,1]){
        const x=side*PILLARS.x;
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
        const open=side>0&&FEATURES.moonPatches&&OPEN_BAYS.includes(bay);
        box(side*10.31,4.25,z-3.5,.08,WINDOW.height,WINDOW.width,open?moonPane:iron);
        for(let bar=-1;bar<=1;bar++)box(side*10.2,4.25,z-3.5+bar*.7,.12,4.8,.075,trim);
      }
    }
    // Instance repeated static geometry by material and geometry to keep draw calls low.
    const instanceBatches: THREE.InstancedMesh[] = [], standing: THREE.Object3D[] = [sky.mesh, hinge];
    const batches = new Map<string, THREE.Mesh[]>();
    for (const object of scene.children) {
      if (!(object instanceof THREE.Mesh) || object === sky.mesh || object === portal || object === groundwork.floor) continue;
      const key = object.geometry.id + ":" + (object.material as THREE.Material).id;
      const list = batches.get(key) ?? [];
      list.push(object);batches.set(key,list);
    }
    for(const list of batches.values()){
      if(list.length < 2){standing.push(...list);continue;}
      const batch = new THREE.InstancedMesh(list[0].geometry,list[0].material,list.length);
      list.forEach((mesh,i)=>{mesh.updateMatrix();batch.setMatrixAt(i,mesh.matrix);scene.remove(mesh);});
      batch.computeBoundingSphere();scene.add(batch);
      instanceBatches.push(batch);standing.push(batch);
    }
    // The sky's soft light, and the moon. Every lantern is worked out in the materials, where it hangs (estateSurface.ts).
    scene.add(new THREE.HemisphereLight(0x90b9e3,0x3a302d,reflective ? 2.3 : 3));
    const MOONLIGHT = 3.4;
    const moon=new THREE.DirectionalLight(0xa9c6ee,MOONLIGHT);
    moon.position.set(...MOON).multiplyScalar(30);scene.add(moon);
    let surroundings: THREE.WebGLRenderTarget | null = null;
    const reflectSurroundings = () => {
      if (!reflective) return;
      surroundings?.dispose();
      surroundings = estateSurroundings(renderer);
      scene.environment = surroundings.texture;
    };
    reflectSurroundings();
    const stains: Decal[] = FEATURES.decals ? [
      ...muddyTrail(YARD_DOOR, false),
      ...[[-1, 0, .9], [1, 1, .8], [-1, 2, .7], [1, 3, 1], [-1, 5, .9], [1, 6, .7]].map(([side, bay, strength]) => ({ kind: "leak" as const, on: side < 0 ? "+x" as const : "-x" as const, x: side * (YARD.wallX - .012), y: 6.1, z: pillarZ(bay) - 1.3, width: 2.4, height: 3.6, strength })),
      ...[[-1, 1], [1, 4]].map(([side, bay]) => ({ kind: "rust" as const, on: side < 0 ? "+x" as const : "-x" as const, x: side * (YARD.wallX - .056), y: 1.33, z: pillarZ(bay) - PILLARS.step / 2, width: 2.6, height: .85 })),
      ...[[-1, 0], [1, 2], [-1, 4]].map(([side, bay]) => ({ kind: "moss" as const, on: "floor" as const, x: side * 9.2, y: .008, z: pillarZ(bay) - 2.2, width: 1.9, height: 2.6 })),
      { kind: "crack", on: "floor", x: 2.6, y: .008, z: -6.5, width: 2.7, height: 2.7, strength: .8 }, { kind: "crack", on: "floor", x: -3.2, y: .008, z: -24, width: 3.1, height: 3.1, turn: 1.2, strength: .8 },
      { kind: "suit", on: "floor", x: -1.5, y: .009, z: -13.5, width: 2.1, height: 2.1, turn: .24, strength: .7 },
      { kind: "scratch", on: "+z", x: -2.35, y: 1.6, z: frontZ + .012, width: 1, height: 1.2, strength: .55 },
      { kind: "leak", on: "+z", x: 3.1, y: 4.1, z: endZ + 4.36, width: 1.1, height: 2.4, strength: .6 },
    ] : [];
    const decals = stains.length ? createDecals(phone ? stains.filter((_, i) => i % 2 === 0 || i < 5) : stains, phone) : null;
    if (decals) { addEstateLook(decals.material, { lamps: lampCount, plain: true }); scene.add(decals.mesh); }
    const doorLight = new THREE.PointLight(0xffc998, 26, 7);
    doorLight.position.set(-1.4, 3.8, frontZ + 1.6);
    scene.add(doorLight);

    // Rain between the two doors, and floating dust.
    const rain = createRain(scene, { drops: FEATURES.rain ? (phone ? quality.settings.rain : 900) : 0, dust: phone ? 24 : 65 });
    rain.setDrops(FEATURES.rain ? quality.settings.rain : 0);
    scene.add(rain.group);
    // Moonlight through the three open windows, and the warm evening behind the far door.
    const axisX = new THREE.Vector3(1, 0, 0), axisY = new THREE.Vector3(0, 1, 0), axisZ = new THREE.Vector3(0, 0, 1);
    const moonShafts = FEATURES.lightShafts ? (phone ? OPEN_BAYS.slice(0, 2) : OPEN_BAYS).map(bay => createShaft({
      middle: new THREE.Vector3(YARD.wallX - .2, WINDOW.bottom + WINDOW.height / 2, pillarZ(bay) - PILLARS.step / 2), across: axisZ, up: axisY, into: axisX.clone().negate(),
      halfWidth: WINDOW.width / 2, halfHeight: WINDOW.height / 2, ray: new THREE.Vector3(...MOON).negate(), depth: (WINDOW.bottom + WINDOW.height) * MOON[0] / MOON[1], floor: .03, color: 0x9fc3d8, opacity: .09, bars: 4,
    })) : [];
    const warmShaft = FEATURES.lightShafts ? createShaft({
      middle: new THREE.Vector3(0, doorHeight / 2, frontZ + .25), across: axisX, up: axisY, into: axisZ, halfWidth: doorWidth / 2, halfHeight: doorHeight / 2,
      ray: new THREE.Vector3(.1, -.16, 1), depth: 8, floor: .03, color: 0xffbe86, opacity: 0, entered: true,
    }) : null;
    [...moonShafts, ...(warmShaft ? [warmShaft] : [])].forEach(shaft => scene.add(shaft.mesh));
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
    addEstateLook(cardMaterial, { lamps: lampCount, plain: true });
    if (FEATURES.translucency) addTranslucency(cardMaterial, .25);
    materials.add(cardMaterial);
    const cardGeometry=new THREE.PlaneGeometry(.37,.53);geometries.add(cardGeometry);
    const cards=Array.from({length:6},()=>place(cardGeometry,cardMaterial,0,0,0));
    cards.forEach(card=>{card.name="playing-card";});

    mirror?.include(standing);
    // Last, so that it finds every material: one description of the air for everything in it.
    if (FEATURES.heightFog) addAir(scene, "yard");

    const canvas = renderer.domElement;
    const hallCanvas = () => document.querySelector<HTMLCanvasElement>(".asylum-canvas");
    let disposed = false, ready = false, lost = false, lastDraw = -1, moved = "";
    /** Set while the canvas lies above the whole page: where the walk to the far door began, and its lens. */
    let walk: { from: THREE.Vector3; rotation: THREE.Quaternion; fov: number } | null = null;
    let sizedFor = "", still: HTMLCanvasElement | null = null;

    const resize = () => {
      // On phones the address bar may slide in after the page has jumped. That must not resize a picture in full view.
      const place = walk ? canvas : element;
      const width = place.clientWidth, height = place.clientHeight, size = `${width}x${height}`;
      if (!width || !height || size === sizedFor) return;
      const [oldWidth, oldHeight] = sizedFor.split("x").map(Number);
      if (walk && loop.passage + loop.stride > 0 && width === oldWidth && Math.abs(height - oldHeight) < 120) return;
      sizedFor = size;
      renderer.setSize(width, height, false);
      mirror?.resize(width, height);
      bloom?.resize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      lastDraw = -1;
    };

    const gaze = new THREE.Object3D();
    const doorOffset = new THREE.Vector3(YARD_DOOR.x - HALL_DOOR.x, YARD_DOOR.y - HALL_DOOR.y, YARD_DOOR.z - HALL_DOOR.z);
    const setLens = (fov: number) => { if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } };
    /** The courtyard's own view, at the visitor's place on the walk. */
    const ownView = () => {
      const progress = loop.courtyard, z = 6 - progress * YARD_WALK, sway = Math.sin(progress * Math.PI * 2) * 1.5;
      camera.position.set(sway, 3.7, z);
      camera.lookAt(sway * .25, 6.7, z - 21);
      // Frame the real doorway low in the same view used behind the footer.
      const landing = smoothstep(progress, .9, 1);
      if (!landing) return;
      const sillPitch = Math.atan2(-camera.position.y, camera.position.z - frontZ);
      const screenOffset = .94; // keep the sill just above the bottom edge
      const pitch = sillPitch + Math.atan(screenOffset * Math.tan(THREE.MathUtils.degToRad(58 / 2)));
      camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, pitch, landing);
    };
    const pose = () => {
      if (walk) {
        const stride = loop.stride;
        camera.position.lerpVectors(walk.from, gaze.position.set(0, 2.2, endZ - 2.45), stride);
        // Keeps clear of the door leaf, which swings in on the left.
        camera.position.x += Math.sin(stride * Math.PI) * .25;
        camera.lookAt(0, 2.2, endZ - 4);
        camera.quaternion.slerp(walk.rotation, 1 - smoothstep(stride, 0, .6));
        setLens(walk.fov);
      } else {
        ownView();
        const hall = worlds.hall?.camera, settle = hall ? loop.settle : 1;
        if (settle < 1) {
          // Both rooms are seen through one lens: the hall's camera, carried over by the step between the two doorways.
          gaze.position.copy(hall!.position).add(doorOffset);
          gaze.position.z -= loop.courtyard * YARD_WALK;
          camera.position.lerpVectors(gaze.position, camera.position, settle);
          camera.quaternion.slerp(hall!.quaternion, 1 - settle);
        }
        setLens(THREE.MathUtils.lerp(hall?.fov ?? 58, 58, settle));
      }
      hinge.rotation.y = 1.55 * loop.farDoor + THREE.MathUtils.degToRad(4) * smoothstep(loop.intent) * (1 - loop.farDoor);
      // Light leaks through the crack while the visitor is deciding.
      thresholdLight.intensity = 10 + 16 * loop.intent;
    };

    const animate = (time: number) => {
      // Everything that follows the visitor is tied to the walk, not to the camera, which may still be in the hall.
      const z = 6 - loop.courtyard * YARD_WALK;
      sky.mesh.position.copy(camera.position);
      moon.intensity = MOONLIGHT * (.3 + .7 * air.moon.value);
      moonPane.color.setHex(0x62799a).multiplyScalar(.35 + .65 * air.moon.value);
      moonShafts.forEach(shaft => shaft.set(-WINDOW.width / 2, WINDOW.width / 2, .09 * air.moon.value));
      // As wide as the door's gap. Gone before the visitor walks out of it on the other side.
      warmShaft?.set(doorWidth * (Math.cos(hinge.rotation.y) - .5), doorWidth / 2, .1 * smoothstep(hinge.rotation.y, 0, .12) * (1 - smoothstep(loop.passage, .6, .9)));
      readGust();
      if (FEATURES.flicker) updateYardFlames(air.time.value);
      if (FEATURES.heightFog) updateYardAir(scene.fog as THREE.FogExp2);
      rain.update(camera, renderer.domElement.height, loop.settle);
      bats.forEach(({bat,wings},i)=>{
        const phase=time*.45+i*1.8;
        bat.position.set(Math.sin(phase)*8,8.9+Math.sin(phase*1.3)*.65+i*.2,z-11-i*2);
        bat.rotation.y=Math.sin(phase)*.45;
        const flap=Math.sin(time*9+i)*.65;
        wings[0].rotation.z=-flap;wings[1].rotation.z=flap;
      });
      cards.forEach((card,i)=>{
        const t=(time*.075+i*.167)%1;
        const side=i%2===0?-1:1;
        card.position.set(side*(4.1+Math.sin(t*6.28+i)*1.8),8.1-t*6.6,z-6-i*.45);
        card.rotation.set(t*Math.PI*2+i,t*Math.PI*1.7,i+t*3);
      });
    };

    /** The canvas lies inside the hall, behind its doorway, until the visitor is through; then in its own sticky stage. */
    const settleCanvas = () => {
      if (walk) return;
      const beyond = loop.exit >= 1, hall = hallCanvas(), home = beyond || !hall?.parentElement ? element : hall.parentElement;
      if (canvas.parentElement !== home) {
        if (home === element) element.append(canvas); else home.insertBefore(canvas, hall);
        canvas.classList.toggle("courtyard-through-door", home !== element);
      }
      element.style.visibility = beyond ? "" : "hidden";
      canvas.style.visibility = ready && !lost && loop.exit > .1 ? "visible" : "hidden";
    };

    const lensPass = phone ? null : createLensPass(renderer);
    // Halos around the lanterns and windows, and around the evening light behind the far door while it opens.
    let dimHalos = () => undefined as void;
    const halo = new THREE.MeshBasicMaterial({ color: 0xffb877, fog: false, toneMapped: false }), farGlow = new THREE.Mesh(boxGeometry, halo);
    materials.add(halo);
    farGlow.position.set(0, 2.2, endZ - 2.6); farGlow.scale.set(2.7, 4.3, .05);
    farGlow.layers.set(GLOW); farGlow.visible = false;
    scene.add(farGlow);
    const HALO = quality.tier === "high" ? .35 : .25;
    const bloom = !phone && FEATURES.yardBloom && quality.tier !== "low" ? createBloom(scene, [
      { material: glass, color: 0xffb36a, strength: .75, patch: look => { dimHalos = addGlassHalo(look, scene.fog as THREE.FogExp2); } },
    ], { strength: HALO, keep: 120 }) : null;
    bloom?.begin([]);
    // Without a halo to warm it, the glass itself has to look like fire; the film curve bleaches a pale flame to grey.
    if (!bloom) { glass.color.setHex(0x5a3415); glass.emissive.setHex(0xff8f2e); glass.emissiveIntensity = 1.25; }
    const OWN_EXPOSURE = 1.18;
    const present = (time: number) => {
      // Through the back door both rooms share one exposure; the courtyard's own takes over with its lens.
      renderer.toneMappingExposure = eye.value * (FEATURES.sharedTone && !walk ? THREE.MathUtils.lerp(DOOR_EXPOSURE, OWN_EXPOSURE, loop.settle) : OWN_EXPOSURE);
      mirror?.draw(renderer, camera);
      renderer.render(scene, camera);
      if (bloom) {
        // The first crack of light glows. As the door opens wider the glow sinks, so that it never veils the front behind it.
        const crack = smoothstep(hinge.rotation.y, 0, .1) * (1 - smoothstep(hinge.rotation.y, .25, .9));
        farGlow.visible = crack > .01;
        halo.color.setHex(0xffb877).multiplyScalar(.5 * crack);
        bloom.setStrength(HALO * (1 + .25 * crack));
        dimHalos();
        bloom.render(renderer, camera);
      }
      if (lensPass) {
        if (walk) lensPass.focusOn(camera, -1.9, 1.9, 0, 4.9, frontZ);
        lensPass.render(time, lensParts("yard"));
      }
    };

    const draw = (time: number) => {
      if (!ready || lost || document.hidden || !(walk || loop.exit > .1)) { moved = ""; return; }
      // Atmosphere alone may run slowly. While a door is being walked through, both worlds are drawn on every tick.
      const now = `${loop.exit} ${loop.settle} ${loop.stride} ${loop.passage} ${loop.intent.toFixed(3)}`;
      if (now === moved && !walk && time - lastDraw < 1 / (phone ? 24 : 30) - .004) return;
      moved = now;
      lastDraw = time;
      animate(time);
      present(time);
    };

    const contextLost = (event: Event) => { event.preventDefault(); lost = true; delete element.dataset.ready; settleCanvas(); };
    const contextRestored = () => {
      if (!ready) return;
      lost = false; lastDraw = -1;
      // The photographed surroundings lived on the graphics card only.
      reflectSurroundings();
      element.dataset.ready = "true";
    };
    canvas.addEventListener("webglcontextlost", contextLost);
    canvas.addEventListener("webglcontextrestored", contextRestored);

    // Ready means ready: pictures uploaded, shaders linked, and one whole frame drawn while nobody can see it.
    const prepare = async () => {
      await Promise.all(pictures);
      if (disposed) return;
      for (const texture of [masonry, cardTexture, ...bakedLight]) renderer.initTexture(texture);
      portal.visible = true;
      await Promise.all([renderer.compileAsync(scene, camera), mirror?.compile(renderer, camera), bloom?.compile(renderer, camera), lensPass?.compile()]).catch(() => undefined);
      if (disposed) return;
      resize();
      animate(0);
      mirror?.draw(renderer, camera, true);
      renderer.render(scene, camera);
      portal.visible = false;
      renderer.render(scene, camera);
      ready = true;
      if (!lost) element.dataset.ready = "true";
    };
    settleCanvas();
    void prepare();

    const disconnect = [
      startStorm(),
      startLens(),
      connectWorld("yard", {
        ready: () => ready && !lost,
        failed: () => lost,
        cover() {
          const stageHeight = element.clientHeight;
          // The picture stays where it was, as a still, while the live one fades in above the page. Otherwise the background
          // behind the footer would blink to a plain colour.
          still = document.createElement("canvas");
          still.width = canvas.width; still.height = canvas.height;
          present(lastDraw);
          still.getContext("2d")?.drawImage(canvas, 0, 0);
          element.append(still);
          canvas.style.opacity = "0";
          canvas.style.visibility = "visible";
          canvas.classList.remove("courtyard-through-door");
          canvas.classList.add("estate-passage-canvas");
          document.body.append(canvas);
          // The covering canvas can be taller than the stage. A matching lens keeps the picture the same size in both.
          const fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * canvas.clientHeight / Math.max(1, stageHeight)));
          walk = { from: camera.position.clone(), rotation: camera.quaternion.clone(), fov };
          resize();
        },
        reveal(opacity) { canvas.style.opacity = String(opacity); },
        openPortal() { canvas.style.opacity = "1"; portal.visible = true; },
        land() {
          walk = null;
          still?.remove(); still = null;
          portal.visible = false;
          canvas.classList.remove("estate-passage-canvas");
          canvas.style.removeProperty("opacity");
          settleCanvas();
          resize();
        },
      }),
      onTick("yardPose", pose),
      onTick("swap", settleCanvas),
      onTick("yardDraw", draw),
      onQuality(() => {
        setSharpness(); sizedFor = ""; resize();
        rain.setDrops(FEATURES.rain ? quality.settings.rain : 0);
        if (groundwork.setParallax(!phone && FEATURES.parallaxCobbles && quality.tier === "high")) void renderer.compileAsync(scene, camera).catch(() => undefined);
      }),
    ];
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(element);
    resize();
    exposeLoop("yard", { camera, renderer, scene, frame: () => present(performance.now() / 1000), lens: lensPass });
    return ()=>{
      disposed = true;
      exposeLoop("yard", undefined);
      disconnect.forEach(stop => stop());
      sizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      instanceBatches.forEach(batch=>batch.dispose());
      geometries.forEach(geo=>geo.dispose());materials.forEach(material=>material.dispose());masonry.dispose();sky.dispose();noise.dispose();detail?.dispose();
      bakedLight.forEach(texture=>texture.dispose());groundwork.dispose();decals?.dispose();doorShade.dispose();surroundings?.dispose();cardTexture.dispose();
      rain.dispose();moonShafts.forEach(shaft=>shaft.dispose());warmShaft?.dispose();mirror?.dispose();bloom?.dispose();lensPass?.dispose();renderer.dispose();canvas.remove();still?.remove();delete element.dataset.ready;
    };
  },[]);
  return <div className="estate-world" aria-hidden="true"><div className="estate-world-stage" ref={host}><div className="loop-vignette" ref={vignette}/></div></div>;
}
