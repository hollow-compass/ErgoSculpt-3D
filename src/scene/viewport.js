/**
 * Scène Three.js : création du renderer, contrôles caméra, overlay de cotes,
 * vue plein écran et repli sans WebGL.
 */
import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  DirectionalLight,
  GridHelper,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  Sphere,
  Vector3,
  WebGLRenderer,
} from 'three';
import { setGeometryMaterial } from '../geometry/material.js';
import { t } from '../i18n/index.js';
import { fmtLength } from '../i18n/units.js';
import { getTpuDisplayColor } from '../state/selectors.js';
import { scheduleSaveSettings } from '../state/persistence.js';
import { state, viewState } from '../state/store.js';
import { sceneState } from './context.js';

const hooks = {
  rebuild3DModel: () => {},
  syncAssemblyUI: () => {},
};

/** Branche les fonctions de \`src/app.js\` (reconstruction du modèle et synchro UI). */
export function setViewportHooks(next) {
  Object.assign(hooks, next);
}

export function applyThreeTheme(isDark) {
  if (!sceneState.scene) return;
  if (sceneState.hemiLight) {
    sceneState.hemiLight.color.setHex(isDark ? 0xe2e8f0 : 0xffffff);
    sceneState.hemiLight.groundColor.setHex(isDark ? 0x334155 : 0xcbd5e1);
    sceneState.hemiLight.intensity = isDark ? 0.92 : 0.78;
  }
  if (sceneState.rimLight) {
    sceneState.rimLight.color.setHex(isDark ? 0x94a3b8 : 0xe2e8f0);
    sceneState.rimLight.intensity = isDark ? 0.75 : 0.45;
  }
  if (sceneState.shadowPlane && sceneState.shadowPlane.material) {
    sceneState.shadowPlane.material.opacity = isDark ? 0.34 : 0.12;
  }
  if (sceneState.gridHelper) {
    sceneState.scene.remove(sceneState.gridHelper);
    if (sceneState.gridHelper.geometry) sceneState.gridHelper.geometry.dispose();
    if (Array.isArray(sceneState.gridHelper.material)) {
      sceneState.gridHelper.material.forEach((m) => m.dispose());
    } else if (sceneState.gridHelper.material) {
      sceneState.gridHelper.material.dispose();
    }
  }
  sceneState.gridHelper = new GridHelper(
    36,
    36,
    isDark ? 0x64748b : 0x94a3b8,
    isDark ? 0x334155 : 0xcbd5e1
  );
  sceneState.gridHelper.position.y = -4.2;
  sceneState.gridHelper.material.opacity = isDark ? 0.65 : 0.45;
  sceneState.gridHelper.material.transparent = true;
  sceneState.scene.add(sceneState.gridHelper);
}

/**
 * Scène logique, matériaux et groupe d'outils : créés **sans** WebGL, pour que
 * le modèle se règle et s'exporte même quand l'aperçu 3D n'est pas disponible
 * (contexte refusé, pilote absent). `initThree()` se contente d'ajouter le
 * renderer, les lumières et les contrôles par-dessus.
 */
export function ensureModelGraph() {
  if (!sceneState.scene) sceneState.scene = new Scene();
  if (!sceneState.filamentMaterial) {
    sceneState.filamentMaterial = new MeshStandardMaterial({
      color: new Color(state.color),
      roughness: 0.40,
      metalness: 0.06,
      wireframe: state.wireframe
    });
    setGeometryMaterial(sceneState.filamentMaterial);
  }
  if (!sceneState.tpuMaterial) {
    sceneState.tpuMaterial = new MeshStandardMaterial({
      color: new Color(getTpuDisplayColor(state.color)),
      roughness: 0.78,
      metalness: 0.02,
      wireframe: state.wireframe
    });
  }
  if (!sceneState.toolGroup) {
    sceneState.toolGroup = new Group();
    sceneState.scene.add(sceneState.toolGroup);
  }
}

