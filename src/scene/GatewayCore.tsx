import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei/core/Gltf.js'
import * as THREE from 'three'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { watershedFragment, watershedVertex } from './shaders'
import { sceneState } from './state'

const MODEL_URL = `${import.meta.env.BASE_URL}models/gateway-core.glb`
const BLADES = 14
const PACKETS = 14

function makeIrisBladeGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(0.06, 0.018)
  shape.bezierCurveTo(0.02, 0.22, -0.14, 0.38, -0.42, 0.32)
  shape.bezierCurveTo(-0.72, 0.24, -0.94, 0.12, -1.06, 0.01)
  shape.bezierCurveTo(-0.88, -0.06, -0.62, -0.11, -0.32, -0.08)
  shape.bezierCurveTo(-0.08, -0.05, 0.02, -0.02, 0.06, 0.018)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
    curveSegments: 8,
  })
  geo.translate(0, 0, -0.009)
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
  const cubeGroupRef = useRef<THREE.Group>(null)
  const packetsRef = useRef<THREE.InstancedMesh>(null)
  const pivots = useRef<(THREE.Group | null)[]>([])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const clonedModel = useMemo(() => gltf.scene.clone(true), [gltf.scene])
  const bladeGeo = useMemo(() => makeIrisBladeGeometry(), [])
  const bladeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4e5b78',
        metalness: 0.88,
        roughness: 0.25,
        envMapIntensity: 1.4,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    [],
  )

  const cubeEdgeGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.36, 0.36, 0.36)), [])

  const watershedUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color('#2ce6b5') },
      uSecondary: { value: new THREE.Color('#f5b749') },
    }),
    [],
  )

  useLayoutEffect(() => {
    return () => {
      bladeGeo.dispose()
      bladeMat.dispose()
      cubeEdgeGeo.dispose()
    }
  }, [bladeGeo, bladeMat, cubeEdgeGeo])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const root = rootRef.current
    if (!root) return

    const mobile = state.size.width < 820
    const targetX = mobile ? 0.0 : 1.52
    const targetY = mobile ? 0.92 : 0.02
    const targetScale = mobile ? 0.52 : 0.76

    root.position.x = THREE.MathUtils.damp(root.position.x, targetX, 4, dt)
    root.position.y = THREE.MathUtils.damp(root.position.y, targetY, 4, dt)
    root.scale.setScalar(THREE.MathUtils.damp(root.scale.x, targetScale, 4, dt))

    root.visible = sceneState.scrollProgress < 0.45

    const mx = sceneState.reduced ? 0 : sceneState.pointerX * 0.14
    const my = sceneState.reduced ? 0 : sceneState.pointerY * 0.1
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, -0.32 + mx, 3.5, dt)
    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, 0.1 - my, 3.5, dt)

    // Mechanical iris blades subtly sweep on scroll
    const scrollAperture = THREE.MathUtils.clamp(0.28 + sceneState.scrollProgress * 2.0, 0.28, 0.65)
    const breathe = sceneState.reduced ? 0 : Math.sin(t * 0.85) * 0.025
    const ap = scrollAperture + breathe
    pivots.current.forEach((p, idx) => {
      if (!p) return
      const base = (idx / BLADES) * Math.PI * 2
      p.rotation.z = base + ap * 0.9
    })

    if (!sceneState.reduced) {
      if (ringARef.current) {
        ringARef.current.rotation.x = 0.65 + t * 0.22
        ringARef.current.rotation.y = t * 0.16
      }
      if (ringBRef.current) {
        ringBRef.current.rotation.y = -0.45 - t * 0.2
        ringBRef.current.rotation.z = t * 0.14
      }
      if (cubeGroupRef.current) {
        cubeGroupRef.current.rotation.x = t * 0.45
        cubeGroupRef.current.rotation.y = t * 0.6
        cubeGroupRef.current.position.y = -0.78 + Math.sin(t * 1.3) * 0.05
      }
    }

    watershedUniforms.uTime.value = sceneState.reduced ? 0 : t

    const mesh = packetsRef.current
    if (mesh) {
      const count = sceneState.isMobile ? 8 : PACKETS
      for (let i = 0; i < PACKETS; i += 1) {
        if (i >= count) {
          dummy.scale.setScalar(0)
          dummy.updateMatrix()
          mesh.setMatrixAt(i, dummy.matrix)
          continue
        }
        const lane = (i % 3) - 1
        const speed = 0.55 + (i % 5) * 0.11
        const phase = ((t * speed + i * 0.37) % 1) * 5.8 - 2.9
        dummy.position.set(phase, lane * 0.075, (i % 2 === 0 ? 1 : -1) * 0.04)
        dummy.scale.set(0.18, 0.01, 0.01)
        dummy.rotation.set(0, 0, 0)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group ref={rootRef} position={[1.52, 0.02, 0]} scale={0.76}>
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
            position={[Math.cos(base) * 1.12, Math.sin(base) * 1.12, (i - BLADES / 2) * 0.0025]}
          >
            <mesh geometry={bladeGeo} material={bladeMat} />
          </group>
        )
      })}

      {/* Concept 3: Observatory Gyroscopic Gimbal Rings */}
      <mesh ref={ringARef} rotation={[0.65, 0.2, 0]}>
        <torusGeometry args={[1.68, 0.02, 16, 96]} />
        <meshStandardMaterial color="#a6bbd9" metalness={0.92} roughness={0.18} envMapIntensity={1.6} />
      </mesh>
      <mesh ref={ringBRef} rotation={[-0.45, 0.5, 0]}>
        <torusGeometry args={[1.86, 0.014, 14, 96]} />
        <meshStandardMaterial
          color="#38e8ff"
          emissive="#158ba8"
          emissiveIntensity={0.65}
          metalness={0.75}
          roughness={0.22}
        />
      </mesh>

      {/* Smooth Translucent Topographic Watershed Core */}
      <mesh position={[0, 0, -0.14]}>
        <sphereGeometry args={[0.66, 64, 64]} />
        <shaderMaterial
          vertexShader={watershedVertex}
          fragmentShader={watershedFragment}
          uniforms={watershedUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Concept 1: Isolated Quarantined Amber Canary Cube */}
      <group ref={cubeGroupRef} position={[1.18, -0.78, 0.52]}>
        <lineSegments geometry={cubeEdgeGeo}>
          <lineBasicMaterial color="#ffb457" transparent opacity={0.75} />
        </lineSegments>
        <mesh>
          <boxGeometry args={[0.35, 0.35, 0.35]} />
          <meshStandardMaterial
            color="#38445c"
            transparent
            opacity={0.22}
            roughness={0.1}
            metalness={0.5}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial
            color="#ff9d3b"
            emissive="#ff6b2b"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Streaming Optical Agent Packets */}
      <instancedMesh ref={packetsRef} args={[undefined, undefined, PACKETS]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#38e8ff" toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
