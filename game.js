import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SkeletonUtils } from 'three/addons/utils/SkeletonUtils.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9aa69a); scene.fog=new THREE.FogExp2(0x9aa69a,0.00135);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1800);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.1; root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xcbd9d0,0x35402c,2.0));
const sun=new THREE.DirectionalLight(0xffe4bc,2.6);sun.position.set(-180,260,120);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-250;sun.shadow.camera.right=250;sun.shadow.camera.top=250;sun.shadow.camera.bottom=-250;scene.add(sun);
const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const water=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),new THREE.MeshStandardMaterial({color:0x244e58,roughness:.32,metalness:.15}));water.rotation.x=-Math.PI/2;water.position.y=-3;scene.add(water);
// Broad island terrain with gently varied elevation.
const N=150, size=1050, geo=new THREE.PlaneGeometry(size,size,N,N);geo.rotateX(-Math.PI/2);
const pos=geo.attributes.position;const colors=[];
for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i);let edge=Math.max(Math.abs(x),Math.abs(z))/(size/2);let h=Math.sin(x*.012)*2.2+Math.cos(z*.016)*2+Math.sin((x+z)*.025)*1.2;h-=Math.max(0,edge-.72)*28;pos.setY(i,h);let c=new THREE.Color(edge>.88?0x8a826b:edge>.78?0x77795a:0x52694a);colors.push(c.r,c.g,c.b);}
geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
const land=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));land.receiveShadow=true;scene.add(land);
const obstacles=[];const colliders=[];
function box(x,y,z,sx,sy,sz,color,collide=true){let m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y+sy/2,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);if(collide)colliders.push({x,z,rx:sx/2+1,rz:sz/2+1});return m}
function tree(x,z,s=1){let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35*s,.55*s,5*s,7),mat(0x55412c));trunk.position.set(x,2.5*s,z);trunk.castShadow=true;scene.add(trunk);for(let j=0;j<3;j++){let crown=new THREE.Mesh(new THREE.ConeGeometry((3.2-j*.35)*s,5*s,7),mat(j===0?0x263d2b:0x304b32));crown.position.set(x,(5+j*1.65)*s,z);crown.castShadow=true;scene.add(crown)}colliders.push({x,z,rx:1.3*s,rz:1.3*s})}
function building(x,z,w,d,color,kind='house'){box(x,0,z,w,7,d,color);let roof=box(x,7,z,w+1,1.1,d+1,0x343a35);if(kind==='clinic'){box(x,4,z-d/2-.08,4,1,.1,0xd5d5ca,false);box(x,4,z-d/2-.15,.8,3,.15,0x9e342b,false)}if(kind==='radio'){let mast=new THREE.Mesh(new THREE.CylinderGeometry(.15,.2,17,8),mat(0x5c625c));mast.position.set(x+w*.3,15,z);scene.add(mast);}}
function road(points){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],.08,p[1])));let mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,160,4,8,false),mat(0x4d4a3d));scene.add(mesh)}
// Road network and named exploration zones.
road([[-480,400],[-330,280],[-180,150],[0,50],[160,-90],[340,-240],[470,-390]]);
road([[-180,150],[-210,-30],[-170,-220],[0,-320],[190,-300]]);
building(-310,220,30,22,0x6d6553);building(-265,275,22,18,0x6b604f);building(-345,145,25,20,0x625a4d);
building(-165,-210,42,30,0x777b70,'clinic');building(-215,-255,24,18,0x665e50);
building(155,-305,34,26,0x6d695a,'radio');building(205,-250,24,20,0x675c4d);
building(390,-370,48,24,0x615d50);building(420,-310,22,18,0x615d50);
for(let i=0;i<210;i++){let x=(Math.random()-.5)*970,z=(Math.random()-.5)*970;if(Math.abs(x)<100&&Math.abs(z)<100)continue;if((x<-240&&x>-390&&z<310&&z>100)||(x>-240&&x<-120&&z<-170&&z>-290)||(x>120&&x<240&&z<-230&&z>-340))continue;tree(x,z,.65+Math.random()*.8)}
// shoreline rocks and debris
for(let i=0;i<85;i++){let a=Math.random()*Math.PI*2,r=480+Math.random()*35,x=Math.cos(a)*r,z=Math.sin(a)*r;let rock=new THREE.Mesh(new THREE.DodecahedronGeometry(2+Math.random()*4,0),mat(0x686b61));rock.position.set(x,0,z);rock.scale.y=.55;scene.add(rock)}
// Props, lamps, supply crates
for(const [x,z] of [[-300,190],[-170,-205],[180,-300],[390,-360]]){box(x+13,0,z+10,2,2,2,0x77613f);box(x-11,0,z+7,1.5,1.5,1.5,0x77613f)}
const zones=[{x:0,z:0,name:'PANTAI SELATAN',objective:'Temukan jalan menuju desa nelayan.'},{x:-300,z:210,name:'DESA NELAYAN',objective:'Cari radio darurat di desa nelayan.'},{x:-170,z:-210,name:'KLINIK TUA',objective:'Temukan catatan tentang asal wabah.'},{x:160,z:-300,name:'STASIUN RADIO',objective:'Aktifkan pemancar darurat.'},{x:390,z:-360,name:'DERMAGA EVAKUASI',objective:'Bertahan hidup dan capai dermaga.'}];
const loader=new GLTFLoader();let soldier=null, modelReady=false;const actors=[];
function makeFallback(color){let g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,1.1,4,8),mat(color));body.position.y=1.3;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),mat(0xc69b7d));head.position.y=2.25;g.add(head);return g}
function cloneActor(kind){let model;if(soldier){model=SkeletonUtils.clone(soldier.scene);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();if(kind==='zombie'){o.material.color.set(0x82936c);o.material.roughness=1}else if(kind==='lila'){o.material.color.set(0xc2a4a0)}else{o.material.color.set(0x9daebc)}}});}else model=makeFallback(kind==='zombie'?0x6f8760:kind==='lila'?0x9a7474:0x62788a);model.scale.setScalar(1.0);return model}
const player={group:new THREE.Group(),hp:100,ammo:12,reserve:60,speed:19,yaw:0};scene.add(player.group);
const lila={group:new THREE.Group(),hp:100};scene.add(lila.group);
function addActor(g,x,z){g.position.set(x,0,z);scene.add(g)}
addActor(player.group,0,0);addActor(lila.group,-3,2);
let zombies=[];for(let i=0;i<22;i++){let a=Math.random()*Math.PI*2,r=90+Math.random()*370;let g=new THREE.Group();addActor(g,Math.cos(a)*r,Math.sin(a)*r);zombies.push({group:g,hp:100,speed:3.2+Math.random()*1.4,attack:0,alive:true})}
function installModels(gltf){soldier=gltf;for(let [g,k] of [[player.group,'player'],[lila.group,'lila']]){let m=cloneActor(k);g.add(m);m.position.y=0;g.userData.mixer=new THREE.AnimationMixer(m);let clips=gltf.animations;let idle=clips.find(c=>/idle/i.test(c.name))||clips[0];if(idle)g.userData.mixer.clipAction(idle).play();g.userData.actions={idle:idle,run:clips.find(c=>/run/i.test(c.name))||clips.find(c=>/walk/i.test(c.name))};}
zombies.forEach(z=>{let m=cloneActor('zombie');z.group.add(m);z.group.userData.mixer=new THREE.AnimationMixer(m);let walk=gltf.animations.find(c=>/walk|run/i.test(c.name))||gltf.animations[0];if(walk)z.group.userData.mixer.clipAction(walk).play()});modelReady=true;toast('MODEL KARAKTER 3D BERHASIL DIMUAT');}
loader.load('https://threejs.org/examples/models/gltf/Soldier.glb',installModels,undefined,()=>{toast('Model online gagal dimuat. Mode karakter cadangan aktif.')});
const keys={};let started=false,locked=false,camYaw=0,camPitch=.25,moveX=0,moveY=0,shooting=false;
const clock=new THREE.Clock();let mission=0,radioOn=false,records=false;
function toast(t){let el=document.querySelector('#toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,2300)}
function setAnim(g,run){let a=g.userData.actions;if(!a||!a.run)return;let target=run?a.run:a.idle;if(g.userData.current===target)return;g.userData.mixer.stopAllAction();g.userData.mixer.clipAction(target).play();g.userData.current=target}
function updateHud(){document.querySelector('#health').textContent=Math.max(0,Math.ceil(player.hp));document.querySelector('#healthbar').style.width=Math.max(0,player.hp)+'%';document.querySelector('#ammo').textContent=player.ammo+' / '+player.reserve;document.querySelector('#objective').textContent=zones[Math.min(mission,zones.length-1)].objective;document.querySelector('#area').textContent=zones.reduce((a,b)=>Math.hypot(player.group.position.x-b.x,player.group.position.z-b.z)<Math.hypot(player.group.position.x-a.x,player.group.position.z-a.z)?b:a).name;document.querySelector('#partner').textContent=lila.hp>0?'LILA: AMAN':'LILA: TERLUKA'}
function moveActor(g,dx,dz){let nx=g.position.x+dx,nz=g.position.z+dz;if(Math.abs(nx)>510||Math.abs(nz)>510)return;for(let c of colliders){if(Math.abs(nx-c.x)<c.rx+1.2&&Math.abs(nz-c.z)<c.rz+1.2)return}g.position.x=nx;g.position.z=nz}
function shoot(){if(!started)return;if(player.ammo<=0){toast('AMUNISI HABIS — TEKAN R');return}player.ammo--;let origin=player.group.position.clone();origin.y+=1.5;player.yaw=camYaw;let forward=new THREE.Vector3(-Math.sin(camYaw),0,-Math.cos(camYaw));let target=null,best=55;for(let z of zombies){if(!z.alive)continue;let v=z.group.position.clone().sub(origin);let d=v.length();v.y=0;v.normalize();if(d<best&&v.dot(forward)>.88){best=d;target=z}}if(target){target.hp-=45;if(target.hp<=0){target.alive=false;target.group.visible=false;toast('INFECTED ELIMINATED')}}else{let flash=new THREE.PointLight(0xffd39a,2,12);flash.position.copy(origin).add(forward.clone().multiplyScalar(3));scene.add(flash);setTimeout(()=>scene.remove(flash),70)}updateHud()}
function reload(){if(player.ammo===12||player.reserve===0)return;let n=Math.min(12-player.ammo,player.reserve);player.ammo+=n;player.reserve-=n;updateHud();toast('MAGAZINE DIISI ULANG')}
function interact(){let p=player.group.position;let nearest=zones.slice(1).find(z=>Math.hypot(p.x-z.x,p.z-z.z)<32);if(!nearest){toast('Belum ada objek yang bisa digunakan di dekat sini.');return}if(nearest.name==='DESA NELAYAN'&&mission<1){mission=1;toast('Radio darurat ditemukan. Petunjuk mengarah ke klinik.')}else if(nearest.name==='KLINIK TUA'&&mission<2){mission=2;records=true;toast('Catatan wabah ditemukan. Menuju stasiun radio.')}else if(nearest.name==='STASIUN RADIO'&&mission<3){mission=3;radioOn=true;toast('Sinyal darurat aktif! Pergi ke dermaga.')}else if(nearest.name==='DERMAGA EVAKUASI'&&mission>=3){toast('BAB 01 SELESAI — Sinyal evakuasi terkirim.')}else toast('Periksa area ini lebih teliti.');updateHud()}
function start(){started=true;document.querySelector('#startscreen').style.display='none';document.querySelector('#hud').style.display='block';document.querySelector('#crosshair').style.display='block';updateHud();toast('Mbul: Lila, kita harus mencari jalan keluar!')}
document.querySelector('#start').onclick=start;
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyR')reload();if(e.code==='KeyE')interact()});document.addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('click',()=>{if(!started)return;if(innerWidth>700){renderer.domElement.requestPointerLock?.()}shoot()});
document.addEventListener('pointerlockchange',()=>locked=document.pointerLockElement===renderer.domElement);
document.addEventListener('mousemove',e=>{if(locked){camYaw-=e.movementX*.0025;camPitch=Math.max(-.1,Math.min(.75,camPitch+e.movementY*.0018))}});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
document.querySelector('#shoot').addEventListener('touchstart',e=>{e.preventDefault();shoot()});
document.querySelector('#reload').onclick=reload;document.querySelector('#interact').onclick=interact;
const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');let stickId=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);stickMove(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)stickMove(e)});
stick.addEventListener('pointerup',()=>{stickId=null;moveX=moveY=0;knob.style.transform='translate(0,0)'});
function stickMove(e){let r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=42;if(len>max){dx=dx/len*max;dy=dy/len*max}moveX=dx/max;moveY=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
function update(dt){if(!started)return;let x=(keys.KeyD?1:0)-(keys.KeyA?1:0)+moveX,z=(keys.KeyS?1:0)-(keys.KeyW?1:0)+moveY;let len=Math.hypot(x,z);if(len>1){x/=len;z/=len}let fwd=new THREE.Vector3(-Math.sin(camYaw),0,-Math.cos(camYaw)),right=new THREE.Vector3(Math.cos(camYaw),0,-Math.sin(camYaw));let dir=fwd.multiplyScalar(-z).add(right.multiplyScalar(x));if(dir.lengthSq()>0){dir.normalize();player.yaw=Math.atan2(-dir.x,-dir.z);moveActor(player.group,dir.x*player.speed*dt,dir.z*player.speed*dt);setAnim(player.group,true)}else setAnim(player.group,false);
let lp=player.group.position,lag=new THREE.Vector3(-Math.sin(player.yaw+1.2),0,-Math.cos(player.yaw+1.2)).multiplyScalar(4);let desired=lp.clone().add(lag);lila.group.position.lerp(desired,Math.min(1,dt*2.5));lila.group.lookAt(lp.x,0,lp.z);
for(let z of zombies){if(!z.alive)continue;let v=lp.clone().sub(z.group.position);let d=v.length();if(d<95){v.y=0;v.normalize();z.group.position.addScaledVector(v,z.speed*dt);z.group.lookAt(lp.x,0,lp.z);if(d<3.1){z.attack-=dt;if(z.attack<=0){player.hp-=7;z.attack=1.1;updateHud();if(player.hp<=0){toast('M B U L TUMBANG — MUAT ULANG HALAMAN');started=false}}}}}
let camTarget=lp.clone().add(new THREE.Vector3(0,2.4,0));let offset=new THREE.Vector3(Math.sin(camYaw)*10,4.5+camPitch*8,Math.cos(camYaw)*10);let wanted=camTarget.clone().add(offset);camera.position.lerp(wanted,Math.min(1,dt*5));camera.lookAt(camTarget);
for(let g of [player.group,lila.group,...zombies.map(z=>z.group)])if(g.userData.mixer)g.userData.mixer.update(dt);
}
function loop(){requestAnimationFrame(loop);let dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera)}loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.querySelector('#loading').style.opacity=0;setTimeout(()=>{document.querySelector('#loading').style.display='none';document.querySelector('#startscreen').style.display='flex'},700);