export function initThree() {
  const container = document.getElementById('viewport-container');
  if (!container) return;
  const width = Math.max(2, container.clientWidth || 600);
  const height = Math.max(2, container.clientHeight || 460);

  ensureModelGraph();
  sceneState.cameraTarget = new Vector3(0, -1.2, 0);

  sceneState.camera = new PerspectiveCamera(40, width / height, 0.1, 1000);
  updateCameraPosition();

  sceneState.renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  sceneState.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  sceneState.renderer.setSize(width, height, false);
  sceneState.renderer.domElement.style.position = 'absolute';
  sceneState.renderer.domElement.style.inset = '0';
  sceneState.renderer.domElement.style.width = '100%';
  sceneState.renderer.domElement.style.height = '100%';
  sceneState.renderer.domElement.style.display = 'block';
  sceneState.renderer.domElement.style.zIndex = '0';
  sceneState.renderer.shadowMap.enabled = true;
  sceneState.renderer.shadowMap.type = PCFShadowMap;
  sceneState.renderer.toneMapping = ACESFilmicToneMapping;
  sceneState.renderer.toneMappingExposure = 4;

  container.appendChild(sceneState.renderer.domElement);

  // Studio Lighting
  sceneState.hemiLight = new HemisphereLight(0xffffff, 0xcbd5e1, 0.78);
  sceneState.hemiLight.position.set(0, 30, 0);
  sceneState.scene.add(sceneState.hemiLight);

  const keyLight = new DirectionalLight(0xffffff, 0.9);
  keyLight.position.set(16, 28, 20);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 75;
  const d = 20;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  sceneState.scene.add(keyLight);

  sceneState.rimLight = new DirectionalLight(0xe2e8f0, 0.45);
  sceneState.rimLight.position.set(-16, 10, -14);
  sceneState.scene.add(sceneState.rimLight);

  // Shadow receiver plane
  const planeGeo = new PlaneGeometry(60, 60);
  const planeMat = new ShadowMaterial({ opacity: 0.12 });
  sceneState.shadowPlane = new Mesh(planeGeo, planeMat);
  sceneState.shadowPlane.rotation.x = -Math.PI / 2;
  sceneState.shadowPlane.position.y = -4.19;
  sceneState.shadowPlane.receiveShadow = true;
  sceneState.scene.add(sceneState.shadowPlane);

  // Build Plate Grid + Theme Lighting
  applyThreeTheme(state.theme === 'dark');

  setupViewportControls(sceneState.renderer.domElement);

  window.addEventListener('resize', onWindowResize);
  if (typeof ResizeObserver !== 'undefined') {
    sceneState.viewportResizeObserver = new ResizeObserver(() => {
      onWindowResize();
    });
    sceneState.viewportResizeObserver.observe(container);
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sceneState.isViewportExpanded) {
      toggleViewportExpand(false);
    }
  });

  hooks.rebuild3DModel();
  resetCamera();
  animate();
}

/**
 * WebGL refusé : l'aperçu est remplacé par un message, la scène logique et les
 * matériaux sont créés quand même pour que le réglage et l'export continuent.
 * Les contrôles purement liés à l'aperçu sont désactivés (pas seulement masqués)
 * pour que leur état ne dérive pas.
 */
const VIEWPORT_CONTROL_SELECTOR = [
  '#btn-autorotate',
  '[data-action="resetCamera"]',
  '#btn-expand-3d',
  '#btn-dimensions',
  '#exploded-toggle-group button'
].join(',');

function disableViewportControls() {
  if (typeof document === 'undefined') return;
  for (const el of document.querySelectorAll(VIEWPORT_CONTROL_SELECTOR)) {
    el.disabled = true;
    el.setAttribute('aria-disabled', 'true');
    el.classList.add('disabled:opacity-50', 'disabled:cursor-not-allowed');
    el.title = t('Aperçu 3D indisponible : ces contrôles nécessitent le rendu WebGL.');
  }
}

