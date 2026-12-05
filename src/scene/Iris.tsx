import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneState } from './state'

const BLADES = 16
const PIVOT = 1.38

function makeBlade() {
  const shape = new THREE.Shape()
  shape.moveTo(0.1, 0.02)
  shape.bezierCurveTo(0.02, 0.28, -0.18, 0.46, -0.5, 0.4)
  shape.bezierCurveTo(-0.86, 0.32, -1.12, 0.16, -1.3, 0.015)
  shape.bezierCurveTo(-1.12, -0.08, -0.78, -0.15, -0.4, -0.12)
  shape.bezierCurveTo(-0.12, -0.08, 0.02, -0.03, 0.1, 0.02)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 1,
    curveSegments: 10,
  })
  geometry.translate(0, 0, -0.016)
  geometry.computeVertexNormals()
  return geometry
}

export function Iris() {
  const root = useRef<THREE.Group>(null)
  const pivots = useRef<(THREE.Group | null)[]>([])
  const aperture = useRef(0.72)
  const intro = useRef(0)
  const shard = useRef<THREE.Mesh>(null)
  const glass = useRef<THREE.Mesh>(null)
  const glow = useRef<THREE.PointLight>(null)
  const bladeGeo = useMemo(() => makeBlade(), [])
  const bladeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#b6895c',
        metalness: 0.58,
        roughness: 0.36,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    [],
  )
  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6d5438',
        metalness: 0.72,
        roughness: 0.34,
      }),
    [],
  )

  useLayoutEffect(() => {
    return () => {
      bladeGeo.dispose()
      bladeMat.dispose()
      ringMat.dispose()
    }
  }, [bladeGeo, bladeMat, ringMat])

  useFrame((state, dt) => {
    const mobile = state.size.width < 800
    const rootGroup = root.current
    if (!rootGroup) return
    rootGroup.position.set(mobile ? 0 : 1.05, mobile ? 0.95 : 0.02, 0)
    rootGroup.scale.setScalar(mobile ? 0.58 : 0.86)

    const lambda = sceneState.reduced ? 14 : 2.6
    const chapter = sceneState.chapter
    if (!sceneState.reduced && chapter === 'hero' && intro.current < 1) {
      intro.current = Math.min(1, intro.current + dt / 1.45)
    } else {
      intro.current = 1
    }

    const ease = 1 - Math.pow(1 - intro.current, 3)
    const introAperture = THREE.MathUtils.lerp(0.72, 0.06, ease)
    const chapterTarget =
      chapter === 'hero'
        ? introAperture
        : chapter === 'mcp-guard'
          ? 0.62
          : chapter === 'fire-drill'
            ? 0.14
            : chapter === 'nummuss'
              ? 0.36
              : 0.1
    const breathe =
      chapter === 'hero' && intro.current >= 1 && !sceneState.reduced
        ? Math.sin(state.clock.elapsedTime * 0.7) * 0.008
        : 0
    aperture.current = THREE.MathUtils.damp(aperture.current, chapterTarget + breathe, lambda, dt)

    pivots.current.forEach((pivot, i) => {
      if (!pivot) return
      const base = (i / BLADES) * Math.PI * 2
      pivot.rotation.z = base + aperture.current * 1.05
    })

    const refuse = chapter === 'fire-drill' ? 1 : 0
    if (shard.current) {
      const s = THREE.MathUtils.damp(shard.current.scale.x, refuse, lambda, dt)
      shard.current.scale.setScalar(Math.max(s, 0.001))
      shard.current.visible = s > 0.04
    }
    const glassMesh = glass.current
    if (glassMesh) {
      const mat = glassMesh.material as THREE.MeshStandardMaterial
      const goal = chapter === 'nummuss' ? 0.22 : 0
      mat.opacity = THREE.MathUtils.damp(mat.opacity, goal, lambda, dt)
      glassMesh.visible = mat.opacity > 0.02
    }
    if (glow.current) {
      glow.current.intensity = 0.12 + aperture.current * 1.15
    }
  })

  return (
    <group ref={root} rotation={[0.18, -0.38, 0.02]}>
      <mesh position={[0, 0, -0.16]}>
        <circleGeometry args={[1.22, 64]} />
        <meshStandardMaterial color="#100e0c" roughness={0.92} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0, -0.12]}>
        <circleGeometry args={[0.42, 48]} />
        <meshStandardMaterial color="#2a1c12" emissive="#5c3418" emissiveIntensity={0.45} roughness={0.8} />
      </mesh>
      <pointLight ref={glow} position={[0, 0, 0.2]} color="#e7c39a" intensity={0.4} distance={2.6} />
      {Array.from({ length: BLADES }, (_, i) => {
        const base = (i / BLADES) * Math.PI * 2
        return (
          <group
            key={i}
            ref={(node) => {
              pivots.current[i] = node
            }}
            position={[Math.cos(base) * PIVOT, Math.sin(base) * PIVOT, i * 0.0032]}
          >
            <mesh geometry={bladeGeo} material={bladeMat} />
          </group>
        )
      })}
      <mesh position={[0, 0, 0.085]} material={ringMat}>
        <ringGeometry args={[1.02, 1.7, 96]} />
      </mesh>
      <mesh material={ringMat}>
        <torusGeometry args={[1.56, 0.11, 20, 80]} />
      </mesh>
      <mesh position={[0, 0, 0.055]}>
        <torusGeometry args={[1.46, 0.02, 10, 72]} />
        <meshStandardMaterial color="#d9c4a4" metalness={0.64} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, -0.07]}>
        <torusGeometry args={[1.5, 0.045, 12, 64]} />
        <meshStandardMaterial color="#3e3226" metalness={0.5} roughness={0.5} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2
        return (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 1.56, Math.sin(angle) * 1.56, 0.09]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.032, 0.032, 0.018, 6]} />
            <meshStandardMaterial color="#4e3d2c" metalness={0.66} roughness={0.4} />
          </mesh>
        )
      })}
      <mesh ref={shard} position={[0.72, 0.28, 0.16]} scale={0.001} rotation={[0.5, 0.2, 0.4]}>
        <octahedronGeometry args={[0.07, 0]} />
        <meshStandardMaterial color="#8d3428" emissive="#a84832" emissiveIntensity={0.55} roughness={0.42} metalness={0.25} />
      </mesh>
      <mesh ref={glass} position={[0, 0, 0.2]} visible={false}>
        <ringGeometry args={[0.72, 1.28, 64]} />
        <meshStandardMaterial
          color="#f4efe6"
          transparent
          opacity={0}
          roughness={0.08}
          metalness={0.04}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
