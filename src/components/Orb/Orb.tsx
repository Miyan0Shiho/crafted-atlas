import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import orbData from '../../data/orb.json';
import { groupForCategory } from '../../lib/groups';
import { useI18n } from '../../lib/i18n';
import { categoryLabel } from '../../lib/copy';
import styles from './Orb.module.css';

type OrbProps = {
  onOpen: (id: string) => void;
  onInspect?: (id: string | null) => void;
  reduced?: boolean;
  filter?: string;
};

type Cell = {
  i: number;
  id: string;
  no: number;
  title: string;
  category: string;
  origin: string;
  u: number;
  v: number;
  du: number;
  dv: number;
};

const COLS = orbData.cols;
const ROWS = orbData.rows;
const CELLS = orbData.cells as Cell[];
const RADIUS = 2.46;
const CARD_W = 0.455;
const CARD_H = 0.284;

export function Orb({ onOpen, onInspect, reduced = false, filter = 'all' }: OrbProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpen);
  const onInspectRef = useRef(onInspect);
  const reducedRef = useRef(reduced);
  const filterRef = useRef(filter);
  const { lang } = useI18n();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hovered, setHovered] = useState<Cell | null>(null);
  onOpenRef.current = onOpen;
  onInspectRef.current = onInspect;
  reducedRef.current = reduced;
  filterRef.current = filter;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      setReady(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 7.35);

    const group = new THREE.Group();
    scene.add(group);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS * 0.958, 64, 48),
      new THREE.MeshBasicMaterial({ color: 0x070706 }),
    );
    group.add(core);

    // a faint halo behind the sphere, drawn once
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS * 1.018, 48, 32),
      new THREE.MeshBasicMaterial({ color: 0x101426, transparent: true, opacity: 0.22, side: THREE.BackSide }),
    );
    group.add(halo);

    const base = new THREE.PlaneGeometry(1, 1);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = base.index;
    geometry.setAttribute('position', base.attributes.position);
    geometry.setAttribute('uv', base.attributes.uv);
    geometry.instanceCount = CELLS.length;

    const centers = new Float32Array(CELLS.length * 3);
    const normals = new Float32Array(CELLS.length * 3);
    const tangents = new Float32Array(CELLS.length * 3);
    const bitangents = new Float32Array(CELLS.length * 3);
    const offsets = new Float32Array(CELLS.length * 2);
    const hovers = new Float32Array(CELLS.length);
    const matches = new Float32Array(CELLS.length);
    matches.fill(1);

    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < CELLS.length; i += 1) {
      const y = 1 - (i / (CELLS.length - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const normal = new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius).normalize();
      const up = Math.abs(normal.y) > 0.985 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const tangent = new THREE.Vector3().crossVectors(up, normal).normalize();
      const bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();
      const center = normal.clone().multiplyScalar(RADIUS);
      normal.toArray(normals, i * 3);
      tangent.toArray(tangents, i * 3);
      bitangent.toArray(bitangents, i * 3);
      center.toArray(centers, i * 3);
      offsets[i * 2] = CELLS[i].u;
      offsets[i * 2 + 1] = CELLS[i].v;
    }

    geometry.setAttribute('aCenter', new THREE.InstancedBufferAttribute(centers, 3));
    geometry.setAttribute('aNormal', new THREE.InstancedBufferAttribute(normals, 3));
    geometry.setAttribute('aTangent', new THREE.InstancedBufferAttribute(tangents, 3));
    geometry.setAttribute('aBitangent', new THREE.InstancedBufferAttribute(bitangents, 3));
    geometry.setAttribute('aUv', new THREE.InstancedBufferAttribute(offsets, 2));
    const hoverAttr = new THREE.InstancedBufferAttribute(hovers, 1);
    hoverAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aHover', hoverAttr);
    const matchAttr = new THREE.InstancedBufferAttribute(matches, 1);
    matchAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aMatch', matchAttr);

    const atlasUrl = import.meta.env.BASE_URL.replace(/\/$/, '') + orbData.atlas;
    const texture = new THREE.TextureLoader().load(atlasUrl, () => setReady(true), undefined, () => {
      setFailed(true);
      setReady(true);
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: texture },
        uCell: { value: new THREE.Vector2(1 / COLS, 1 / ROWS) },
        uCardW: { value: CARD_W },
        uCardH: { value: CARD_H },
        uFog: { value: new THREE.Color(0x0b0a08) },
        uSignal: { value: new THREE.Color(0x2b3dff) },
        uFiltered: { value: 0 },
      },
      vertexShader: `
        uniform vec2 uCell;
        uniform float uCardW;
        uniform float uCardH;
        uniform float uFiltered;
        attribute vec3 aCenter;
        attribute vec3 aNormal;
        attribute vec3 aTangent;
        attribute vec3 aBitangent;
        attribute vec2 aUv;
        attribute float aHover;
        attribute float aMatch;
        varying vec2 vUv;
        varying float vShade;
        varying float vHover;
        varying float vMatch;
        varying float vDepth;
        varying vec2 vCardUv;
        void main() {
          float emphasis = uFiltered * aMatch;
          float grow = 1.0 + aHover * 0.3 + emphasis * 0.09 + (1.0 - aMatch) * -0.32;
          vec3 pos = aCenter;
          pos += aTangent * position.x * uCardW * grow;
          pos += aBitangent * position.y * uCardH * grow;
          pos += aNormal * (aHover * 0.2 + emphasis * 0.05 + (1.0 - aMatch) * -0.1);
          vUv = uv * uCell + aUv;
          vCardUv = uv;
          vec3 viewDir = normalize(cameraPosition - (modelMatrix * vec4(pos, 1.0)).xyz);
          vec3 worldNormal = normalize(mat3(modelMatrix) * aNormal);
          float facing = abs(dot(worldNormal, viewDir));
          vShade = 0.55 + 0.45 * facing;
          vShade *= 0.94 + 0.12 * worldNormal.y;
          vHover = aHover;
          vMatch = aMatch;
          vec4 viewPos = modelViewMatrix * vec4(pos, 1.0);
          vDepth = clamp((-viewPos.z - 5.6) / 3.4, 0.0, 1.0);
          gl_Position = projectionMatrix * viewPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D uAtlas;
        uniform vec3 uFog;
        uniform vec3 uSignal;
        uniform float uFiltered;
        varying vec2 vUv;
        varying float vShade;
        varying float vHover;
        varying float vMatch;
        varying float vDepth;
        varying vec2 vCardUv;
        void main() {
          vec4 tex = texture2D(uAtlas, vUv);
          vec3 color = tex.rgb * vShade;
          color = mix(uFog, color, 1.0 - vDepth * 0.7);
          color = mix(color * 0.4, color, vMatch);
          color *= 1.0 + 0.12 * uFiltered * vMatch;
          color += uSignal * 0.08 * (1.0 - vMatch);
          color += vec3(0.06, 0.09, 0.3) * vHover;
          color += vec3(0.025, 0.023, 0.018) * (1.0 - vShade);
          vec2 edgeUv = abs(vCardUv - 0.5);
          float edge = max(edgeUv.x, edgeUv.y);
          float rim = smoothstep(0.43, 0.495, edge) * vHover;
          color = mix(color, vec3(0.76, 0.81, 1.0), rim * 0.9);
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      side: THREE.DoubleSide,
    });
    const cards = new THREE.Mesh(geometry, material);
    group.add(cards);

    // orbital rings + ticks
    const ringGroup = new THREE.Group();
    const ringMat = new THREE.LineBasicMaterial({ color: 0x3949ff, transparent: true, opacity: 0.4 });
    const faintMat = new THREE.LineBasicMaterial({ color: 0xf3ecdd, transparent: true, opacity: 0.13 });
    for (const [radius, mat, rotX, rotZ] of [
      [RADIUS * 1.12, ringMat, Math.PI / 2.3, 0.2],
      [RADIUS * 1.24, faintMat, Math.PI / 2.04, -0.34],
    ] as const) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 240; i += 1) {
        const a = (i / 240) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
      line.rotation.x = rotX;
      line.rotation.z = rotZ;
      ringGroup.add(line);
    }
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2;
      const r1 = RADIUS * 1.15;
      const r2 = RADIUS * (i % 6 === 0 ? 1.2 : 1.175);
      const pts = [
        new THREE.Vector3(Math.cos(a) * r1, Math.sin(a) * r1, 0),
        new THREE.Vector3(Math.cos(a) * r2, Math.sin(a) * r2, 0),
      ];
      const tick = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), faintMat);
      tick.rotation.x = Math.PI / 2.3;
      tick.rotation.z = 0.2;
      ringGroup.add(tick);
    }
    group.add(ringGroup);

    let yaw = 0.32;
    let tilt = -0.07;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    let hoverIndex = -1;
    let hoverTarget = -1;
    let inspectTimer = 0;
    let pendingInspect: string | null = null;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const localSphere = new THREE.Sphere(new THREE.Vector3(), RADIUS);
    const inverse = new THREE.Matrix4();
    const localRay = new THREE.Ray();
    const hit = new THREE.Vector3();

    const emitInspect = (id: string | null) => {
      pendingInspect = id;
      window.clearTimeout(inspectTimer);
      if (id === null) {
        onInspectRef.current?.(null);
        return;
      }
      inspectTimer = window.setTimeout(() => onInspectRef.current?.(pendingInspect), 80);
    };

    const setHover = (index: number) => {
      if (index === hoverTarget) return;
      hoverTarget = index;
      setHovered(index >= 0 ? CELLS[index] : null);
      emitInspect(index >= 0 ? CELLS[index].id : null);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (dragging) {
        const dx = x - lastX;
        const dy = y - lastY;
        moved += Math.abs(dx) + Math.abs(dy);
        yaw += dx * 0.0052;
        tilt = Math.max(-0.6, Math.min(0.6, tilt + dy * 0.0024));
        velocity = dx * 0.0012;
        lastX = x;
        lastY = y;
        return;
      }
      ndc.set((x / rect.width) * 2 - 1, -(y / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      group.updateMatrixWorld();
      inverse.copy(group.matrixWorld).invert();
      localRay.copy(raycaster.ray).applyMatrix4(inverse);
      const point = localRay.intersectSphere(localSphere, hit);
      if (!point) {
        setHover(-1);
        return;
      }
      const n = point.clone().normalize();
      let best = -1;
      let bestDot = 0.925;
      for (let i = 0; i < CELLS.length; i += 1) {
        const dot = n.x * normals[i * 3] + n.y * normals[i * 3 + 1] + n.z * normals[i * 3 + 2];
        if (dot > bestDot) {
          bestDot = dot;
          best = i;
        }
      }
      setHover(best);
      if (tooltipRef.current) {
        const width = tooltipRef.current.offsetWidth || 180;
        const tx = Math.min(x + 16, rect.width - width - 8);
        const ty = Math.min(y + 16, rect.height - 54);
        tooltipRef.current.style.transform = 'translate3d(' + tx + 'px, ' + ty + 'px, 0)';
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      moved = 0;
      const rect = mount.getBoundingClientRect();
      lastX = event.clientX - rect.left;
      lastY = event.clientY - rect.top;
      mount.setPointerCapture(event.pointerId);
    };
    const onPointerUp = (event: PointerEvent) => {
      const wasDragging = dragging;
      dragging = false;
      mount.releasePointerCapture?.(event.pointerId);
      if (wasDragging && moved < 8 && hoverTarget >= 0) {
        onOpenRef.current(CELLS[hoverTarget].id);
      }
    };
    const onPointerLeave = () => {
      if (!dragging) setHover(-1);
    };

    mount.addEventListener('pointermove', onPointerMove);
    mount.addEventListener('pointerdown', onPointerDown);
    mount.addEventListener('pointerup', onPointerUp);
    mount.addEventListener('pointerleave', onPointerLeave);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        yaw += event.key === 'ArrowLeft' ? -0.14 : 0.14;
      } else if (event.key === 'Enter' && hoverTarget >= 0) {
        event.preventDefault();
        onOpenRef.current(CELLS[hoverTarget].id);
      } else if (event.key === 'Escape') {
        setHover(-1);
      }
    };
    mount.addEventListener('keydown', onKeyDown);

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const mobile = w < 760;
      group.position.set(0, mobile ? 0.12 : 0, 0);
      group.scale.setScalar(mobile ? 0.76 : 0.94);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0 });
    io.observe(mount);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(40, now - last) / 16.67;
      last = now;
      if (!visible || document.hidden) return;
      const hovering = hoverTarget >= 0;
      if (!dragging) {
        velocity *= 0.94;
        yaw += velocity;
        if (!reducedRef.current) yaw += (hovering ? 0 : 0.0015) * dt;
      }
      // gently aim hovered card toward the viewer
      group.rotation.y = yaw;
      group.rotation.x = tilt;
      ringGroup.rotation.y = yaw * 0.42;
      ringGroup.rotation.x = tilt * 0.28;
      const activeFilter = filterRef.current;
      (material.uniforms.uFiltered as { value: number }).value += ((activeFilter === 'all' ? 0 : 1) - (material.uniforms.uFiltered as { value: number }).value) * 0.1;
      for (let i = 0; i < CELLS.length; i += 1) {
        const hoverGoal = i === hoverTarget ? 1 : 0;
        hovers[i] += (hoverGoal - hovers[i]) * 0.16;
        const matchGoal = activeFilter === 'all' || groupForCategory(CELLS[i].category) === activeFilter ? 1 : 0;
        matches[i] += (matchGoal - matches[i]) * 0.1;
      }
      hoverAttr.needsUpdate = true;
      matchAttr.needsUpdate = true;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      io.disconnect();
      mount.removeEventListener('pointermove', onPointerMove);
      mount.removeEventListener('pointerdown', onPointerDown);
      mount.removeEventListener('pointerup', onPointerUp);
      mount.removeEventListener('pointerleave', onPointerLeave);
      mount.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(inspectTimer);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      core.geometry.dispose();
      (core.material as THREE.Material).dispose();
      halo.geometry.dispose();
      (halo.material as THREE.Material).dispose();
      ringGroup.children.forEach((child: THREE.Object3D) => {
        const line = child as THREE.Line;
        line.geometry.dispose();
      });
      (ringMat as THREE.Material).dispose();
      (faintMat as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className={styles.root}>
      <div className={styles.aura} aria-hidden="true" />
      <div
        ref={mountRef}
        className={styles.canvas}
        tabIndex={0}
        aria-label={lang === 'zh' ? '可拖动的标本球体。左右方向键转动，悬停或用指针指向卡片查看，点击打开标本。' : 'A draggable specimen sphere. Use the left and right arrow keys to turn it, point at a card to inspect it, and click to open it.'}
        role="application"
      />
      {failed ? (
        <div className={styles.fallback}>
          <b>{lang === 'zh' ? '球体需要 WebGL' : 'The sphere needs WebGL'}</b>
          <a href="#/atlas">{lang === 'zh' ? '打开图鉴，用列表浏览' : 'Open the atlas and browse the list'} →</a>
        </div>
      ) : null}
      <div ref={tooltipRef} className={styles.tooltip} data-visible={hovered ? 'true' : 'false'} aria-hidden="true">
        {hovered ? (
          <>
            <b>{lang === 'zh' ? hovered.title : 'No. ' + String(hovered.no).padStart(4, '0')}</b>
            <span>{categoryLabel(hovered.category, lang)}</span>
          </>
        ) : null}
      </div>
      <div className={styles.hint} aria-hidden="true">
        <span className={styles.hintDot} />
        <span className={styles.hintText}>{lang === 'zh' ? '拖动转动 · 悬停查看 · 点击打开' : 'Drag · hover · click to open'}</span>
      </div>
      {!ready ? <div className={styles.loading}>{lang === 'zh' ? '正在排列标本…' : 'Arranging specimens…'}</div> : null}
      <span className="sr-only" aria-live="polite">{hovered ? hovered.title : ''}</span>
    </div>
  );
}