export function showViewportFallback() {
  sceneState.viewportUnavailable = true;
  // Une vue éclatée n'a plus de sens sans aperçu : on retombe sur la pose assemblée.
  if (state.explodedView) {
    state.explodedView = false;
    hooks.syncAssemblyUI();
    scheduleSaveSettings();
  }
  disableViewportControls();
  const fallback = document.getElementById('viewport-fallback');
  if (fallback) {
    fallback.classList.remove('hidden');
    fallback.classList.add('flex');
  }
}

/**
 * three lève « Error creating WebGL context. » quand le contexte est refusé. Toute
 * autre exception survenue dans `initThree()` est un défaut de l'application et ne
 * doit pas prendre le message du repli WebGL : c'est ce qui a masqué la régression
 * 3.5.7 (exception applicative au démarrage).
 */
export function isWebGLContextError(error) {
  const message = String((error && (error.message || error.name)) || error || '');
  return /webgl|graphics context/i.test(message);
}

/**
 * Expose l'échec pour le contrôle de fumée (`scripts/smoke-bundle.cjs`), qui charge
 * le bundle dans Electron et refuse un aperçu absent pour une autre raison que WebGL.
 */
export function reportPreviewFailure(error) {
  if (typeof window === 'undefined') return;
  window.__ergosculptPreviewError = String((error && (error.stack || error.message)) || error || '');
}

function updateCameraPosition() {
  const sinPhi = Math.sin(sceneState.spherical.phi);
  sceneState.camera.position.x = sceneState.cameraTarget.x + sceneState.spherical.radius * sinPhi * Math.sin(sceneState.spherical.theta);
  sceneState.camera.position.y = sceneState.cameraTarget.y + sceneState.spherical.radius * Math.cos(sceneState.spherical.phi);
  sceneState.camera.position.z = sceneState.cameraTarget.z + sceneState.spherical.radius * sinPhi * Math.cos(sceneState.spherical.theta);
  sceneState.camera.lookAt(sceneState.cameraTarget);
}

function setupViewportControls(domElement) {
  domElement.addEventListener('mousedown', (e) => {
    sceneState.isDragging = true;
    sceneState.prevPointer = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mousemove', (e) => {
    if (!sceneState.isDragging) return;
    const dx = e.clientX - sceneState.prevPointer.x;
    const dy = e.clientY - sceneState.prevPointer.y;
    sceneState.prevPointer = { x: e.clientX, y: e.clientY };

    sceneState.spherical.theta -= dx * 0.008;
    sceneState.spherical.phi = Math.max(0.25, Math.min(Math.PI - 0.25, sceneState.spherical.phi - dy * 0.008));
    updateCameraPosition();
  });

  window.addEventListener('mouseup', () => {
    sceneState.isDragging = false;
  });

  domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    sceneState.spherical.radius = Math.max(9, Math.min(64, sceneState.spherical.radius + e.deltaY * 0.015));
    updateCameraPosition();
  }, { passive: false });

  let initialPinchDist = null;
  domElement.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      sceneState.isDragging = true;
      sceneState.prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      sceneState.isDragging = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      initialPinchDist = Math.hypot(dx, dy);
    }
  }, { passive: true });

  domElement.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1 && sceneState.isDragging) {
      const dx = e.touches[0].clientX - sceneState.prevPointer.x;
      const dy = e.touches[0].clientY - sceneState.prevPointer.y;
      sceneState.prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };

      sceneState.spherical.theta -= dx * 0.009;
      sceneState.spherical.phi = Math.max(0.25, Math.min(Math.PI - 0.25, sceneState.spherical.phi - dy * 0.009));
      updateCameraPosition();
    } else if (e.touches.length === 2 && initialPinchDist) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const delta = initialPinchDist - dist;
      sceneState.spherical.radius = Math.max(9, Math.min(64, sceneState.spherical.radius + delta * 0.04));
      initialPinchDist = dist;
      updateCameraPosition();
    }
  }, { passive: true });

  domElement.addEventListener('touchend', () => {
    sceneState.isDragging = false;
    initialPinchDist = null;
  });
}

