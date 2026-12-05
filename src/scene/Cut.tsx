import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { cutFragment, cutVertex } from './shaders'
import { sceneState } from './state'

export function Cut() {
  const root = useRef<THREE.Group>(null)
  const uniforms = useMemo(() => ({ uQuality: { value: 1 } }), [])

  useFrame((state) => {
    const mobile = state.size.width < 800
    uniforms.uQuality.value = sceneState.quality
    if (!root.current) return
    root.current.position.set(mobile ? 0 : 0.35, mobile ? 0.28 : -0.05, 0)
    root.current.scale.setScalar(mobile ? 0.72 : 1)
    if (!sceneState.reduced) {
      root.current.rotation.y = 0.28 + Math.sin(state.clock.elapsedTime * 0.15) * 0.03
    }
  })

  return (
    <group ref={root} rotation={[0, 0.28, 0]}>
      <mesh rotation={[-0.72, 0.15, 0.04]} position={[0, 0.05, 0]}>
        <planeGeometry args={[3.5, 1.55, sceneState.quality ? 80 : 40, sceneState.quality ? 36 : 18]} />
        <shaderMaterial
          vertexShader={cutVertex}
          fragmentShader={cutFragment}
          uniforms={uniforms}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight position={[0.2, 0.4, 1.1]} intensity={4} distance={6} color="#9fd0dc" />
    </group>
  )
}
