import * as THREE from 'https://esm.sh/three@0.180.0';
const host=document.querySelector('[data-preform-3d]');
if(host&&window.WebGLRenderingContext){
try{
THREE.RectAreaLightUniformsLib?.init?.();\nconst scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(6,4,12);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
renderer.domElement.setAttribute('aria-hidden','true');host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9fff0,0x243b30,2));
function area(w,h,color,intensity,x,y,z){const l=new THREE.RectAreaLight(color,intensity,w,h);l.position.set(x,y,z);l.lookAt(0,0,0);scene.add(l)}
area(4,8,0xffffff,12,-5,4,5);area(2,7,0xb6ffe0,18,5,2,-3);area(3,5,0xffffff,7,0,6,2);
const material=new THREE.MeshPhysicalMaterial({color:0xe5fff5,metalness:0,roughness:.13,transmission:.94,thickness:.35,ior:1.57,transparent:true,opacity:1,depthWrite:false,side:THREE.DoubleSide});
const glass=new THREE.MeshPhysicalMaterial({color:0xc9f8e6,roughness:.18,metalness:.08,transparent:true,opacity:.32,side:THREE.DoubleSide});
const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-5,5,8);scene.add(key);\nconst rim=new THREE.DirectionalLight(0xa6ffe0,4);rim.position.set(5,2,-6);scene.add(rim);\nconst group=new THREE.Group();scene.add(group);
const profile=[[0,0],[.18,.025],[.32,.09],[.43,.2],[.49,.4],[.5,.65],[.5,4.35],[.53,4.48],[.64,4.62],[.68,4.72],[.68,5.48],[.61,5.55],[.51,5.55],[.49,4.75],[.43,4.5],[.42,.65],[.38,.36],[.28,.2],[.12,.15],[0,.14]];
const body=new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),128),material);group.add(body);
for(let i=0;i<6;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.68,.045,12,100),glass);ring.rotation.x=Math.PI/2;ring.position.y=4.78+i*.11;group.add(ring)}
const flange=new THREE.Mesh(new THREE.TorusGeometry(.73,.09,16,100),glass);flange.rotation.x=Math.PI/2;flange.position.y=4.67;group.add(flange);
group.position.y=-2.75;group.rotation.z=.12;
const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
const observer=new ResizeObserver(resize);observer.observe(host);resize();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let frame;
function animate(t){group.rotation.y=reduce?.25:t*.00032;renderer.render(scene,camera);frame=requestAnimationFrame(animate)}animate(0);
host.classList.add('is-ready');host.closest('.hero-figure')?.classList.add('has-3d');
}catch(e){console.warn('3D preform fallback',e)}
}