export function onWindowResize() {
  const container = document.getElementById('viewport-container');
  if (!container || !sceneState.renderer || !sceneState.camera) return;
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (width < 2 || height < 2) return;
  sceneState.camera.aspect = width / height;
  sceneState.camera.updateProjectionMatrix();
  sceneState.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  sceneState.renderer.setSize(width, height, false);
}

export function syncDimensionsButton() {
  const button = document.getElementById('btn-dimensions');
  if (!button) return;
  button.textContent = viewState.dimensionsVisible ? 'Cotes ✓' : 'Cotes';
  button.setAttribute('aria-pressed', String(viewState.dimensionsVisible));
}

export function toggleDimensions() {
  if (sceneState.viewportUnavailable) return;
  viewState.dimensionsVisible = !viewState.dimensionsVisible;
  syncDimensionsButton();
  updateDimensionsOverlay();
  scheduleSaveSettings();
}

export function updateDimensionsOverlay() {
  if (sceneState.viewportUnavailable) return;
  const svg = document.getElementById('dimensions-overlay');
  const container = document.getElementById('viewport-container');
  if (!svg || !container || !sceneState.camera || !sceneState.toolGroup || !sceneState.dimensionBoundsLocal) return;
  const width = container.clientWidth;
  const height = container.clientHeight;
  const hidden = !viewState.dimensionsVisible || state.explodedView || width < 420 || height < 300;
  svg.classList.toggle('hidden', hidden);
  if (hidden) return;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  sceneState.camera.updateMatrixWorld();

  const box = sceneState.dimensionBoundsLocal;
  const point = (x, y, z) => {
    const p = sceneState.toolGroup.localToWorld(new Vector3(x, y, z)).project(sceneState.camera);
    return { x: (p.x * 0.5 + 0.5) * width, y: (-p.y * 0.5 + 0.5) * height };
  };
  const center3 = box.getCenter(new Vector3());
  const center = point(center3.x, center3.y, center3.z);
  const edges = [
    { axis: 'width', a: point(box.min.x, box.min.y, box.min.z), b: point(box.max.x, box.min.y, box.min.z) },
    { axis: 'depth', a: point(box.max.x, box.min.y, box.min.z), b: point(box.max.x, box.min.y, box.max.z) },
    { axis: 'height', a: point(box.max.x, box.min.y, box.max.z), b: point(box.max.x, box.max.y, box.max.z) },
  ];
  const dims = box.getSize(new Vector3());
  const mmPerLocalUnit = (state.scale / 100) * 18;
  const labels = {
    width: `L ${fmtLength(dims.x * mmPerLocalUnit)}`,
    depth: `P ${fmtLength(dims.z * mmPerLocalUnit)}`,
    height: `H ${fmtLength(dims.y * mmPerLocalUnit)}`,
  };
  for (const edge of edges) {
    const dx = edge.b.x - edge.a.x;
    const dy = edge.b.y - edge.a.y;
    const length = Math.hypot(dx, dy) || 1;
    let nx = -dy / length;
    let ny = dx / length;
    const mx = (edge.a.x + edge.b.x) * 0.5;
    const my = (edge.a.y + edge.b.y) * 0.5;
    if ((mx - center.x) * nx + (my - center.y) * ny < 0) { nx = -nx; ny = -ny; }
    const offset = 16;
    const line = document.getElementById(`dimension-line-${edge.axis}`);
    const label = document.getElementById(`dimension-label-${edge.axis}`);
    line.setAttribute('x1', String(edge.a.x + nx * offset));
    line.setAttribute('y1', String(edge.a.y + ny * offset));
    line.setAttribute('x2', String(edge.b.x + nx * offset));
    line.setAttribute('y2', String(edge.b.y + ny * offset));
    label.textContent = labels[edge.axis];
    label.setAttribute('x', String(mx + nx * (offset + 10)));
    label.setAttribute('y', String(my + ny * (offset + 10)));
  }
}

