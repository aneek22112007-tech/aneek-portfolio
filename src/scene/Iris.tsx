import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneState } from './state'

const BLADES = 10
const PIVOT = 1.46

function makeBlade() {
  const shape = new THREE.Shape()
  shape.moveTo(0.1, 0.36)
  shape.lineTo(-0.42, 0.66)
  shape.lineTo(-1.05, 0.46)
  shape.lineTo(-1.58, 0.14)
  shape.lineTo(-1.7, 0)
  shape.lineTo(-1.5, -0.2)
  shape.lineTo(-0.72, -0.18)
  shape.lineTo(0.04, -0.24)
  shape.closePath()
  return new THREE.ShapeGeometry(shape, 2)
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
        color: '#8d6a45',
        metalness: 0.92,
        roughness: 0.38,
      }),
    [],
  )
  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6e5538',
        metalness: 0.94,
        roughness: 0.32,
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
    rootGroup.position.set(mobile ? 0 : 1.22, mobile ? 1.15 : 0.02, 0)
    rootGroup.scale.setScalar(mobile ? 0.68 : 0.96)

    const lambda = sceneState.reduced ? 14 : 2.6
    const chapter = sceneState.chapter
    if (!sceneState.reduced && chapter === 'hero' && intro.current < 1) {
      intro.current = Math.min(1, intro.current + dt / 1.45)
    } else {
      intro.current = 1
    }

    const ease = 1 - Math.pow(1 - intro.current, 3)
    const introAperture = THREE.MathUtils.lerp(0.78, 0.07, ease)
    const chapterTarget =
      chapter === 'hero'
        ? introAperture
        : chapter === 'mcp-guard'
          ? 0.7
          : chapter === 'fire-drill'
            ? 0.18
            : chapter === 'nummuss'
              ? 0.42
              : 0.12
    const breathe =
      chapter === 'hero' && intro.current >= 1 && !sceneState.reduced
        ? Math.sin(state.clock.elapsedTime * 0.7) * 0.012
        : 0
    aperture.current = THREE.MathUtils.damp(aperture.current, chapterTarget + breathe, lambda, dt)

    pivots.current.forEach((pivot, i) => {
      if (!pivot) return
      const base = (i / BLADES) * Math.PI * 2
      pivot.rotation.z = base + aperture.current * 1.2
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
      const goal = chapter === 'nummuss' ? 0.16 : 0
      mat.opacity = THREE.MathUtils.damp(mat.opacity, goal, lambda, dt)
      glassMesh.visible = mat.opacity > 0.02
    }
    if (glow.current) {
      glow.current.intensity = 0.45 + aperture.current * 7.5
    }
  })

  return (
    <group ref={root} rotation={[0.22, -0.48, 0.04]}>
      <mesh position={[0, 0, -0.08]}>
        <circleGeometry args={[1.28, 48]} />
        <meshBasicMaterial color="#070605" />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[0.2, 32]} />
        <meshBasicMaterial color="#fff1dc" />
      </mesh>
      <pointLight ref={glow} position={[0, 0, 0.35]} color="#ffd7a4" intensity={4} distance={6.5} />
      {Array.from({ length: BLADES }, (_, i) => {
        const base = (i / BLADES) * Math.PI * 2
        return (
          <group
            key={i}
            ref={(node) => {
              pivots.current[i] = node
            }}
            position={[Math.cos(base) * PIVOT, Math.sin(base) * PIVOT, 0.02]}
          >
            <mesh geometry={bladeGeo} material={bladeMat} />
          </group>
        )
      })}
      <mesh material={ringMat} rotation={[0, 0, 0]}>
        <torusGeometry args={[1.58, 0.085, 16, 72]} />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <torusGeometry args={[1.5, 0.018, 8, 64]} />
        <meshStandardMaterial color="#d7c3a4" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh ref={shard} position={[0.42, 0.18, 0.24]} scale={0.001} rotation={[0.4, 0.2, 0.6]}>
        <octahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial color="#9a3b2b" emissive="#c4553a" emissiveIntensity={0.8} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh ref={glass} position={[0, 0, 0.28]} visible={false}>
        <circleGeometry args={[1.22, 48]} />
        <meshStandardMaterial
          color="#f4efe6"
          transparent
          opacity={0}
          roughness={0.05}
          metalness={0.05}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
