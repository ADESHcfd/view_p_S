import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildBoundaryConditionGroup,
  buildCaeModelGeometry,
  BuiltCaeMeshData,
} from '../cae/geometryBuilder';
import {
  evaluateDisplacementVector,
  evaluateFieldNormalized,
  FIELD_METADATA,
  scalarFromNormalized,
} from '../cae/physicsData';
import {
  CameraPreset,
  ColorMapId,
  CursorReadout,
  FieldId,
  ModelId,
  NavTool,
  ProbeCallout,
  ProbeMode,
  RenderMode,
  ViewportBgMode,
} from '../cae/types';

export interface CaeViewportHandle {
  setCameraPreset: (preset: CameraPreset) => void;
  fitAll: () => void;
  zoomStep: (factor: number) => void;
  exportPng: () => string | null;
}

export interface OverlayProjectionRefs {
  probeContainer: SVGSVGElement | null;
  csysSvg: SVGSVGElement | null;
}

interface CaeViewport3DProps {
  modelId: ModelId;
  fieldId: FieldId;
  timeNorm: number;
  renderMode: RenderMode;
  colorMap: ColorMapId;
  viewportBg: ViewportBgMode;
  discreteBands: boolean;
  isPerspective: boolean;
  deformScale: number;
  cutaway: boolean;
  showBcs: boolean;
  showContour: boolean;
  showNodeIds: boolean;
  highlightZone: 'none' | 'core' | 'surf' | 'bc';
  navTool: NavTool;
  probeMode: ProbeMode;
  probeArmed: boolean;
  probes: ProbeCallout[];
  onCursorReadout: (readout: CursorReadout) => void;
  onAddProbe: (probe: ProbeCallout) => void;
  onSetPivot?: (engPos: [number, number, number]) => void;
  onFpsUpdate: (fps: number) => void;
  overlayRefs: React.MutableRefObject<OverlayProjectionRefs>;
}

// Module-scope reusable scratch math objects (zero GC in render loop)
const _vec3 = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function getPresetPosition(preset: CameraPreset, dist: number): [number, number, number] {
  switch (preset) {
    case 'FRONT':
      return [0, 0, dist];
    case 'RIGHT':
      return [dist, 0, 0];
    case 'TOP':
      return [0.001, dist, 0.001];
    case 'BOTTOM':
      return [0.001, -dist, 0.001];
    case 'ISO':
    default: {
      const d = dist / Math.sqrt(3);
      return [d * 1.08, d * 0.72, d * 1.08];
    }
  }
}