export function toggleViewportExpand(forceState) {
  if (sceneState.viewportUnavailable) return;
  const next = typeof forceState === 'boolean' ? forceState : !sceneState.isViewportExpanded;
  sceneState.isViewportExpanded = next;

  const col = document.getElementById('studio-viewport-col');
  const card = document.getElementById('viewport-card');
  const backdrop = document.getElementById('viewport-expand-backdrop');
  const btn = document.getElementById('btn-expand-3d');
  const iconExp = document.getElementById('icon-expand-3d');
  const iconComp = document.getElementById('icon-compress-3d');
  const label = document.getElementById('label-expand-3d');

  if (col) {
    col.style.zIndex = sceneState.isViewportExpanded ? '45' : '';
  }
  if (card) {
    card.classList.toggle('viewport-expanded', sceneState.isViewportExpanded);
    card.classList.toggle('flex-1', !sceneState.isViewportExpanded);
    card.classList.toggle('min-h-0', !sceneState.isViewportExpanded);
  }
  if (backdrop) backdrop.classList.toggle('hidden', !sceneState.isViewportExpanded);
  if (btn) btn.setAttribute('aria-pressed', sceneState.isViewportExpanded ? 'true' : 'false');
  if (iconExp) iconExp.classList.toggle('hidden', sceneState.isViewportExpanded);
  if (iconComp) iconComp.classList.toggle('hidden', !sceneState.isViewportExpanded);
  if (label) label.textContent = t(sceneState.isViewportExpanded ? 'Réduire' : 'Agrandir');
  document.body.classList.toggle('overflow-hidden', sceneState.isViewportExpanded);

  requestAnimationFrame(() => {
    onWindowResize();
    if (sceneState.renderer && sceneState.scene && sceneState.camera) sceneState.renderer.render(sceneState.scene, sceneState.camera);
  });
}

function computeFitCameraRadius() {
  if (!sceneState.toolGroup || !sceneState.camera) return 22;
  sceneState.toolGroup.updateMatrixWorld(true);
  const box = new Box3().setFromObject(sceneState.toolGroup);
  if (box.isEmpty()) return 22;
  const sphere = new Sphere();
  box.getBoundingSphere(sphere);
  const vFovRad = MathUtils.degToRad(sceneState.camera.fov);
  const aspect = Math.max(0.4, sceneState.camera.aspect || 1.5);
  const hFovRad = 2 * Math.atan(Math.tan(vFovRad * 0.5) * aspect);
  const minHalfFov = Math.min(vFovRad, hFovRad) * 0.5;
  const fitDist = (sphere.radius / Math.sin(minHalfFov)) * 1.18;
  return Math.max(12, Math.min(54, fitDist));
}

export function fitCameraToScene(resetAngles = false) {
  if (!sceneState.toolGroup || !sceneState.camera) return;
  sceneState.toolGroup.updateMatrixWorld(true);
  const box = new Box3().setFromObject(sceneState.toolGroup);
  if (!box.isEmpty()) {
    const center = new Vector3();
    box.getCenter(center);
    sceneState.cameraTarget.set(0, center.y, 0);
  } else {
    sceneState.cameraTarget.set(0, -1.2, 0);
  }
  if (resetAngles) {
    sceneState.spherical.theta = 0.65;
    sceneState.spherical.phi = 1.05;
    if (sceneState.toolGroup) sceneState.toolGroup.rotation.y = 0;
  }
  sceneState.spherical.radius = computeFitCameraRadius();
  updateCameraPosition();
}

export function resetCamera() {
  if (sceneState.viewportUnavailable) return;
  fitCameraToScene(true);
}

/**
 * ============================================================================
 * RENDER LOOP
 * ============================================================================
 */
function animate() {
  requestAnimationFrame(animate);
  if (state.autoRotate && !sceneState.isDragging && sceneState.toolGroup) {
    sceneState.toolGroup.rotation.y += 0.004;
  }
  if (sceneState.renderer && sceneState.scene && sceneState.camera) {
    sceneState.renderer.render(sceneState.scene, sceneState.camera);
    updateDimensionsOverlay();
  }
}
