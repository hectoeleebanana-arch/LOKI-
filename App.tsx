import React, { useState, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera, Loader, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { FoliageSystem } from './components/FoliageSystem';
import { OrnamentSystem } from './components/OrnamentSystem';
import { PhotoGallery } from './components/PhotoGallery';
import { Overlay } from './components/Overlay';

const Rig: React.FC = () => {
  useFrame((state) => {
    // Smooth camera movement based on mouse position (Parallax)
    // x range: -1 to 1 -> multiplied to give horizontal sway
    // y range: -1 to 1 -> multiplied and offset to keep camera slightly above center
    const x = state.pointer.x * 8; 
    const y = state.pointer.y * 4 + 2; 
    
    // Lerp for smooth "luxury" feel
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, x, 0.05);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, y, 0.05);
    
    // Always look at the heart of the tree
    state.camera.lookAt(0, 0, 0);
  });
  return null;
};

const Scene: React.FC<{ isUnleashed: boolean }> = ({ isUnleashed }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 22]} fov={45} />
      
      {/* Custom Camera Rig replacing OrbitControls for hover-based perspective */}
      <Rig />

      {/* Lighting: Luxury Lobby feel */}
      <Environment preset="lobby" />
      <ambientLight intensity={0.2} color="#004225" />
      <pointLight position={[10, 10, 10]} intensity={1} color="#D4AF37" />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#ff0000" />
      <spotLight 
        position={[0, 20, 0]} 
        angle={0.5} 
        penumbra={1} 
        intensity={2} 
        castShadow 
        color="#fff"
      />

      {/* Tree Components - Centered at [0,0,0] for perfect screen alignment */}
      <group position={[0, 0, 0]}>
        <FoliageSystem isUnleashed={isUnleashed} />
        <OrnamentSystem isUnleashed={isUnleashed} />
        <PhotoGallery isUnleashed={isUnleashed} />
        
        {/* Extra Ambient Sparkles */}
        <Sparkles 
          count={500} 
          scale={15} 
          size={4} 
          speed={0.4} 
          opacity={0.5} 
          color="#D4AF37"
        />
      </group>

      {/* Post Processing for the "Golden Glow" */}
      <EffectComposer enableNormalPass={false}>
        <Bloom 
          luminanceThreshold={0.8} 
          mipmapBlur 
          intensity={1.2} 
          radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.6} />
        <Noise opacity={0.05} />
      </EffectComposer>
    </>
  );
};

const App: React.FC = () => {
  const [isUnleashed, setIsUnleashed] = useState(false);

  const handlePointerDown = () => {
    setIsUnleashed(true);
  };

  const handlePointerUp = () => {
    setIsUnleashed(false);
  };

  return (
    <div 
      className="w-full h-screen relative bg-gradient-to-b from-[#001a0f] to-[#000000]"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp} // Safety release
      onPointerCancel={handlePointerUp}
    >
      <Overlay />
      
      <Canvas
        dpr={[1, 2]} // Optimize pixel ratio
        gl={{ 
            antialias: false, // Postprocessing handles AA better typically or bloom hides it
            toneMappingExposure: 1.2
        }}
        shadows
      >
        <Suspense fallback={null}>
          <Scene isUnleashed={isUnleashed} />
        </Suspense>
      </Canvas>
      <Loader />
    </div>
  );
};

export default App;