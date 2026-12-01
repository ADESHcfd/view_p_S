import * as THREE from 'three';
import {
  evaluateDisplacementVector,
  evaluateFieldNormalized,
  getBilletProfileRadius,
} from './physicsData';
import { FieldId, ModelId } from './types';

export interface BuiltCaeMeshData {
  solidGeometry: THREE.BufferGeometry;
  quadWireGeometry: THREE.BufferGeometry;
  featureEdgesGeometry: THREE.BufferGeometry;
  updateScalarsAndDisp: (
    fieldId: FieldId,
    tNorm: number,
    modelId: ModelId
  ) => void;
}

interface VertexRecord {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  r: number;
  zUnit: number;
  theta: number;
  zone: number; // 0 = interior/top, 1 = surf_quench_ext, 2 = base_fixity
}

export function buildCaeModelGeometry(
  modelId: ModelId,
  cutaway: boolean
): BuiltCaeMeshData {
  // Axial stations (denser around R5 shoulder fillet at z = -0.22..+0.10)
  const zStations: number[] = [];
  const pushLinear = (a: number, b: number, n: number, includeEnd: boolean) => {
    for (let i = 0; i < (includeEnd ? n + 1 : n); i++) {
      zStations.push(a + ((b - a) * i) / n);
    }
  };
  pushLinear(-1.2, -1.14, 2, false);
  pushLinear(-1.14, -0.22, 14, false);
  pushLinear(-0.22, 0.1, 12, false); // Dense around R5 fillet
  pushLinear(0.1, 1.08, 14, false);
  pushLinear(1.08, 1.2, 3, true);

  const nZ = zStations.length;
  const nTheta = cutaway ? 36 : 48;
  const thetaStart = cutaway ? Math.PI * 0.5 : 0;
  const thetaSpan = cutaway ? Math.PI * 1.5 : Math.PI * 2;
  const nRad = 8;

  const vertices: VertexRecord[] = [];
  const triIndices: number[] = [];
  const wireIndices: number[] = [];

  const addVertex = (v: VertexRecord): number => {
    const idx = vertices.length;
    vertices.push(v);
    return idx;
  };

  // Helper to emit a structured grid of quads: grid[row][col] -> vertex index
  const emitQuadGrid = (grid: number[][], wrapCols: boolean) => {
    const rows = grid.length;
    const cols = grid[0].length;
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = grid[r][c];
        const b = grid[r][c + 1];
        const d = grid[r + 1][c];
        const e = grid[r + 1][c + 1];
        triIndices.push(a, b, d, b, e, d);
        // Quad boundary edges only (no diagonal!)
        wireIndices.push(a, b, a, d);
        if (r === rows - 2) {
          wireIndices.push(d, e);
        }
        if (!wrapCols && c === cols - 2) {
          wireIndices.push(b, e);
        }
      }
    }
  };

  // 1. OUTER AXISYMMETRIC SHELL
  const shellGrid: number[][] = [];
  for (let iz = 0; iz < nZ; iz++) {
    const zUnit = zStations[iz];
    const r = getBilletProfileRadius(zUnit, modelId);
    // Compute smooth normal from finite difference dr/dz
    const dz = 0.005;
    const rNext = getBilletProfileRadius(Math.min(1.2, zUnit + dz), modelId);
    const rPrev = getBilletProfileRadius(Math.max(-1.2, zUnit - dz), modelId);
    const drdz = (rNext - rPrev) / (Math.min(1.2, zUnit + dz) - Math.max(-1.2, zUnit - dz));
    const nLen = Math.hypot(1, drdz);
    const nr = 1 / nLen;
    const ny = -drdz / nLen;

    const row: number[] = [];
    for (let it = 0; it <= nTheta; it++) {
      const theta = thetaStart + (thetaSpan * it) / nTheta;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const x = r * cosT;
      const z = r * sinT;
      row.push(
        addVertex({
          x,
          y: zUnit,
          z,
          nx: nr * cosT,
          ny,
          nz: nr * sinT,
          r,
          zUnit,
          theta,
          zone: zUnit < -1.16 ? 2 : 1,
        })
      );
    }
    shellGrid.push(row);
  }
  emitQuadGrid(shellGrid, !cutaway);

  // 2. TOP CAP (y = +1.2, outward normal +Y)
  const topR = getBilletProfileRadius(1.2, modelId);
  const topGrid: number[][] = [];
  for (let ir = 0; ir <= nRad; ir++) {
    const r = (topR * ir) / nRad;
    const row: number[] = [];
    for (let it = 0; it <= nTheta; it++) {
      const theta = thetaStart + (thetaSpan * it) / nTheta;
      row.push(
        addVertex({
          x: r * Math.cos(theta),
          y: 1.2,
          z: r * Math.sin(theta),
          nx: 0,
          ny: 1,
          nz: 0,
          r,
          zUnit: 1.2,
          theta,
          zone: 0,
        })
      );
    }
    topGrid.push(row);
  }
  // Flip winding so outward normal faces +Y
  for (let ir = 0; ir < nRad; ir++) {
    for (let it = 0; it < nTheta; it++) {
      const a = topGrid[ir][it];
      const b = topGrid[ir][it + 1];
      const d = topGrid[ir + 1][it];
      const e = topGrid[ir + 1][it + 1];
      triIndices.push(a, d, b, b, d, e);
      wireIndices.push(a, b, a, d);
      if (ir === nRad - 1) wireIndices.push(d, e);
    }
  }

  // 3. BOTTOM CAP (y = -1.2, outward normal -Y)
  const botR = getBilletProfileRadius(-1.2, modelId);
  const botGrid: number[][] = [];
  for (let ir = 0; ir <= nRad; ir++) {
    const r = (botR * ir) / nRad;
    const row: number[] = [];
    for (let it = 0; it <= nTheta; it++) {
      const theta = thetaStart + (thetaSpan * it) / nTheta;
      row.push(
        addVertex({
          x: r * Math.cos(theta),
          y: -1.2,
          z: r * Math.sin(theta),
          nx: 0,
          ny: -1,
          nz: 0,
          r,
          zUnit: -1.2,
          theta,
          zone: 2,
        })
      );
    }
    botGrid.push(row);
  }
  emitQuadGrid(botGrid, !cutaway);

  // 4. CUTAWAY CROSS-SECTION PLANES (when cutaway === true)
  if (cutaway) {
    // Plane A at theta = Math.PI * 0.5 (x = 0, z >= 0, normal points -X)
    const buildCutPlane = (theta: number, flipWinding: boolean) => {
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      // Tangent outward normal for the cut face
      const nx = flipWinding ? sinT : -sinT;
      const nz = flipWinding ? -cosT : cosT;

      const planeGrid: number[][] = [];
      for (let iz = 0; iz < nZ; iz++) {
        const zUnit = zStations[iz];
        const maxR = getBilletProfileRadius(zUnit, modelId);
        const row: number[] = [];
        for (let ir = 0; ir <= nRad; ir++) {
          const r = (maxR * ir) / nRad;
          row.push(
            addVertex({
              x: r * cosT,
              y: zUnit,
              z: r * sinT,
              nx,
              ny: 0,
              nz,
              r,
              zUnit,
              theta,
              zone: 3,
            })
          );
        }
        planeGrid.push(row);
      }

      for (let iz = 0; iz < nZ - 1; iz++) {
        for (let ir = 0; ir < nRad; ir++) {
          const a = planeGrid[iz][ir];
          const b = planeGrid[iz][ir + 1];
          const d = planeGrid[iz + 1][ir];
          const e = planeGrid[iz + 1][ir + 1];
          if (flipWinding) {
            triIndices.push(a, d, b, b, d, e);
          } else {
            triIndices.push(a, b, d, b, e, d);
          }
          wireIndices.push(a, b, a, d);
          if (iz === nZ - 2) wireIndices.push(d, e);
          if (ir === nRad - 1) wireIndices.push(b, e);
        }
      }
    };

    buildCutPlane(Math.PI * 0.5, false);
    buildCutPlane(Math.PI * 2.0, true);
  }

  // Pack TypedArrays
  const vCount = vertices.length;
  const positions = new Float32Array(vCount * 3);
  const normals = new Float32Array(vCount * 3);
  const scalars = new Float32Array(vCount);
  const disps = new Float32Array(vCount * 3);
  const zones = new Float32Array(vCount);

  for (let i = 0; i < vCount; i++) {
    const v = vertices[i];
    positions[i * 3] = v.x;
    positions[i * 3 + 1] = v.y;
    positions[i * 3 + 2] = v.z;
    normals[i * 3] = v.nx;
    normals[i * 3 + 1] = v.ny;
    normals[i * 3 + 2] = v.nz;
    zones[i] = v.zone;
  }

  const solidGeometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const normAttr = new THREE.BufferAttribute(normals, 3);
  const scalarAttr = new THREE.BufferAttribute(scalars, 1);
  const dispAttr = new THREE.BufferAttribute(disps, 3);
  const zoneAttr = new THREE.BufferAttribute(zones, 1);

  solidGeometry.setAttribute('position', posAttr);
  solidGeometry.setAttribute('normal', normAttr);
  solidGeometry.setAttribute('aScalar', scalarAttr);
  solidGeometry.setAttribute('aDisp', dispAttr);
  solidGeometry.setAttribute('aZone', zoneAttr);
  solidGeometry.setIndex(triIndices);
  solidGeometry.computeBoundingBox();
  solidGeometry.computeBoundingSphere();

  // Wireframe shares the exact same position & disp attributes so deformation stays locked!
  const quadWireGeometry = new THREE.BufferGeometry();
  quadWireGeometry.setAttribute('position', posAttr);
  quadWireGeometry.setAttribute('aDisp', dispAttr);
  quadWireGeometry.setIndex(wireIndices);
  quadWireGeometry.computeBoundingSphere();

  // Feature edges for Hidden Lines Removed mode
  const featureEdgesGeometry = new THREE.EdgesGeometry(solidGeometry, 28);

  const updateScalarsAndDisp = (
    fieldId: FieldId,
    tNorm: number,
    mId: ModelId
  ) => {
    for (let i = 0; i < vCount; i++) {
      const v = vertices[i];
      scalars[i] = evaluateFieldNormalized(
        v.r,
        v.zUnit,
        v.theta,
        tNorm,
        fieldId,
        mId
      );
      const [dx, dy, dz] = evaluateDisplacementVector(
        v.x,
        v.y,
        v.z,
        tNorm,
        mId
      );
      disps[i * 3] = dx;
      disps[i * 3 + 1] = dy;
      disps[i * 3 + 2] = dz;
    }
    scalarAttr.needsUpdate = true;
    dispAttr.needsUpdate = true;
  };

  return {
    solidGeometry,
    quadWireGeometry,
    featureEdgesGeometry,
    updateScalarsAndDisp,
  };
}

