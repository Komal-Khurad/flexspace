import { Component, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';

function hasWebGLSupport() {
  if (typeof document === 'undefined') return false;

  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!context) return false;

    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function InteractiveMesh() {
  const meshRef = useRef(null);

  useFrame(({ pointer }, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const easing = 1 - Math.exp(-13.5 * delta);
    mesh.rotation.x = MathUtils.lerp(mesh.rotation.x, pointer.y * 0.75, easing);
    mesh.rotation.y = MathUtils.lerp(mesh.rotation.y, pointer.x * 1.1, easing);
    mesh.rotation.z += delta * 0.08;
    mesh.position.x = MathUtils.lerp(mesh.position.x, pointer.x * 0.5, easing);
    mesh.position.y = MathUtils.lerp(mesh.position.y, pointer.y * 0.5, easing);
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[2.2, 2]} />
      <meshStandardMaterial
        color="#E0E7FF"
        wireframe
        emissive="#6366F1"
        emissiveIntensity={1.5}
        roughness={0.25}
        metalness={0.35}
        toneMapped={false}
      />
    </mesh>
  );
}

class CanvasErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function InteractiveCanvas3D({ className = '' }) {
  const [webglAvailable] = useState(hasWebGLSupport);
  if (!webglAvailable) return null;

  return (
    <CanvasErrorBoundary>
      <Canvas
        className={`pointer-events-auto ${className}`}
        camera={{ position: [0, 0, 6], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
        fallback={null}
        aria-hidden="true"
      >
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[10, 10, 10]}
          intensity={2}
          color="#6366F1"
        />
        <InteractiveMesh />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
