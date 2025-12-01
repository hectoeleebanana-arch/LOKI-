import * as THREE from 'three';

export const COLORS = {
  EMERALD: new THREE.Color('#004225'),
  GOLD: new THREE.Color('#D4AF37'),
  RICH_RED: new THREE.Color('#800020'), // Burgundy
  SILVER: new THREE.Color('#C0C0C0'),
  WARM_WHITE: new THREE.Color('#FFFDD0'),
};

export const CONFIG = {
  TREE_HEIGHT: 14,
  TREE_RADIUS: 5.5,
  NEEDLE_COUNT: 15000,
  ORNAMENT_COUNT: 150,
  GIFT_COUNT: 40,
  PHOTO_COUNT: 25,
  CHAOS_RADIUS: 25,
};

// Helper to get random point in cone
export const getConePoint = (height: number, radius: number, yPos: number) => {
  const y = yPos;
  const r = (1 - y / height) * radius;
  const theta = Math.random() * Math.PI * 2;
  const x = r * Math.cos(theta);
  const z = r * Math.sin(theta);
  return new THREE.Vector3(x, y - height / 2, z);
};

// Helper to get random point in sphere
export const getSpherePoint = (radius: number) => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius; // Uniform distribution
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
};
