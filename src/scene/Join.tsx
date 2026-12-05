import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { sceneState } from './state'

const FIBERS = 26

function buildFibers() {
  const tubes: THREE.TubeGeometry[] = []
  for (let i = 0; i < FIBERS; i += 1) {
    const t = i / (FIBERS - 1)
    const y = (t - 0.5) * 1.85
    const z = Math.sin(i * 1.35) * 0.14
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.35, y * 0.16, z * 0.25),
      new THREE.Vector3(-1.15, y * 0.92, z),
      new THREE.Vector3(-0.05, y * 1.02, -z * 0.6),
      new THREE.Vector3(0.95, y * 0.38, z * 0.35),
      new THREE.Vector3(2.05, 0, 0),
    ])
    tubes.push(new THREE.TubeGeometry(curve, 22, i % 5 === 0 ? 0.007 : 0.0042, 5, false))
  }
  const merged = mergeGeometries(tubes, false)
  tubes.forEach((tube) => tube.dispose())
  return merged
}

export function Join() {
  const root = useRef<THREE.Group>(null)
  const geometry = useMemo(() => buildFibers(), [])
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efe8dc',
        roughness: 0.38,
        metalness: 0.12,
        emissive: '#3a332b',
        emissiveIntensity: 0.18,
      }),
    [],
  )

  useLayoutEffect(() => {
    return () => {
      geometry?.dispose()
      material.dispose()
    }
  }, [geometry, material])

  useFrame((state) => {
    const mobile = state.size.width < 800
    if (!root.current) return
    root.current.position.set(mobile ? 0.1 : 0.15, mobile ? 0.32 : 0.02, 0)
    root.current.scale.setScalar(mobile ? 0.62 : 0.92)
    if (!sceneState.reduced) {
      root.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.012
    }
  })

  if (!geometry) return null

  return (
    <group ref={root}>
      <mesh position={[0, -0.28, 0]}>
        <boxGeometry args={[5.1, 0.045, 0.55]} />
        <meshStandardMaterial color="#1a1916" metalness={0.6} roughness={0.45} />
      </mesh>
      {[-1.55, -0.45, 0.55, 1.45].map((x) => (
        <mesh key={x} position={[x, -0.08, 0]}>
          <cylinderGeometry args={[0.028, 0.034, 0.42, 12]} />
          <meshStandardMaterial color="#8a6d49" metalness={0.9} roughness={0.34} />
        </mesh>
      ))}
      <mesh geometry={geometry} material={material} />
      <mesh position={[2.05, 0, 0]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial color="#f3eadc" emissive="#8a7358" emissiveIntensity={0.35} roughness={0.3} metalness={0.15} />
      </mesh>
      <pointLight position={[2.05, 0.1, 0.4]} intensity={1.6} distance={3.2} color="#ffe1b5" />
    </group>
  )
}