/**
 * Builds 3D Boundary Condition glyphs (base fixity cones + exterior quench arrows + symmetry axis)
 */
export function buildBoundaryConditionGroup(modelId: ModelId): {
  group: THREE.Group;
  fixityGroup: THREE.Group;
  quenchSurfGroup: THREE.Group;
  axisLine: THREE.Line;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const fixityGroup = new THREE.Group();
  const quenchSurfGroup = new THREE.Group();

  // 1. Base Fixity Constraint Cones (BC_BASE_FIXITY: UY=0)
  const baseR = getBilletProfileRadius(-1.2, modelId);
  const coneGeo = new THREE.ConeGeometry(0.042, 0.11, 4);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x6b8f6c,
    wireframe: false,
  });
  const coneEdgeGeo = new THREE.EdgesGeometry(coneGeo);
  const coneEdgeMat = new THREE.LineBasicMaterial({ color: 0x1a1c1f });

  const nCones = 12;
  for (let i = 0; i < nCones; i++) {
    const theta = (i / nCones) * Math.PI * 2;
    const x = baseR * 0.92 * Math.cos(theta);
    const z = baseR * 0.92 * Math.sin(theta);
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(x, -1.255, z);
    cone.rotation.y = Math.PI * 0.25;
    const edge = new THREE.LineSegments(coneEdgeGeo, coneEdgeMat);
    cone.add(edge);
    fixityGroup.add(cone);
  }
  group.add(fixityGroup);

  // 2. Convective Quench Surface Arrows (SURF_QUENCH_EXT)
  const shaftGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6);
  shaftGeo.rotateZ(Math.PI / 2);
  const tipGeo = new THREE.ConeGeometry(0.025, 0.06, 8);
  tipGeo.rotateZ(Math.PI / 2);
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0x5c8d94 });

  const rings = [-0.88, -0.45, 0.35, 0.78];
  rings.forEach((yVal, rIdx) => {
    const r = getBilletProfileRadius(yVal, modelId);
    const count = 8;
    for (let i = 0; i < count; i++) {
      const theta = ((i + (rIdx % 2) * 0.5) / count) * Math.PI * 2;
      const arrowGroup = new THREE.Group();
      const shaft = new THREE.Mesh(shaftGeo, arrowMat);
      shaft.position.x = 0.11;
      const tip = new THREE.Mesh(tipGeo, arrowMat);
      tip.position.x = 0.03;
      arrowGroup.add(shaft, tip);
      arrowGroup.position.set(
        r * Math.cos(theta),
        yVal,
        r * Math.sin(theta)
      );
      arrowGroup.rotation.y = -theta;
      quenchSurfGroup.add(arrowGroup);
    }
  });
  group.add(quenchSurfGroup);

  // 3. Axis of Rotational Symmetry dashed centerline
  const axisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -1.42, 0),
    new THREE.Vector3(0, 1.55, 0),
  ]);
  const axisMat = new THREE.LineDashedMaterial({
    color: 0xa85f5f,
    dashSize: 0.09,
    gapSize: 0.045,
    transparent: true,
    opacity: 0.9,
  });
  const axisLine = new THREE.Line(axisGeo, axisMat);
  axisLine.computeLineDistances();
  group.add(axisLine);

  const dispose = () => {
    coneGeo.dispose();
    coneMat.dispose();
    coneEdgeGeo.dispose();
    coneEdgeMat.dispose();
    shaftGeo.dispose();
    tipGeo.dispose();
    arrowMat.dispose();
    axisGeo.dispose();
    axisMat.dispose();
  };

  return { group, fixityGroup, quenchSurfGroup, axisLine, dispose };
}
