import React, { useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, getConePoint, getSpherePoint } from '../constants';

interface PhotoProps {
  isUnleashed: boolean;
  index: number;
}

const Polaroid: React.FC<PhotoProps> = ({ isUnleashed, index }) => {
  const meshRef = useRef<THREE.Group>(null);
  const texture = useLoader(THREE.TextureLoader, `https://picsum.photos/id/${index + 10}/300/300`);
  
  const { target, chaos, currentPos, rotationSpeed } = useMemo(() => {
    const y = Math.random() * CONFIG.TREE_HEIGHT;
    // Photos sit slightly deeper in the tree
    const targetPos = getConePoint(CONFIG.TREE_HEIGHT, CONFIG.TREE_RADIUS * 0.7, y);
    const chaosPos = getSpherePoint(CONFIG.CHAOS_RADIUS);
    
    return {
      target: targetPos,
      chaos: chaosPos,
      currentPos: targetPos.clone(),
      rotationSpeed: (Math.random() - 0.5) * 2,
    };
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const lerpFactor = isUnleashed ? 2.0 * delta : 1.0 * delta;
    const dest = isUnleashed ? chaos : target;

    // Position Lerp
    currentPos.lerp(dest, lerpFactor);
    meshRef.current.position.copy(currentPos);

    // LookAt center when in tree mode, tumble in chaos mode
    if (isUnleashed) {
      meshRef.current.rotation.x += rotationSpeed * delta;
      meshRef.current.rotation.y += rotationSpeed * delta;
      meshRef.current.rotation.z += rotationSpeed * delta;
    } else {
        // Smoothly return to looking outwards
        const lookAtTarget = new THREE.Vector3(0, currentPos.y, 0);
        const dummy = new THREE.Object3D();
        dummy.position.copy(currentPos);
        dummy.lookAt(lookAtTarget);
        
        // Quat slerp for rotation smoothness
        meshRef.current.quaternion.slerp(dummy.quaternion, lerpFactor);
    }
  });

  return (
    <group ref={meshRef} scale={0.8}>
      {/* White Border */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.2, 1.4]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      {/* Photo */}
      <mesh position={[0, 0.1, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const PhotoGallery: React.FC<{ isUnleashed: boolean }> = ({ isUnleashed }) => {
  return (
    <group>
      {Array.from({ length: CONFIG.PHOTO_COUNT }).map((_, i) => (
        <Polaroid key={i} index={i} isUnleashed={isUnleashed} />
      ))}
    </group>
  );
};
