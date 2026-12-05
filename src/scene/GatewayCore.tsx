import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei/core/Gltf.js'
import * as THREE from 'three'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { watershedFragment, watershedVertex } from './shaders'
import { sceneState } from './state'

const MODEL_URL = `${import.meta.env.BASE_URL}models/gateway-core.glb`
const BLADES = 14
const PACKETS = 18

function makeIrisBladeGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(0.08, 0.02)
  shape.bezierCurveTo(0.02, 0.24, -0.16, 0.42, -0.45, 0.36)
  shape.bezierCurveTo(-0.78, 0.28, -1.02, 0.14, -1.16, 0.01)
  shape.bezierCurveTo(-0.98, -0.07, -0.68, -0.13, -0.36, -0.1)
  shape.bezierCurveTo(-0.1, -0.06, 0.02, -0.02, 0.08, 0.02)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 1,
    curveSegments: 8,
  })
  geo.translate(0, 0, -0.012)
  geo.computeVertexNormals()
  return geo
}

useGLTF.preload(MODEL_URL, false, false, (loader) => {
  loader.setMeshoptDecoder(MeshoptDecoder)
})

export function GatewayCore() {
  const gltf = useGLTF(MODEL_URL, false, false, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder)
  })
  const rootRef = useRef<THREE.Group>(null)
  const ringARef = useRef<THREE.Mesh>(null)
  const ringBRef = useRef<THREE.Mesh>(null)
  const cubeRef = useRef<THREE.Mesh>(null)
  const packetsRef = useRef<THREE.InstancedMesh>(null)
  const pivots = useRef<(THREE.Group | null)[]>([])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const clonedModel = useMemo(() => gltf.scene.clone(true), [gltf.scene])
  const bladeGeo = useMemo(() => makeIrisBladeGeometry(), [])
  const bladeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#202634',
        metalness: 0.85,
        roughness: 0.28,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    [],
  )

  const watershedUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uQuality: { value: 1 },
      uPrimary: { value: new THREE.Color('#2ce6b5') },
      uSecondary: { value: new THREE.Color('#f5b749') },
    }),
    [],
  )

  useLayoutEffect(() => {
    return () => {
      bladeGeo.dispose()
      bladeMat.dispose()
    }
  }, [bladeGeo, bladeMat])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const root = rootRef.current
    if (!root) return

    const mobile = state.size.width < 820
    const targetX = mobile ? 0 : 1.38
    const targetY = mobile ? 0.88 : -0.04
    const targetScale = mobile ? 0.56 : 0.88

    root.position.x = THREE.MathUtils.damp(root.position.x, targetX, 4, dt)
    root.position.y = THREE.MathUtils.damp(root.position.y, targetY, 4, dt)
    root.scale.setScalar(THREE.MathUtils.damp(root.scale.x, targetScale, 4, dt))

    // Hide cleanly once camera dives deep into the corridor
    root.visible = sceneState.scrollProgress < 0.52

    const mx = sceneState.reduced ? 0 : sceneState.pointerX * 0.14
    const my = sceneState.reduced ? 0 : sceneState.pointerY * 0.1
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, -0.34 + mx, 3.5, dt)
    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, 0.12 - my, 3.5, dt)

    // Aperture opens/breathes gently on scroll from Hero -> About
    const scrollAperture = THREE.MathUtils.clamp(0.18 + sceneState.scrollProgress * 2.2, 0.18, 0.65)
    const breathe = sceneState.reduced ? 0 : Math.sin(t * 0.9) * 0.025
    const ap = scrollAperture + breathe
    pivots.current.forEach((p, idx) => {
      if (!p) return
      const base = (idx / BLADES) * Math.PI * 2
      p.rotation.z = base + ap * 0.95
    })

    if (!sceneState.reduced) {
      if (ringARef.current) {
        ringARef.current.rotation.x = 0.65 + t * 0.24
        ringARef.current.rotation.y = t * 0.18
      }
      if (ringBRef.current) {
        ringBRef.current.rotation.y = -0.45 - t * 0.22
        ringBRef.current.rotation.z = t * 0.15
      }
      if (cubeRef.current) {
        cubeRef.current.rotation.x = t * 0.55
        cubeRef.current.rotation.y = t * 0.72
        cubeRef.current.position.y = -0.82 + Math.sin(t * 1.4) * 0.06
      }
    }

    watershedUniforms.uTime.value = sceneState.reduced ? 0 : t
    watershedUniforms.uQuality.value = sceneState.quality

    const mesh = packetsRef.current
    if (mesh) {
      const count = sceneState.isMobile ? 10 : PACKETS
      for (let i = 0; i < PACKETS; i += 1) {
        if (i >= count) {
          dummy.scale.setScalar(0)
          dummy.updateMatrix()
          mesh.setMatrixAt(i, dummy.matrix)
          continue
        }
        const lane = (i % 3) - 1
        const speed = 0.65 + (i % 5) * 0.12
        const phase = ((t * speed + i * 0.37) % 1) * 7.2 - 3.6
        dummy.position.set(phase, lane * 0.085, (i % 2 === 0 ? 1 : -1) * 0.05)
        dummy.scale.set(0.22, 0.012, 0.012)
        dummy.rotation.set(0, 0, 0)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group ref={rootRef} position={[1.38, -0.04, 0]}>
      <primitive object={clonedModel} />

      {/* Mechanical Fail-Closed Iris Blades */}
      {Array.from({ length: BLADES }, (_, i) => {
        const base = (i / BLADES) * Math.PI * 2
        return (
          <group
            key={i}
            ref={(el) => {
              pivots.current[i] = el
            }}
            position={[Math.cos(base) * 1.24, Math.sin(base) * 1.24, (i - BLADES / 2) * 0.0028]}
          >
            <mesh geometry={bladeGeo} material={bladeMat} />
          </group>
        )
      })}

      {/* Concept 3: Observatory Gyroscopic Gimbal Rings */}
      <mesh ref={ringARef} rotation={[0.65, 0.2, 0]}>
        <torusGeometry args={[2.16, 0.022, 14, 88]} />
        <meshStandardMaterial color="#8fa8c8" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh ref={ringBRef} rotation={[-0.45, 0.5, 0]}>
        <torusGeometry args={[2.36, 0.016, 12, 88]} />
        <meshStandardMaterial color="#38e8ff" emissive="#12728c" emissiveIntensity={0.45} metalness={0.6} roughness={0.25} />
      </mesh>

      {/* Translucent Topographic Watershed Core */}
      <mesh position={[0, 0, -0.22]}>
        <icosahedronGeometry args={[0.72, 4]} />
        <shaderMaterial
          vertexShader={watershedVertex}
          fragmentShader={watershedFragment}
          uniforms={watershedUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Concept 1: Isolated Quarantined Amber Canary Cube */}
      <group position={[1.32, -0.82, 0.58]}>
        <mesh ref={cubeRef}>
          <boxGeometry args={[0.38, 0.38, 0.38]} />
          <meshPhysicalMaterial
            color="#9faec8"
            transparent
            opacity={0.28}
            roughness={0.12}
            metalness={0.1}
            transmission={0.65}
            thickness={0.4}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color="#ff9d3b" emissive="#ff6b2b" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      </group>

      {/* Streaming Optical Agent Packets */}
      <instancedMesh ref={packetsRef} args={[undefined, undefined, PACKETS]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#38e8ff" toneMapped={false} />
      </instancedMesh>

      <pointLight position={[0.2, 0.1, 1.2]} intensity={1.8} distance={6} color="#38e8ff" />
      <pointLight position={[1.32, -0.82, 0.7]} intensity={1.2} distance={3} color="#ff8e3c" />
    </group>
  )
}
