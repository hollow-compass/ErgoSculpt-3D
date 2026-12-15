/**
 * État mutable partagé de la scène Three.js et du graphe modèle.
 */
export const sceneState = {
  scene: undefined,
  camera: undefined,
  renderer: undefined,
  toolGroup: undefined,
  filamentMaterial: undefined,
  tpuMaterial: undefined,
  gridHelper: undefined,
  hemiLight: undefined,
  rimLight: undefined,
  shadowPlane: undefined,
  viewportUnavailable: false,
  viewportResizeObserver: null,
  dimensionBoundsLocal: null,
  isViewportExpanded: false,
  isDragging: false,
  prevPointer: { x: 0, y: 0 },
  spherical: { radius: 22, theta: 0.65, phi: 1.05 },
  cameraTarget: { x: 0, y: -1.2, z: 0 },
  assemblyModeBeforeScrewOnly: null,
  headlessBuild: false,
};
