import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { horizonGridFragment, horizonGridVertex, starfieldFragment, starfieldVertex } from './shaders'
import { sceneState } from './state'

export function SpaceField() {
  const gl = useThree((s) => s.gl)
  const pointsRef = useRef<THREE.Points>(null)
  const count = sceneState.isMobile ? 260 : 620

  const { geometry, starUniforms, gridUniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i += 1) {
      // Deterministic golden-ratio distribution across cosmic volume
      const u = (i * 0.61803398875) % 1
      const v = ((i * 0.38196601125) + 0.17) % 1
      const w = ((i * 0.75487766625) + 0.31) % 1
      positions[i * 3] = (u - 0.5) * 30
      positions[i * 3 + 1] = (v - 0.5) * 28 - 4
      positions[i * 3 + 2] = -2 - w * 32
      sizes[i] = 1.4 + (i % 5) * 0.55
      phases[i] = w
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

    return {
      geometry: geo,
      starUniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.5) },
      },
      gridUniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uAccent: { value: new THREE.Color('#38e8ff') },
      },
    }
  }, [count, gl])

  useLayoutEffect(() => {
    return () => {
      geometry.dispose()
    }
  }, [geometry])

  useFrame((state) => {
    const t = sceneState.reduced ? 0 : state.clock.elapsedTime
    starUniforms.uTime.value = t
    starUniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 1.5)
    gridUniforms.uTime.value = t
    gridUniforms.uScroll.value = sceneState.scrollProgress
    if (pointsRef.current && !sceneState.reduced) {
      pointsRef.current.rotation.y = sceneState.pointerX * 0.04
    }
  })

  return (
    <group>
      <points ref={pointsRef} geometry={geometry}>
        <shaderMaterial
          vertexShader={starfieldVertex}
          fragmentShader={starfieldFragment}
          uniforms={starUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Subtle architectural perspective grid floor beneath Hero & Gateway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, -6]}>
        <planeGeometry args={[46, 36, 1, 1]} />
        <shaderMaterial
          vertexShader={horizonGridVertex}
          fragmentShader={horizonGridFragment}
          uniforms={gridUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
