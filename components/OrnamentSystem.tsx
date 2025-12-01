import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, COLORS, getConePoint, getSpherePoint } from '../constants';

interface OrnamentSystemProps {
  isUnleashed: boolean;
}

const tempObject = new THREE.Object3D();
const tempVec3 = new THREE.Vector3();

export const OrnamentSystem: React.FC<OrnamentSystemProps> = ({ isUnleashed }) => {
  const baubleMeshRef = useRef<THREE.InstancedMesh>(null);
  const giftMeshRef = useRef<THREE.InstancedMesh>(null);

  // --- BAUBLES DATA ---
  const baubleData = useMemo(() => {
    return Array.from({ length: CONFIG.ORNAMENT_COUNT }).map((_, i) => {
      const y = Math.random() * CONFIG.TREE_HEIGHT;
      // Offset radius slightly to sit on outside of tree
      const target = getConePoint(CONFIG.TREE_HEIGHT, CONFIG.TREE_RADIUS * 0.9, y); 
      const chaos = getSpherePoint(CONFIG.CHAOS_RADIUS * 0.8);
      const scale = 0.2 + Math.random() * 0.3;
      const color = Math.random() > 0.5 ? COLORS.GOLD : COLORS.RICH_RED;
      
      return { id: i, target, chaos, scale, color, currentPos: target.clone() };
    });
  }, []);

  // --- GIFTS DATA ---
  const giftData = useMemo(() => {
    return Array.from({ length: CONFIG.GIFT_COUNT }).map((_, i) => {
      // Gifts sit at the bottom mostly
      const y = Math.random() * 2.0;
      const r = (1 - y/CONFIG.TREE_HEIGHT) * CONFIG.TREE_RADIUS + 0.5 + Math.random();
      const theta = Math.random() * Math.PI * 2;
      
      const target = new THREE.Vector3(r * Math.cos(theta), y - CONFIG.TREE_HEIGHT/2, r * Math.sin(theta));
      const chaos = getSpherePoint(CONFIG.CHAOS_RADIUS);
      const scale = 0.4 + Math.random() * 0.4;
      
      return { id: i, target, chaos, scale, currentPos: target.clone() };
    });
  }, []);

  useLayoutEffect(() => {
    // Initial Color Setting for Baubles
    if (baubleMeshRef.current) {
        baubleData.forEach((data, i) => {
            baubleMeshRef.current!.setColorAt(i, data.color);
        });
        baubleMeshRef.current.instanceColor!.needsUpdate = true;
    }
  }, [baubleData]);

  useFrame((state, delta) => {
    const lerpFactor = isUnleashed ? 3.0 * delta : 1.5 * delta;

    // --- UPDATE BAUBLES ---
    if (baubleMeshRef.current) {
      baubleData.forEach((data, i) => {
        const dest = isUnleashed ? data.chaos : data.target;
        
        // Lerp position
        data.currentPos.lerp(dest, lerpFactor);
        
        // Float effect when unleashed
        if (isUnleashed) {
            data.currentPos.y += Math.sin(state.clock.elapsedTime + data.id) * 0.02;
        }

        tempObject.position.copy(data.currentPos);
        tempObject.scale.setScalar(data.scale);
        
        // Rotation: Spin when chaotic, fixed when tree
        if (isUnleashed) {
             tempObject.rotation.x += delta;
             tempObject.rotation.y += delta;
        } else {
             // Reset rotation smoothly? For now set to identity
             tempObject.rotation.set(0,0,0);
        }
        
        tempObject.updateMatrix();
        baubleMeshRef.current!.setMatrixAt(i, tempObject.matrix);
      });
      baubleMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // --- UPDATE GIFTS ---
    if (giftMeshRef.current) {
        giftData.forEach((data, i) => {
          const dest = isUnleashed ? data.chaos : data.target;
          data.currentPos.lerp(dest, lerpFactor);

          tempObject.position.copy(data.currentPos);
          tempObject.scale.setScalar(data.scale);
          
          if(isUnleashed) {
              tempObject.rotation.x += delta * 0.5;
              tempObject.rotation.z += delta * 0.5;
          } else {
              tempObject.rotation.set(0, data.id, 0); // Random static rotation
          }

          tempObject.updateMatrix();
          giftMeshRef.current!.setMatrixAt(i, tempObject.matrix);
        });
        giftMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* BAUBLES */}
      <instancedMesh
        ref={baubleMeshRef}
        args={[undefined, undefined, CONFIG.ORNAMENT_COUNT]}
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial 
            roughness={0.1} 
            metalness={1.0} 
            envMapIntensity={1.5}
        />
      </instancedMesh>

      {/* GIFTS */}
      <instancedMesh
        ref={giftMeshRef}
        args={[undefined, undefined, CONFIG.GIFT_COUNT]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
            color={COLORS.GOLD} 
            roughness={0.2} 
            metalness={0.8}
            envMapIntensity={2}
        />
      </instancedMesh>
    </group>
  );
};
