import * as THREE from 'three';

export type TreeItemType = 'NEEDLE' | 'ORNAMENT_GOLD' | 'ORNAMENT_RED' | 'GIFT' | 'PHOTO';

export interface ParticleData {
  position: THREE.Vector3; // Current position (managed by physics/lerp)
  targetPosition: THREE.Vector3; // The Tree formation
  chaosPosition: THREE.Vector3; // The Sphere formation
  rotation: THREE.Euler;
  scale: number;
  color: THREE.Color;
  speed: number; // Individual lerp speed variance
  type: TreeItemType;
  id: number;
  url?: string; // For photos
}

export interface InteractiveState {
  active: boolean; // Is mouse held down?
}