export const CaeViewport3D = forwardRef<CaeViewportHandle, CaeViewport3DProps>(
  function CaeViewport3D(props, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [webglError, setWebglError] = useState<string | null>(null);

    // Store latest props in ref so WebGL lifecycle never tears down on UI updates
    const propsRef = useRef(props);
    propsRef.current = props;

    // Runtime handles ref
    const runtimeRef = useRef<{
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
      perspCamera: THREE.PerspectiveCamera;
      orthoCamera: THREE.OrthographicCamera;
      activeCamera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
      controls: OrbitControls;
      solidMesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
      wireLines: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
      featureLines: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
      bcAssets: ReturnType<typeof buildBoundaryConditionGroup>;
      builtData: BuiltCaeMeshData;
      isSoftwareGl: boolean;
      requestRender: () => void;
      transitionActive: boolean;
      syncGeometry: () => void;
      syncScalars: () => void;
      syncUniformsAndModes: () => void;
      syncCameraProjection: (isPersp: boolean) => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      setCameraPreset(preset: CameraPreset) {
        const rt = runtimeRef.current;
        if (!rt) return;
        const dist = rt.activeCamera.position.distanceTo(rt.controls.target) || 4.1;
        const [gx, gy, gz] = getPresetPosition(preset, Math.max(3.4, dist));
        _camGoalTarget.set(0, 0, 0);
        _camGoalPos.set(gx, gy, gz);
        rt.transitionActive = true;
        rt.requestRender();
      },
      fitAll() {
        const rt = runtimeRef.current;
        if (!rt) return;
        const [gx, gy, gz] = getPresetPosition('ISO', 4.15);
        _camGoalTarget.set(0, 0, 0);
        _camGoalPos.set(gx, gy, gz);
        if (!propsRef.current.isPerspective) {
          rt.orthoCamera.zoom = 1;
          rt.orthoCamera.updateProjectionMatrix();
        }
        rt.transitionActive = true;
        rt.requestRender();
      },
      zoomStep(factor: number) {
        const rt = runtimeRef.current;
        if (!rt) return;
        if (rt.activeCamera === rt.perspCamera) {
          _vec3.copy(rt.perspCamera.position).sub(rt.controls.target);
          _vec3.multiplyScalar(factor);
          if (_vec3.length() > 1.3 && _vec3.length() < 16) {
            rt.perspCamera.position.copy(rt.controls.target).add(_vec3);
          }
        } else {
          rt.orthoCamera.zoom = THREE.MathUtils.clamp(
            rt.orthoCamera.zoom / factor,
            0.3,
            5.0
          );
          rt.orthoCamera.updateProjectionMatrix();
        }
        rt.controls.update();
        rt.requestRender();
      },
      exportPng() {
        const rt = runtimeRef.current;
        if (!rt) return null;
        rt.renderer.render(rt.scene, rt.activeCamera);
        return rt.renderer.domElement.toDataURL('image/png');
      },
    }));

    // Main WebGL initialization (runs once)
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      // Software WebGL guard
      const isSoftwareGl = (() => {
        try {
          const probeCanvas = document.createElement('canvas');
          const gl = probeCanvas.getContext('webgl2');
          if (!gl) return true;
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param));
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return true;
        }
      })();

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        });
      } catch (err) {
        setWebglError(
          err instanceof Error ? err.message : 'WebGL2 context unavailable'
        );
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
      );
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor(0x0d1017, 1);

      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      renderer.setSize(width, height);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const bgCanvas = document.createElement('canvas');
      bgCanvas.width = 2;
      bgCanvas.height = 128;
      const bgCtx = bgCanvas.getContext('2d');
      const bgTex = new THREE.CanvasTexture(bgCanvas);
      bgTex.colorSpace = THREE.SRGBColorSpace;
      const solidBgColor = new THREE.Color(0x1e2024);
      const fogObj = new THREE.FogExp2(0x28303b, 0.018);
      scene.fog = fogObj;

      // Studio environment reflections
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();

      // Cameras (Perspective & Orthographic)
      const aspect = width / height;
      const perspCamera = new THREE.PerspectiveCamera(36, aspect, 0.1, 100);
      const [ix, iy, iz] = getPresetPosition('ISO', 4.15);
      perspCamera.position.set(ix, iy, iz);

      const frustumHalf = 1.65;
      const orthoCamera = new THREE.OrthographicCamera(
        -frustumHalf * aspect,
        frustumHalf * aspect,
        frustumHalf,
        -frustumHalf,
        0.1,
        100
      );
      orthoCamera.position.set(ix, iy, iz);

      let activeCamera: THREE.PerspectiveCamera | THREE.OrthographicCamera =
        propsRef.current.isPerspective ? perspCamera : orthoCamera;

      // OrbitControls
      const controls = new OrbitControls(activeCamera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.minDistance = 1.6;
      controls.maxDistance = 12;
      controls.target.set(0, 0, 0);
      controls.update();

      // 3-Point Workstation Lighting Rig
      const hemiLight = new THREE.HemisphereLight(0xd8e4ff, 0x1a1f2b, 0.9);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff4e8, 1.55);
      keyLight.position.set(3.5, 4.8, 3.2);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.left = -2.2;
        keyLight.shadow.camera.right = 2.2;
        keyLight.shadow.camera.top = 2.2;
        keyLight.shadow.camera.bottom = -2.2;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x8ea3b8, 0.55);
      rimLight.position.set(-3.2, 2.0, -3.5);
      scene.add(rimLight);

      // Subtle reference floor grids (dark vs light background contrast)
      const gridHelper = new THREE.GridHelper(5.0, 20, 0x454a54, 0x2e3239);
      gridHelper.position.y = -1.32;
      const gridMat = gridHelper.material as THREE.Material;
      gridMat.transparent = true;
      gridMat.opacity = 0.55;
      scene.add(gridHelper);

      const lightGridHelper = new THREE.GridHelper(5.0, 20, 0x8e96a3, 0xb6bcc7);
      lightGridHelper.position.y = -1.32;
      const lightGridMat = lightGridHelper.material as THREE.Material;
      lightGridMat.transparent = true;
      lightGridMat.opacity = 0.65;
      lightGridHelper.visible = false;
      scene.add(lightGridHelper);

      let activeBgMode: ViewportBgMode | null = null;
      const applyViewportBg = (mode: ViewportBgMode) => {
        if (activeBgMode === mode) return;
        activeBgMode = mode;
        if (
          mode === 'gradient-steel' ||
          mode === 'gradient-graphite' ||
          mode === 'gradient-light'
        ) {
          if (bgCtx) {
            const grad = bgCtx.createLinearGradient(0, 0, 0, 128);
            if (mode === 'gradient-steel') {
              grad.addColorStop(0, '#495a6e');
              grad.addColorStop(0.52, '#2d3540');
              grad.addColorStop(1, '#1b1f25');
              fogObj.color.setHex(0x28303b);
            } else if (mode === 'gradient-light') {
              grad.addColorStop(0, '#eef3f9');
              grad.addColorStop(0.55, '#dce3ec');
              grad.addColorStop(1, '#c6d0dc');
              fogObj.color.setHex(0xdce3ec);
            } else {
              grad.addColorStop(0, '#454850');
              grad.addColorStop(0.52, '#2b2e33');
              grad.addColorStop(1, '#181a1d');
              fogObj.color.setHex(0x25282c);
            }
            bgCtx.fillStyle = grad;
            bgCtx.fillRect(0, 0, 2, 128);
          }
          bgTex.needsUpdate = true;
          scene.background = bgTex;
          const isLight = mode === 'gradient-light';
          gridHelper.visible = !isLight;
          lightGridHelper.visible = isLight;
        } else {
          const hex =
            mode === 'solid-light'
              ? 0xd6dce3
              : mode === 'solid-slate'
              ? 0x353942
              : 0x1c1e22;
          solidBgColor.setHex(hex);
          scene.background = solidBgColor;
          fogObj.color.setHex(hex);
          const isLight = mode === 'solid-light';
          gridHelper.visible = !isLight;
          lightGridHelper.visible = isLight;
        }
      };
      applyViewportBg(propsRef.current.viewportBg);

      // Build initial geometry & BC glyphs
      let currentModelId = propsRef.current.modelId;
      let currentCutaway = propsRef.current.cutaway;
      let builtData = buildCaeModelGeometry(currentModelId, currentCutaway);
      builtData.updateScalarsAndDisp(
        propsRef.current.fieldId,
        propsRef.current.timeNorm,
        currentModelId
      );

      // Custom shader uniforms shared across solid + wireframe
      const shaderUniforms = {
        uShowContour: { value: propsRef.current.showContour ? 1.0 : 0.0 },
        uDiscreteBands: { value: propsRef.current.discreteBands ? 9.0 : 0.0 },
        uColorMap: { value: 0 },
        uDeformScale: { value: 0.0 },
        uHiddenMode: { value: 0.0 },
        uHighlightZone: { value: 0.0 },
      };

      const solidMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.18,
        roughness: 0.42,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });

      solidMaterial.customProgramCacheKey = () => 'cae-solid-contour-v1';
      solidMaterial.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, shaderUniforms);

        shader.vertexShader =
          `
          attribute float aScalar;
          attribute vec3 aDisp;
          attribute float aZone;
          varying float vScalar;
          varying float vZone;
          uniform float uDeformScale;
          ` +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `
            #include <begin_vertex>
            transformed += aDisp * uDeformScale;
            vScalar = aScalar;
            vZone = aZone;
            `
          );

        shader.fragmentShader =
          `
          varying float vScalar;
          varying float vZone;
          uniform float uShowContour;
          uniform float uDiscreteBands;
          uniform int uColorMap;
          uniform float uHiddenMode;
          uniform float uHighlightZone;

          vec3 caeRainbow(float t) {
            vec3 cols[9];
            cols[0] = vec3(0.137, 0.278, 0.541); // #23478a
            cols[1] = vec3(0.204, 0.416, 0.651); // #346aa6
            cols[2] = vec3(0.247, 0.561, 0.612); // #3f8f9c
            cols[3] = vec3(0.298, 0.612, 0.471); // #4c9c78
            cols[4] = vec3(0.459, 0.639, 0.322); // #75a352
            cols[5] = vec3(0.710, 0.651, 0.259); // #b5a642
            cols[6] = vec3(0.788, 0.522, 0.212); // #c98536
            cols[7] = vec3(0.769, 0.365, 0.192); // #c45d31
            cols[8] = vec3(0.678, 0.220, 0.220); // #ad3838
            float scaled = clamp(t, 0.0, 0.9999) * 8.0;
            int idx = int(floor(scaled));
            float frac = fract(scaled);
            if (uDiscreteBands > 0.5) {
              int bIdx = int(clamp(floor(clamp(t, 0.0, 0.9999) * 9.0), 0.0, 8.0));
              for (int i = 0; i < 9; i++) {
                if (i == bIdx) return pow(cols[i], vec3(2.2));
              }
            }
            vec3 cA = cols[0];
            vec3 cB = cols[8];
            for (int i = 0; i < 8; i++) {
              if (i == idx) {
                cA = cols[i];
                cB = cols[i + 1];
              }
            }
            return pow(mix(cA, cB, frac), vec3(2.2));
          }

          vec3 caeViridis(float t) {
            vec3 cols[9];
            cols[0] = vec3(0.220, 0.165, 0.329);
            cols[1] = vec3(0.227, 0.255, 0.400);
            cols[2] = vec3(0.224, 0.333, 0.431);
            cols[3] = vec3(0.220, 0.412, 0.439);
            cols[4] = vec3(0.239, 0.486, 0.427);
            cols[5] = vec3(0.322, 0.561, 0.400);
            cols[6] = vec3(0.455, 0.631, 0.341);
            cols[7] = vec3(0.620, 0.702, 0.286);
            cols[8] = vec3(0.788, 0.749, 0.294);
            float s = clamp(t, 0.0, 0.9999);
            if (uDiscreteBands > 0.5) {
              int bIdx = int(clamp(floor(s * 9.0), 0.0, 8.0));
              for (int i = 0; i < 9; i++) {
                if (i == bIdx) return pow(cols[i], vec3(2.2));
              }
            }
            float scaled = s * 8.0;
            int idx = int(floor(scaled));
            vec3 cA = cols[0];
            vec3 cB = cols[8];
            for (int i = 0; i < 8; i++) {
              if (i == idx) { cA = cols[i]; cB = cols[i + 1]; }
            }
            return pow(mix(cA, cB, fract(scaled)), vec3(2.2));
          }

          vec3 caeInferno(float t) {
            vec3 cols[9];
            cols[0] = vec3(0.141, 0.078, 0.212);
            cols[1] = vec3(0.255, 0.114, 0.278);
            cols[2] = vec3(0.369, 0.153, 0.310);
            cols[3] = vec3(0.490, 0.196, 0.302);
            cols[4] = vec3(0.612, 0.259, 0.259);
            cols[5] = vec3(0.710, 0.373, 0.220);
            cols[6] = vec3(0.769, 0.529, 0.231);
            cols[7] = vec3(0.812, 0.690, 0.333);
            cols[8] = vec3(0.851, 0.812, 0.510);
            float s = clamp(t, 0.0, 0.9999);
            if (uDiscreteBands > 0.5) {
              int bIdx = int(clamp(floor(s * 9.0), 0.0, 8.0));
              for (int i = 0; i < 9; i++) {
                if (i == bIdx) return pow(cols[i], vec3(2.2));
              }
            }
            float scaled = s * 8.0;
            int idx = int(floor(scaled));
            vec3 cA = cols[0];
            vec3 cB = cols[8];
            for (int i = 0; i < 8; i++) {
              if (i == idx) { cA = cols[i]; cB = cols[i + 1]; }
            }
            return pow(mix(cA, cB, fract(scaled)), vec3(2.2));
          }
          ` +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            `
            #include <color_fragment>
            if (uHiddenMode > 0.5) {
              diffuseColor.rgb = vec3(0.03, 0.032, 0.038);
            } else if (uShowContour > 0.5) {
              vec3 mapped = uColorMap == 1 ? caeViridis(vScalar) : (uColorMap == 2 ? caeInferno(vScalar) : caeRainbow(vScalar));
              diffuseColor.rgb = mapped;
            } else {
              // Machined Inconel steel
              diffuseColor.rgb = pow(vec3(0.47, 0.49, 0.52), vec3(2.2));
            }
            if (uHighlightZone > 0.5 && abs(vZone - uHighlightZone) < 0.25) {
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.65, 0.72), 0.35);
            }
            `
          );
      };

      const solidMesh = new THREE.Mesh(builtData.solidGeometry, solidMaterial);
      solidMesh.castShadow = !isSoftwareGl;
      solidMesh.receiveShadow = !isSoftwareGl;
      scene.add(solidMesh);

      // Hex8 Quad Wireframe Material (deforms in lockstep via aDisp)
      const wireMaterial = new THREE.LineBasicMaterial({
        color: 0x101319,
        transparent: true,
        opacity: 0.62,
      });
      wireMaterial.customProgramCacheKey = () => 'cae-wire-disp-v1';
      wireMaterial.onBeforeCompile = (shader) => {
        shader.uniforms.uDeformScale = shaderUniforms.uDeformScale;
        shader.vertexShader =
          `
          attribute vec3 aDisp;
          uniform float uDeformScale;
          ` +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `
            #include <begin_vertex>
            transformed += aDisp * uDeformScale;
            `
          );
      };

      const wireLines = new THREE.LineSegments(
        builtData.quadWireGeometry,
        wireMaterial
      );
      scene.add(wireLines);

      // Feature Edges for Hidden Lines mode
      const featureEdgeMat = new THREE.LineBasicMaterial({
        color: 0x8a9eb3,
        transparent: true,
        opacity: 0.85,
      });
      const featureLines = new THREE.LineSegments(
        builtData.featureEdgesGeometry,
        featureEdgeMat
      );
      featureLines.visible = false;
      scene.add(featureLines);

      // Boundary Condition Glyphs
      let bcAssets = buildBoundaryConditionGroup(currentModelId);
      scene.add(bcAssets.group);

      // Pre-warm shaders on GPU devices
      if (!isSoftwareGl) {
        renderer.compile(scene, activeCamera);
      }

      // Live DOM/SVG projection updater (zero React re-renders during orbit!)
      const updateProjectedOverlays = () => {
        const refs = propsRef.current.overlayRefs.current;
        const rect = renderer.domElement.getBoundingClientRect();
        const w = rect.width;
        const h = rect.height;

        // 1. Update Probe Callout SVG positions
        const svg = refs.probeContainer;
        if (svg && w > 0 && h > 0) {
          const dScale =
            propsRef.current.deformScale <= 1.001
              ? 0
              : propsRef.current.deformScale * 0.25;

          // Update Symmetry Axis label anchor
          const axisGroup = svg.getElementById('cae-axis-callout');
          if (axisGroup) {
            _vec3.set(0, 1.48, 0).project(activeCamera);
            const sx = ((_vec3.x + 1) / 2) * w;
            const sy = ((-_vec3.y + 1) / 2) * h;
            _vec3B.set(0, 1.2, 0).project(activeCamera);
            const bx = ((_vec3B.x + 1) / 2) * w;
            const by = ((-_vec3B.y + 1) / 2) * h;

            const lineEl = axisGroup.querySelector('line');
            const rectEl = axisGroup.querySelector('rect');
            const textEl = axisGroup.querySelector('text');
            if (lineEl && rectEl && textEl) {
              lineEl.setAttribute('x1', sx.toFixed(1));
              lineEl.setAttribute('y1', (sy - 14).toFixed(1));
              lineEl.setAttribute('x2', bx.toFixed(1));
              lineEl.setAttribute('y2', by.toFixed(1));
              rectEl.setAttribute('x', (sx - 66).toFixed(1));
              rectEl.setAttribute('y', (sy - 26).toFixed(1));
              textEl.setAttribute('x', sx.toFixed(1));
              textEl.setAttribute('y', (sy - 15).toFixed(1));
            }
          }

          // Update each probe callout
          for (const probe of propsRef.current.probes) {
            const g = svg.getElementById(probe.id);
            if (!g) continue;

            const [wx, wy, wz] = probe.worldPos;
            const [dx, dy, dz] = evaluateDisplacementVector(
              wx,
              wy,
              wz,
              propsRef.current.timeNorm,
              propsRef.current.modelId
            );
            _vec3
              .set(wx + dx * dScale, wy + dy * dScale, wz + dz * dScale)
              .project(activeCamera);

            if (_vec3.z > 1) {
              g.setAttribute('opacity', '0');
              continue;
            }
            g.setAttribute('opacity', '1');

            const px = ((_vec3.x + 1) / 2) * w;
            const py = ((-_vec3.y + 1) / 2) * h;

            const ox = probe.offsetX ?? (px > w * 0.5 ? 95 : -245);
            const oy = probe.offsetY ?? -46;
            const boxW = probe.kind === 'bc' ? 186 : probe.detail ? 268 : 232;
            const boxH = probe.detail ? 38 : probe.kind === 'bc' ? 20 : 32;

            // Clamp box inside viewport margins
            const boxX = THREE.MathUtils.clamp(
              px + ox,
              12,
              Math.max(12, w - boxW - 190)
            );
            const boxY = THREE.MathUtils.clamp(
              py + oy,
              60,
              Math.max(60, h - boxH - 46)
            );

            const elbowX =
              boxX > px ? px + Math.min(38, (boxX - px) * 0.45) : px - Math.min(38, (px - (boxX + boxW)) * 0.45);
            const lineTargetX = boxX > px ? boxX : boxX + boxW;
            const lineTargetY = boxY + boxH * 0.5;

            const dot = g.querySelector('circle');
            const poly = g.querySelector('polyline');
            const box = g.querySelector('rect');
            const texts = g.querySelectorAll('text');

            if (dot) {
              dot.setAttribute('cx', px.toFixed(1));
              dot.setAttribute('cy', py.toFixed(1));
            }
            if (poly) {
              poly.setAttribute(
                'points',
                `${px.toFixed(1)},${py.toFixed(1)} ${elbowX.toFixed(
                  1
                )},${lineTargetY.toFixed(1)} ${lineTargetX.toFixed(
                  1
                )},${lineTargetY.toFixed(1)}`
              );
            }
            if (box) {
              box.setAttribute('x', boxX.toFixed(1));
              box.setAttribute('y', boxY.toFixed(1));
              box.setAttribute('width', String(boxW));
              box.setAttribute('height', String(boxH));
            }
            if (texts.length > 0) {
              texts[0].setAttribute('x', (boxX + 7).toFixed(1));
              texts[0].setAttribute('y', (boxY + 13).toFixed(1));
            }
            if (texts.length > 1) {
              texts[1].setAttribute('x', (boxX + 7).toFixed(1));
              texts[1].setAttribute('y', (boxY + 24).toFixed(1));
            }
            if (texts.length > 2) {
              texts[2].setAttribute('x', (boxX + 7).toFixed(1));
              texts[2].setAttribute('y', (boxY + 33).toFixed(1));
            }
          }
        }

        // 2. Update Global CSYS Triad SVG
        const csys = refs.csysSvg;
        if (csys) {
          _mat4.extractRotation(activeCamera.matrixWorldInverse);
          const cx = 34;
          const cy = 36;
          const len = 24;

          const projectAxis = (
            ax: number,
            ay: number,
            az: number,
            groupId: string
          ) => {
            _vec3.set(ax, ay, az).applyMatrix4(_mat4);
            const tx = cx + _vec3.x * len;
            const ty = cy - _vec3.y * len;
            const g = csys.getElementById(groupId);
            if (!g) return;
            const l = g.querySelector('line');
            const label = g.querySelector('text');
            if (l) {
              l.setAttribute('x1', String(cx));
              l.setAttribute('y1', String(cy));
              l.setAttribute('x2', tx.toFixed(1));
              l.setAttribute('y2', ty.toFixed(1));
            }
            if (label) {
              const lx = cx + _vec3.x * (len + 8);
              const ly = cy - _vec3.y * (len + 8) + 3;
              label.setAttribute('x', lx.toFixed(1));
              label.setAttribute('y', ly.toFixed(1));
            }
          };

          // Engineering X -> Three +X, Engineering Y -> Three +Z, Engineering Z -> Three +Y
          projectAxis(1, 0, 0, 'csys-x');
          projectAxis(0, 0, 1, 'csys-y');
          projectAxis(0, 1, 0, 'csys-z');
        }
      };

      // Coalesced render-on-demand + software-WebGL afterDraw pacing
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let transitionActive = false;
      let lastClockMs = performance.now();
      let fpsFrames = 0;
      let fpsTimer = performance.now();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      const requestRender = () => {
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
          renderDirty = false;
          const now = performance.now();
          const dt = Math.min(0.05, (now - lastClockMs) / 1000);
          lastClockMs = now;

          // Smooth camera preset transition
          if (rtObj.transitionActive) {
            const lambda = 10;
            activeCamera.position.x = THREE.MathUtils.damp(
              activeCamera.position.x,
              _camGoalPos.x,
              lambda,
              dt
            );
            activeCamera.position.y = THREE.MathUtils.damp(
              activeCamera.position.y,
              _camGoalPos.y,
              lambda,
              dt
            );
            activeCamera.position.z = THREE.MathUtils.damp(
              activeCamera.position.z,
              _camGoalPos.z,
              lambda,
              dt
            );
            controls.target.x = THREE.MathUtils.damp(
              controls.target.x,
              _camGoalTarget.x,
              lambda,
              dt
            );
            controls.target.y = THREE.MathUtils.damp(
              controls.target.y,
              _camGoalTarget.y,
              lambda,
              dt
            );
            controls.target.z = THREE.MathUtils.damp(
              controls.target.z,
              _camGoalTarget.z,
              lambda,
              dt
            );
            if (
              activeCamera.position.distanceToSquared(_camGoalPos) < 0.0004 &&
              controls.target.distanceToSquared(_camGoalTarget) < 0.0004
            ) {
              activeCamera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              rtObj.transitionActive = false;
            } else {
              renderDirty = true;
            }
          }

          const dampedMoving = controls.update();
          if (dampedMoving && controls.enableDamping) {
            renderDirty = true;
          }

          renderer.render(scene, activeCamera);
          updateProjectedOverlays();

          fpsFrames++;
          if (now - fpsTimer >= 600) {
            const fps = Math.min(60, (fpsFrames * 1000) / (now - fpsTimer));
            propsRef.current.onFpsUpdate(isSoftwareGl ? Math.min(fps, 12.5) : 60.0);
            fpsFrames = 0;
            fpsTimer = now;
          }

          const done = () => {
            renderBusy = false;
            if (renderDirty) requestRender();
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      };

      // Cancel camera preset transitions on manual user control
      controls.addEventListener('start', () => {
        rtObj.transitionActive = false;
      });
      controls.addEventListener('change', () => {
        requestRender();
      });

      // Sync helpers
      const syncGeometry = () => {
        const nextModel = propsRef.current.modelId;
        const nextCut = propsRef.current.cutaway;
        if (nextModel === currentModelId && nextCut === currentCutaway) return;

        currentModelId = nextModel;
        currentCutaway = nextCut;

        const oldBuilt = builtData;
        builtData = buildCaeModelGeometry(nextModel, nextCut);
        builtData.updateScalarsAndDisp(
          propsRef.current.fieldId,
          propsRef.current.timeNorm,
          nextModel
        );

        solidMesh.geometry = builtData.solidGeometry;
        wireLines.geometry = builtData.quadWireGeometry;
        featureLines.geometry = builtData.featureEdgesGeometry;

        oldBuilt.solidGeometry.dispose();
        oldBuilt.quadWireGeometry.dispose();
        oldBuilt.featureEdgesGeometry.dispose();

        // Rebuild BCs if model changed
        scene.remove(bcAssets.group);
        bcAssets.dispose();
        bcAssets = buildBoundaryConditionGroup(nextModel);
        scene.add(bcAssets.group);
        rtObj.bcAssets = bcAssets;
        rtObj.builtData = builtData;
        requestRender();
      };

      const syncScalars = () => {
        builtData.updateScalarsAndDisp(
          propsRef.current.fieldId,
          propsRef.current.timeNorm,
          propsRef.current.modelId
        );
        requestRender();
      };

      const syncUniformsAndModes = () => {
        const p = propsRef.current;
        shaderUniforms.uShowContour.value = p.showContour ? 1.0 : 0.0;
        shaderUniforms.uDiscreteBands.value = p.discreteBands ? 9.0 : 0.0;
        shaderUniforms.uColorMap.value =
          p.colorMap === 'viridis' ? 1 : p.colorMap === 'inferno' ? 2 : 0;
        shaderUniforms.uDeformScale.value =
          p.deformScale <= 1.001 ? 0.0 : p.deformScale * 0.25;
        shaderUniforms.uHiddenMode.value = p.renderMode === 'hidden' ? 1.0 : 0.0;
        shaderUniforms.uHighlightZone.value =
          p.highlightZone === 'surf'
            ? 1.0
            : p.highlightZone === 'bc'
            ? 2.0
            : p.highlightZone === 'core'
            ? 3.0
            : 0.0;

        if (p.renderMode === 'wireframe') {
          solidMesh.visible = false;
          wireLines.visible = true;
          wireMaterial.color.setHex(0x8a9eb3);
          wireMaterial.opacity = 0.82;
          featureLines.visible = false;
        } else if (p.renderMode === 'hidden') {
          solidMesh.visible = true;
          wireLines.visible = false;
          featureLines.visible = true;
        } else if (p.renderMode === 'shaded-edges') {
          solidMesh.visible = true;
          wireLines.visible = true;
          wireMaterial.color.setHex(0x101319);
          wireMaterial.opacity = 0.58;
          featureLines.visible = false;
        } else {
          // shaded-smooth
          solidMesh.visible = true;
          wireLines.visible = false;
          featureLines.visible = false;
        }

        applyViewportBg(p.viewportBg);
        bcAssets.group.visible = p.showBcs;
        // Update nav tool mouse buttons
        if (p.navTool === 'pan') {
          controls.mouseButtons.LEFT = THREE.MOUSE.PAN;
        } else {
          controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
        }
        controls.mouseButtons.MIDDLE = THREE.MOUSE.PAN;
        controls.mouseButtons.RIGHT = THREE.MOUSE.PAN;

        requestRender();
      };

      const syncCameraProjection = (isPersp: boolean) => {
        const nextCam = isPersp ? perspCamera : orthoCamera;
        if (nextCam === activeCamera) return;
        nextCam.position.copy(activeCamera.position);
        nextCam.quaternion.copy(activeCamera.quaternion);
        if (!isPersp) {
          const dist = activeCamera.position.distanceTo(controls.target);
          orthoCamera.zoom = THREE.MathUtils.clamp(4.15 / Math.max(1, dist), 0.4, 4.0);
          orthoCamera.updateProjectionMatrix();
        }
        activeCamera = nextCam;
        rtObj.activeCamera = activeCamera;
        controls.object = activeCamera;
        controls.update();
        requestRender();
      };

      const rtObj = {
        renderer,
        scene,
        perspCamera,
        orthoCamera,
        activeCamera,
        controls,
        solidMesh,
        wireLines,
        featureLines,
        bcAssets,
        builtData,
        isSoftwareGl,
        requestRender,
        transitionActive,
        syncGeometry,
        syncScalars,
        syncUniformsAndModes,
        syncCameraProjection,
      };
      runtimeRef.current = rtObj;

      // Raycasting for live coordinates & interactive probe placement
      const raycaster = new THREE.Raycaster();
      const pointerNdc = new THREE.Vector2();
      let lastMoveTs = 0;
      let downPos = { x: 0, y: 0 };

      const getHit = (e: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, activeCamera);
        const hits = raycaster.intersectObject(solidMesh, false);
        return hits.length > 0 ? hits[0] : null;
      };

      const onPointerMove = (e: PointerEvent) => {
        const now = performance.now();
        if (now - lastMoveTs < 40) return;
        lastMoveTs = now;
        const hit = getHit(e);
        if (!hit) {
          propsRef.current.onCursorReadout({
            active: false,
            xMm: 0,
            yMm: 0,
            zMm: 0,
            nodeId: 0,
            elemId: 0,
            scalarValue: 0,
            zoneName: '-',
          });
          return;
        }
        const pt = hit.point;
        const r = Math.hypot(pt.x, pt.z);
        const theta = Math.atan2(pt.z, pt.x);
        const norm = evaluateFieldNormalized(
          r,
          pt.y,
          theta,
          propsRef.current.timeNorm,
          propsRef.current.fieldId,
          propsRef.current.modelId
        );
        const val = scalarFromNormalized(norm, propsRef.current.fieldId);
        const nodeId = Math.max(
          1,
          Math.round(
            ((pt.y + 1.2) / 2.4) * 140000 +
              ((theta + Math.PI) / (2 * Math.PI)) * 8200
          )
        );
        const elemId = Math.max(1, Math.round(nodeId * 0.89));
        const zoneName =
          pt.y < -1.16
            ? 'BC_BASE_FIXITY'
            : Math.abs(pt.y + 0.06) < 0.16
            ? 'R5_SHOULDER_FILLET'
            : 'SURF_QUENCH_EXT';

        propsRef.current.onCursorReadout({
          active: true,
          xMm: pt.x * 100,
          yMm: pt.z * 100,
          zMm: pt.y * 100,
          nodeId,
          elemId,
          scalarValue: val,
          zoneName,
        });
      };

      const onPointerDown = (e: PointerEvent) => {
        downPos = { x: e.clientX, y: e.clientY };
      };

      const onPointerUp = (e: PointerEvent) => {
        const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (moved > 5) return;

        const p = propsRef.current;
        const shouldPivot = p.navTool === 'pivot';
        const shouldProbe = e.shiftKey || p.probeArmed;
        if (!shouldPivot && !shouldProbe) return;

        const hit = getHit(e);
        if (!hit) return;
        const pt = hit.point;

        if (shouldPivot) {
          controls.target.copy(pt);
          controls.update();
          requestRender();
          p.onSetPivot?.([pt.x * 100, pt.z * 100, pt.y * 100]);
          return;
        }

        const r = Math.hypot(pt.x, pt.z);
        const theta = Math.atan2(pt.z, pt.x);
        const norm = evaluateFieldNormalized(
          r,
          pt.y,
          theta,
          p.timeNorm,
          p.fieldId,
          p.modelId
        );
        const fMeta = FIELD_METADATA[p.fieldId];
        const scalarVal = scalarFromNormalized(norm, p.fieldId);
        const nodeId = Math.max(
          100,
          Math.round(
            ((pt.y + 1.2) / 2.4) * 140000 +
              ((theta + Math.PI) / (2 * Math.PI)) * 8200
          )
        );
        const elemId = Math.max(100, Math.round(nodeId * 0.89));

        const kind = p.probeMode === 'elements' ? 'element' : 'node';
        const color =
          norm > 0.72 ? '#a86464' : norm > 0.4 ? '#b59a5c' : '#6e8ead';

        p.onAddProbe({
          id: `probe-user-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          kind,
          label:
            kind === 'element'
              ? `ELEM #${elemId} [C3D8R]`
              : `NODE ${nodeId} [USER QUERY]`,
          sublabel: `${fMeta.shortName} = ${scalarVal.toFixed(2)} ${fMeta.unit}`,
          detail: `XYZ: (${(pt.x * 100).toFixed(1)}, ${(pt.z * 100).toFixed(
            1
          )}, ${(pt.y * 100).toFixed(1)}) mm`,
          worldPos: [pt.x, pt.y, pt.z],
          engPos: [pt.x * 100, pt.z * 100, pt.y * 100],
          nodeId,
          elemId,
          color,
          scalarNorm: norm,
          offsetX: pt.x >= 0 ? 90 : -275,
          offsetY: -45,
        });
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setWebglError('WebGL context lost — attempting recovery...');
      };
      const onContextRestored = () => {
        setWebglError(null);
        requestRender();
      };

      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener(
        'webglcontextrestored',
        onContextRestored
      );

      // Resize observer for split/collapsible sidebar layout
      const resizeObserver = new ResizeObserver(() => {
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        const asp = w / h;
        perspCamera.aspect = asp;
        perspCamera.updateProjectionMatrix();

        orthoCamera.left = -frustumHalf * asp;
        orthoCamera.right = frustumHalf * asp;
        orthoCamera.top = frustumHalf;
        orthoCamera.bottom = -frustumHalf;
        orthoCamera.updateProjectionMatrix();

        renderer.setSize(w, h);
        requestRender();
      });
      resizeObserver.observe(container);

      // Initial render
      syncUniformsAndModes();
      requestRender();

      return () => {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver.disconnect();
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener(
          'webglcontextlost',
          onContextLost
        );
        renderer.domElement.removeEventListener(
          'webglcontextrestored',
          onContextRestored
        );
        controls.dispose();
        builtData.solidGeometry.dispose();
        builtData.quadWireGeometry.dispose();
        builtData.featureEdgesGeometry.dispose();
        solidMaterial.dispose();
        wireMaterial.dispose();
        featureEdgeMat.dispose();
        bcAssets.dispose();
        gridHelper.dispose();
        lightGridHelper.dispose();
        envTex.dispose();
        bgTex.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        runtimeRef.current = null;
      };
    }, []);

    // React prop synchronizers (never tear down WebGL!)
    useEffect(() => {
      runtimeRef.current?.syncGeometry();
    }, [props.modelId, props.cutaway]);

    useEffect(() => {
      runtimeRef.current?.syncScalars();
    }, [props.fieldId, props.timeNorm, props.modelId]);

    useEffect(() => {
      runtimeRef.current?.syncUniformsAndModes();
    }, [
      props.renderMode,
      props.colorMap,
      props.viewportBg,
      props.discreteBands,
      props.deformScale,
      props.showBcs,
      props.showContour,
      props.highlightZone,
      props.navTool,
      props.probes,
      props.showNodeIds,
    ]);

    useEffect(() => {
      runtimeRef.current?.syncCameraProjection(props.isPerspective);
    }, [props.isPerspective]);

    const cursorClass =
      props.probeArmed || props.navTool === 'pivot'
        ? 'cursor-crosshair'
        : props.navTool === 'pan'
        ? 'cursor-grab'
        : 'cursor-default';

    return (
      <div className={`w-full h-full relative bg-[var(--cae-viewport-bg)] ${cursorClass}`}>
        <div ref={mountRef} className="w-full h-full" />
        {webglError && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--cae-viewport-bg)] text-[var(--cae-text-body)] tabular-nums text-xs p-6">
            <div className="border border-[var(--cae-border-hud)] bg-[var(--cae-card-bg)] p-4 max-w-md space-y-2">
              <div className="text-[var(--cae-text-bright)] font-semibold">
                3D Viewport Render Fallback
              </div>
              <div>{webglError}</div>
            </div>
          </div>
        )}
      </div>
    );
  }
);
