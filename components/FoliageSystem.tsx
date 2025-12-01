import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, COLORS, getConePoint, getSpherePoint } from '../constants';

// Custom Shader for high-performance particle morphing
const VertexShader = `
  uniform float uTime;
  uniform float uProgress; // 0 = Tree, 1 = Chaos
  attribute vec3 aTargetPos;
  attribute vec3 aChaosPos;
  attribute float aRandom;
  
  varying vec3 vColor;
  
  // Cubic Bezier Ease In Out approximation
  float ease(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    float t = ease(clamp(uProgress, 0.0, 1.0));
    
    // Mix positions
    vec3 pos = mix(aTargetPos, aChaosPos, t);
    
    // Add some noise/wind effect when in tree mode
    if (t < 0.1) {
        pos.x += sin(uTime * 2.0 + aTargetPos.y) * 0.05;
        pos.z += cos(uTime * 1.5 + aTargetPos.y) * 0.05;
    }

    // Particle Rotation visual trick (billboarding handles most, but we scale)
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation
    gl_PointSize = (6.0 * aRandom + 2.0) * (20.0 / -mvPosition.z);
    
    // Color logic: Mix Emerald with Gold tips
    float goldMix = smoothstep(0.8, 1.0, aRandom); 
    vColor = mix(vec3(0.0, 0.26, 0.15), vec3(0.83, 0.69, 0.22), goldMix);
  }
`;

const FragmentShader = `
  varying vec3 vColor;
  
  void main() {
    // Circular particle
    vec2 circCoord = 2.0 * gl_PointCoord - 1.0;
    if (dot(circCoord, circCoord) > 1.0) {
      discard;
    }
    gl_FragColor = vec4(vColor, 1.0);
  }
`;

interface FoliageProps {
  isUnleashed: boolean;
}

export const FoliageSystem: React.FC<FoliageProps> = ({ isUnleashed }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  // Generate geometry data once
  const { positions, chaosPositions, randoms } = useMemo(() => {
    const pos = new Float32Array(CONFIG.NEEDLE_COUNT * 3);
    const chaos = new Float32Array(CONFIG.NEEDLE_COUNT * 3);
    const rands = new Float32Array(CONFIG.NEEDLE_COUNT);

    for (let i = 0; i < CONFIG.NEEDLE_COUNT; i++) {
      // Tree Shape (Target)
      const y = Math.random() * CONFIG.TREE_HEIGHT;
      const target = getConePoint(CONFIG.TREE_HEIGHT, CONFIG.TREE_RADIUS, y);
      
      // Chaos Shape
      const sphere = getSpherePoint(CONFIG.CHAOS_RADIUS);

      pos.set([target.x, target.y, target.z], i * 3);
      chaos.set([sphere.x, sphere.y, sphere.z], i * 3);
      rands[i] = Math.random();
    }
    return { positions: pos, chaosPositions: chaos, randoms: rands };
  }, []);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Smooth Lerp for uProgress
      const targetProgress = isUnleashed ? 1.0 : 0.0;
      const current = shaderRef.current.uniforms.uProgress.value;
      
      // Faster explosion, slower reformation
      const speed = isUnleashed ? 3.0 : 1.5; 
      shaderRef.current.uniforms.uProgress.value = THREE.MathUtils.lerp(current, targetProgress, delta * speed);
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-aTargetPos"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aChaosPos"
          count={chaosPositions.length / 3}
          array={chaosPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-position" // Required by three, though we override in shader
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={VertexShader}
        fragmentShader={FragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uProgress: { value: 0 },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
