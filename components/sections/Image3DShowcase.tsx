"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp, fadeItem, staggerParent, useInViewOnce } from '../animations/motion';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

interface Text3DParams {
  prompt: string;
  shape: string;
  color: string;
  detail: number;
  twist: number;
  wobble: number;
  texture?: string | null;
  warning?: string;
}

export default function Image3DShowcase() {
  const { ref, inView } = useInViewOnce(0.2);
  const [prompt, setPrompt] = useState('A crystalline floating island with waterfalls');
  const [imagePrompt, setImagePrompt] = useState('Nebula sky gradient, vibrant, cinematic');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [params, setParams] = useState<Text3DParams | null>(null);
  const [t3dLoading, setT3dLoading] = useState(false);
  const [textureMode, setTextureMode] = useState<'none' | 'gen'>('gen');
  const [orbit, setOrbit] = useState(true);
  const [physics, setPhysics] = useState(false);
  const [exportFn, setExportFn] = useState<(() => void) | null>(null);

  async function generateImage() {
    if (!imagePrompt.trim()) return;
    setGenLoading(true); setGeneratedImage(null);
    try {
      const res = await fetch('/api/image-generation', { method: 'POST', headers: { 'content-type':'application/json' }, body: JSON.stringify({ prompt: imagePrompt }) });
      const body = await res.json();
      if (res.ok && body?.ok && body.image) setGeneratedImage(body.image);
    } catch {}
    setGenLoading(false);
  }

  async function generate3D() {
    if (!prompt.trim()) return;
    setT3dLoading(true); setParams(null);
    try {
      const chosenTex = textureMode==='gen'? generatedImage : undefined;
      const res = await fetch('/api/text3d', { method: 'POST', headers: { 'content-type':'application/json' }, body: JSON.stringify({ prompt, image: chosenTex }) });
      const body = await res.json();
      if (res.ok && body?.ok) setParams(body);
    } catch {}
    setT3dLoading(false);
  }

  return (
    <section ref={ref} id="image3d" className="py-28 bg-black/70 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-6">
        <motion.h2 variants={fadeInUp} initial="hidden" animate={inView? 'show':'hidden'} className="text-3xl font-bold mb-6 neon-text animate-shimmer-text">Image → 3D Fusion</motion.h2>
        <motion.p variants={fadeInUp} initial="hidden" animate={inView? 'show':'hidden'} className="text-gray-300 text-sm mb-8 max-w-3xl">Generate an image from a text prompt, then map it as a texture onto a procedural 3D object derived from another prompt. This isolates the workflow from other AI demos.</motion.p>
        <motion.div variants={staggerParent(0.08)} initial="hidden" animate={inView? 'show':'hidden'} className="grid md:grid-cols-2 gap-8">
          <motion.div variants={fadeItem} className="space-y-6">
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
              <h3 className="text-sm font-semibold text-gray-100 mb-3 tracking-wide">1. Image Generation</h3>
              <label className="block text-xs font-medium text-gray-300 mb-1">Image Prompt</label>
              <textarea value={imagePrompt} onChange={e=>setImagePrompt(e.target.value)} className="w-full h-28 p-3 rounded bg-transparent border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-xs" />
              <button onClick={generateImage} disabled={genLoading} className="mt-3 px-4 py-2 rounded-md bg-gradient-to-r from-neon-pink to-neon-cyan text-black font-medium hover-elevate text-xs">{genLoading? 'Generating…':'Generate Image'}</button>
              <div className="mt-4 w-full aspect-video rounded-lg bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden">
                {generatedImage ? <img src={generatedImage} alt="generated" className="object-cover w-full h-full" /> : <span className="text-[10px] text-gray-500">No image yet</span>}
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
              <h3 className="text-sm font-semibold text-gray-100 mb-3 tracking-wide">2. 3D Parameters</h3>
              <label className="block text-xs font-medium text-gray-300 mb-1">3D Prompt</label>
              <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full h-24 p-3 rounded bg-transparent border border-white/10 focus:outline-none focus:ring-1 focus:ring-neon-pink text-xs" />
              <div className="mt-3 flex flex-wrap gap-4 text-[10px] text-gray-300 items-center">
                <label className={`flex items-center gap-1 cursor-pointer ${!generatedImage? 'opacity-40 pointer-events-none':''}`}>
                  <input type="radio" name="texMode" value="gen" disabled={!generatedImage} checked={textureMode==='gen'} onChange={()=>setTextureMode('gen')} className="accent-neon-pink" /> Use Generated Image
                </label>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="radio" name="texMode" value="none" checked={textureMode==='none'} onChange={()=>setTextureMode('none')} className="accent-neon-pink" /> No Texture
                </label>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={orbit} onChange={e=>setOrbit(e.target.checked)} className="accent-neon-pink" /> Orbit
                </label>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={physics} onChange={e=>setPhysics(e.target.checked)} className="accent-neon-pink" /> Physics
                </label>
                {params && <button onClick={()=> exportFn && exportFn()} className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 border border-white/10">Export GLB</button>}
              </div>
              <button onClick={generate3D} disabled={t3dLoading} className="mt-4 px-4 py-2 rounded-md bg-gradient-to-r from-neon-pink to-neon-cyan text-black font-medium hover-elevate text-xs">{t3dLoading? 'Creating…':'Create 3D Object'}</button>
              {params && (<div className="mt-3 text-[10px] text-gray-400 font-mono break-words">{JSON.stringify(params)}</div>)}
            </div>
          </motion.div>
          <motion.div variants={fadeItem} className="p-5 rounded-2xl bg-white/5 border border-white/10 relative">
            <h3 className="text-sm font-semibold text-gray-100 mb-3 tracking-wide">3. 3D Preview</h3>
            <Preview3D params={params} imageTex={textureMode==='gen'? generatedImage : null} orbit={orbit} physics={physics} onExportReady={setExportFn} />
            {!params && <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-500 pointer-events-none">No 3D object yet.</div>}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function Preview3D({ params, imageTex, orbit, physics, onExportReady }: { params: Text3DParams | null; imageTex: string | null; orbit: boolean; physics: boolean; onExportReady: (fn: () => void) => void; }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  useEffect(()=>{
    if(!container || !params) return;
    container.innerHTML='';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050505');
    const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(2.6,1.8,2.6);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    const light = new THREE.DirectionalLight(0xffffff, 1.1); light.position.set(3,4,2); scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    let mat: THREE.Material = new THREE.MeshStandardMaterial({ color: params.color, metalness: 0.4, roughness: 0.35 });
    if (imageTex) {
      try {
        const tex = new THREE.TextureLoader().load(imageTex);
        tex.colorSpace = THREE.SRGBColorSpace as any;
        mat = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.2, roughness: 0.6 });
      } catch {}
    }

    let geo: THREE.BufferGeometry;
    switch(params.shape){
      case 'sphere': geo = new THREE.SphereGeometry(1, 48, 32); break;
      case 'torus': geo = new THREE.TorusGeometry(0.9,0.38,32,96); break;
      case 'icosahedron': geo = new THREE.IcosahedronGeometry(1, params.detail || 0); break;
      default: geo = new THREE.BoxGeometry(1,1,1, 8,8,8); break;
    }
    const mesh = new THREE.Mesh(geo, mat); scene.add(mesh);

    let controls: OrbitControls | null = null;
    if (orbit) { controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.dampingFactor = 0.04; }

    let vy = 0; let y = 0; const gravity = 1.2; const restitution = 0.6;
    const clock = new THREE.Clock();
    function animate(){
      if(!params){ requestAnimationFrame(animate); return; }
      const t = clock.getElapsedTime();
      const wobble = params.wobble ?? 0.05;
      mesh.rotation.y += 0.4 * clock.getDelta();
      mesh.rotation.x = t * (0.25 + (params.twist||0)*0.6);
      const s = 1 + Math.sin(t*2)*wobble; mesh.scale.setScalar(s);
      if (physics) {
        const dt = clock.getDelta(); vy -= gravity * dt; y += vy * dt; if (y < -0.6) { y = -0.6; vy = -vy * restitution; } mesh.position.y = y + 0.6;
      }
      controls?.update();
      renderer.render(scene,camera);
      requestAnimationFrame(animate);
    }
    animate();

    const resize = () => { camera.aspect = container.clientWidth / container.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(container.clientWidth, container.clientHeight); };
    window.addEventListener('resize', resize);

    const exporter = new GLTFExporter();
    onExportReady(()=>{
      exporter.parse(scene, (gltf: ArrayBuffer | object) => {
        let blob: Blob;
        if (gltf instanceof ArrayBuffer) blob = new Blob([gltf], { type:'model/gltf-binary' }); else blob = new Blob([JSON.stringify(gltf)], { type:'model/gltf+json' });
        const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'fusion.glb'; a.click(); setTimeout(()=>URL.revokeObjectURL(url), 1500);
      }, { binary: true } as any);
    });

    return ()=>{ window.removeEventListener('resize', resize); controls?.dispose(); renderer.dispose(); };
  }, [container, params, imageTex, orbit, physics, onExportReady]);
  return <div ref={setContainer} className="w-full h-full aspect-square" />;
}
