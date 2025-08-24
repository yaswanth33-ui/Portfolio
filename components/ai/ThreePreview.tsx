"use client";
import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
// @ts-ignore
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface ThreePreviewProps {
  params: any | null;
  textureImage?: string | null;
  orbit?: boolean;
  physics?: boolean;
  className?: string;
}

export const ThreePreview: React.FC<ThreePreviewProps> = ({ params, textureImage, orbit = true, physics = false, className }) => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!container || !params) return;
    container.innerHTML = '';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050505');
    const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(2.6, 1.8, 2.6);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    const light = new THREE.DirectionalLight(0xffffff, 1.1);
    light.position.set(3,4,2);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    const color = params.color || '#8e44ad';
    let mat: THREE.Material = new THREE.MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.35 });
    if (textureImage) {
      try {
        const texLoader = new THREE.TextureLoader();
        const tex = texLoader.load(textureImage);
        // @ts-ignore
        tex.colorSpace = THREE.SRGBColorSpace;
        mat = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.2, roughness: 0.6 });
      } catch {}
    }
    let geo: THREE.BufferGeometry;
    switch(params.shape){
      case 'sphere': geo = new THREE.SphereGeometry(1, 48, 32); break;
      case 'torus': geo = new THREE.TorusGeometry(0.9, 0.38, 32, 96); break;
      case 'icosahedron': geo = new THREE.IcosahedronGeometry(1, params.detail ?? 0); break;
      default: geo = new THREE.BoxGeometry(1,1,1, 8,8,8); break;
    }
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    let controls: OrbitControls | null = null;
    if (orbit) {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true; controls.dampingFactor = 0.04;
    }

    let vy = 0; let y = 0; const gravity = 1.2; const restitution = 0.6;
    const clock = new THREE.Clock();
    function animate(){
      const t = clock.getElapsedTime();
      const wobble = params.wobble ?? 0.05;
      mesh.rotation.y += 0.4 * clock.getDelta();
      mesh.rotation.x = t * (0.25 + (params.twist||0)*0.6);
      const s = 1 + Math.sin(t*2) * wobble; mesh.scale.setScalar(s);
      if (physics){
        const dt = clock.getDelta(); vy -= gravity*dt; y += vy*dt; if(y < -0.6){ y=-0.6; vy = -vy*restitution; } mesh.position.y = y + 0.6;
      }
      controls?.update(); renderer.render(scene,camera); requestAnimationFrame(animate);
    }
    animate();
    const handle = () => { camera.aspect = container.clientWidth / container.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(container.clientWidth, container.clientHeight); };
    window.addEventListener('resize', handle);
    return () => { window.removeEventListener('resize', handle); renderer.dispose(); controls?.dispose(); };
  }, [container, params, textureImage, orbit, physics]);

  return <div ref={setContainer} className={`w-full h-full ${className||''}`} />;
};
