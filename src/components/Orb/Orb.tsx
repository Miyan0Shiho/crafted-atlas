import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import orbData from '../../data/orb.json';
import styles from './Orb.module.css';

type OrbProps = {
  onOpen: (id: string) => void;
  reduced?: boolean;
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
const RADIUS = 2.52;
const CARD_W = 0.42;
const CARD_H = 0.265;

export function Orb({ onOpen, reduced = false }: OrbProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpen);
  const reducedRef = useRef(reduced);
  const [ready, setReady] = useState(false);
  const [hovered, setHovered] = useState<Cell | null>(null);
  onOpenRef.current = onOpen;
  reducedRef.current = reduced;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setReady(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 7.8);

    const group = new THREE.Group();
    group.position.set(0.66, 0.02, 0);
    scene.add(group);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS * 0.972, 64, 48),
      new THREE.MeshBasicMaterial({ color: 0x080807 }),
    );
    group.add(core);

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
    const points: THREE.Vector3[] = [];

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
      points.push(center);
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

    const atlasUrl = import.meta.env.BASE_URL.replace(/\/$/, '') + orbData.atlas;
    const texture = new THREE.TextureLoader().load(atlasUrl, () => setReady(true));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: texture },
        uCell: { value: new THREE.Vector2(1 / COLS, 1 / ROWS) },
        uCardW: { value: CARD_W },
        uCardH: { value: CARD_H },
        uFog: { value: new THREE.Color(0x080807) },
      },
      vertexShader: `
        uniform vec2 uCell;
        uniform float uCardW;
        uniform float uCardH;
        attribute vec3 aCenter;
        attribute vec3 aNormal;
        attribute vec3 aTangent;
        attribute vec3 aBitangent;
        attribute vec2 aUv;
        attribute float aHover;
        varying vec2 vUv;
        varying float vShade;
        varying float vHover;
        void main() {
          float grow = 1.0 + aHover * 0.16;
          vec3 pos = aCenter;
          pos += aTangent * position.x * uCardW * grow;
          pos += aBitangent * position.y * uCardH * grow;
          pos += aNormal * aHover * 0.12;
          vUv = uv * uCell + aUv;
          vec3 viewDir = normalize(cameraPosition - (modelMatrix * vec4(pos, 1.0)).xyz);
          vec3 worldNormal = normalize(mat3(modelMatrix) * aNormal);
          vShade = 0.68 + 0.32 * abs(dot(worldNormal, viewDir));
          vHover = aHover;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uAtlas;
        varying vec2 vUv;
        varying float vShade;
        varying float vHover;
        void main() {
          vec4 tex = texture2D(uAtlas, vUv);
          vec3 color = tex.rgb * vShade;
          color += vec3(0.06, 0.09, 0.28) * vHover;
          color += vec3(0.035, 0.035, 0.03) * (1.0 - vShade);
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      side: THREE.DoubleSide,
    });
    const cards = new THREE.Mesh(geometry, material);
    group.add(cards);

    // orbital rings + ticks
    const ringGroup = new THREE.Group();
    const ringMat = new THREE.LineBasicMaterial({ color: 0x1f33ff, transparent: true, opacity: 0.5 });
    const faintMat = new THREE.LineBasicMaterial({ color: 0xf4efe4, transparent: true, opacity: 0.16 });
    for (const [radius, mat, rotX, rotZ] of [
      [RADIUS * 1.13, ringMat, Math.PI / 2.32, 0.22],
      [RADIUS * 1.23, faintMat, Math.PI / 2.08, -0.36],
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
      const r1 = RADIUS * 1.16;
      const r2 = RADIUS * (i % 6 === 0 ? 1.21 : 1.185);
      const pts = [
        new THREE.Vector3(Math.cos(a) * r1, Math.sin(a) * r1, 0),
        new THREE.Vector3(Math.cos(a) * r2, Math.sin(a) * r2, 0),
      ];
      const tick = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), faintMat);
      tick.rotation.x = Math.PI / 2.32;
      tick.rotation.z = 0.22;
      ringGroup.add(tick);
    }
    ringGroup.position.copy(group.position);
    scene.add(ringGroup);

    let yaw = 0.2;
    let tilt = -0.08;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    let hoverIndex = -1;
    let hoverTarget = -1;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const localSphere = new THREE.Sphere(new THREE.Vector3(), RADIUS);
    const inverse = new THREE.Matrix4();
    const localRay = new THREE.Ray();
    const hit = new THREE.Vector3();

    const setHover = (index: number) => {
      if (index === hoverTarget) return;
      hoverTarget = index;
      setHovered(index >= 0 ? CELLS[index] : null);
      if (tooltipRef.current) {
        tooltipRef.current.style.opacity = index >= 0 ? '1' : '0';
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (dragging) {
        const dx = x - lastX;
        const dy = y - lastY;
        moved += Math.abs(dx) + Math.abs(dy);
        yaw += dx * 0.0055;
        tilt = Math.max(-0.55, Math.min(0.55, tilt + dy * 0.0025));
        velocity = dx * 0.0011;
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
      let bestDot = 0.93;
      for (let i = 0; i < CELLS.length; i += 1) {
        const dot = n.x * normals[i * 3] + n.y * normals[i * 3 + 1] + n.z * normals[i * 3 + 2];
        if (dot > bestDot) {
          bestDot = dot;
          best = i;
        }
      }
      setHover(best);
      if (tooltipRef.current && best >= 0) {
        tooltipRef.current.style.transform = `translate3d(${x + 18}px, ${y + 18}px, 0)`;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = event.clientX - mount.getBoundingClientRect().left;
      lastY = event.clientY - mount.getBoundingClientRect().top;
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

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const mobile = w < 760;
      group.position.set(mobile ? 0 : 0.95, mobile ? 0.3 : 0.03, 0);
      group.scale.setScalar(mobile ? 0.68 : 0.72);
      ringGroup.position.copy(group.position);
      ringGroup.scale.setScalar(mobile ? 0.68 : 0.72);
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
      if (!dragging) {
        velocity *= 0.94;
        yaw += velocity;
        if (!reducedRef.current) yaw += 0.0012 * dt;
      }
      group.rotation.y = yaw;
      group.rotation.x = tilt;
      ringGroup.rotation.y = yaw * 0.45;
      ringGroup.rotation.x = tilt * 0.3;
      for (let i = 0; i < CELLS.length; i += 1) {
        const target = i === hoverTarget ? 1 : 0;
        const current = hovers[i];
        hovers[i] = current + (target - current) * 0.18;
      }
      hoverAttr.needsUpdate = true;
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
      geometry.dispose();
      material.dispose();
      texture.dispose();
      core.geometry.dispose();
      (core.material as THREE.Material).dispose();
      ringGroup.children.forEach((child: THREE.Object3D) => {
        const line = child as THREE.Line;
        line.geometry.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className={styles.root}>
      <div ref={mountRef} className={styles.canvas} aria-label="可拖拽的标本球，点击卡片打开标本" role="application" />
      <div ref={tooltipRef} className={styles.tooltip} aria-hidden="true">
        {hovered ? (
          <>
            <span className={styles.tooltipNo}>{String(hovered.no).padStart(4, '0')}</span>
            <span>{hovered.title}</span>
            <span className={styles.tooltipOpen}>打开 ↗</span>
          </>
        ) : null}
      </div>
      <div className={styles.hint}>
        <span className={styles.hintDot} />
        拖动球体 · 点开一件
      </div>
      {!ready ? <div className={styles.loading}>正在装载 280 件标本…</div> : null}
    </div>
  );
}
