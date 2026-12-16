"use client";
import {useEffect,useRef,useState} from "react";
import * as THREE from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
export default function ModelViewer({product,color}){
 const mount=useRef(null),rotationControl=useRef(null),[failed,setFailed]=useState(false),[rotation,setRotation]=useState(0);
 useEffect(()=>{let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{setFailed(true);return}const el=mount.current;if(!el){renderer.dispose();return}
 const scene=new THREE.Scene();scene.background=new THREE.Color("#19191e");const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(4,3,5);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.setSize(el.clientWidth,320);el.appendChild(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.minDistance=3;controls.maxDistance=10;controls.target.set(0,.6,0);controls.update();
 scene.add(new THREE.HemisphereLight(0xfff3dd,0x555566,2));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(3,5,4);scene.add(light);const fill=new THREE.DirectionalLight(0xce222b,1.4);fill.position.set(-4,2,-1);scene.add(fill);
 const group=new THREE.Group();scene.add(group);const mat=new THREE.MeshStandardMaterial({color:({Crimson:"#bc2430",Charcoal:"#35353a",Ivory:"#e7dcc5"})[color]||"#b9a39a",roughness:.55});const accent=new THREE.MeshStandardMaterial({color:"#d7b995",roughness:.45});
 const mesh=(geometry,x,y,z,material=mat)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);group.add(m);return m};
 const cyl=(r1,r2,h,x,y,z,n=32)=>mesh(new THREE.CylinderGeometry(r1,r2,h,n),x,y,z);
 const box=(w,h,d,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),x,y,z);
 switch(product.id){
 case "nova-lamp": {cyl(.65,.8,.16,0,.08,0);const shade=mesh(new THREE.CylinderGeometry(.62,.76,1.65,64),0,.99,0,accent);for(let i=0;i<32;i++){const a=i*Math.PI/16;cyl(.045,.065,1.62,.69*Math.cos(a),1,.69*Math.sin(a),8)}break}
 case "lumi-photo":cyl(.82,.82,.15,0,.07,0);mesh(new THREE.CylinderGeometry(.66,.66,1.55,64),0,.94,0,accent);cyl(.7,.7,.1,0,1.75,0);break;
 case "ember-dragon":for(let i=0;i<11;i++){const t=i*.47,x=Math.sin(t)*.85,z=Math.cos(t)*.72,y=.35+Math.max(0,5-i)*.11;mesh(new THREE.SphereGeometry(.3-i*.012,12,9),x,y,z);mesh(new THREE.ConeGeometry(.12,.36,5),x,y+.29,z)}mesh(new THREE.SphereGeometry(.37,16,12),0,1.1,.72);for(const sign of [-1,1])mesh(new THREE.ConeGeometry(.09,.3,5),sign*.2,1.48,.75);break;
 case "axis-stand":box(1.8,.17,1.2,0,.12,0);for(const x of [-.55,.55]){const m=box(.26,1.3,.3,x,.75,-.18);m.rotation.x=-.28;box(.35,.28,.65,x,.35,.26)}break;
 case "signature-keychain":box(2,.18,.66,0,.35,0);const ring=mesh(new THREE.TorusGeometry(.27,.075,12,32),1.18,.35,0);ring.rotation.x=Math.PI/2;for(let i=0;i<5;i++)box(.18,.07,.35,-.7+i*.31,.48,0);break;
 default:for(const x of [-.65,.65]){const h=x<0?1.3:.8;cyl(.58,.58,.13,x,.07,0,6);for(let j=0;j<6;j++){const a=j*Math.PI/3;const m=box(.58,h,.075,x+.49*Math.cos(a),h/2,.49*Math.sin(a));m.rotation.y=Math.PI/2-a}}}
 group.rotation.y=rotation*Math.PI/180;const render=()=>renderer.render(scene,camera);rotationControl.current=value=>{group.rotation.y=value*Math.PI/180;render()};controls.addEventListener("change",render);render();
 const resize=new ResizeObserver(()=>{if(!el.clientWidth)return;renderer.setSize(el.clientWidth,320);camera.aspect=el.clientWidth/320;camera.updateProjectionMatrix();render()});resize.observe(el);
 return()=>{rotationControl.current=null;resize.disconnect();controls.dispose();scene.traverse(o=>{o.geometry?.dispose()});mat.dispose();accent.dispose();renderer.dispose();renderer.domElement.remove()};
 },[product.id,color]);
 useEffect(()=>{rotationControl.current?.(rotation)},[rotation]);
 return <div className="viewer"><div ref={mount} role="img" aria-label={"Rotatable concept model of "+product.name}>{failed&&<img src={product.image} alt={product.name}/>}</div><label className="field">Rotation <input type="range" min="0" max="360" step="10" value={rotation} onChange={e=>setRotation(Number(e.target.value))}/></label><small className="muted">{failed?"3D rendering is not supported by this device.":"Drag to orbit · scroll to zoom · use the rotation slider. Illustrative geometry, not a manufacturing model."}</small></div>
}
