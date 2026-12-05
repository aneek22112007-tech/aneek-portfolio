import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { sceneState } from './state'

interface DagNode {
  pos: THREE.Vector3
  canary: boolean
  phase: number
}

function buildDagGraph() {
  const nodes: DagNode[] = []
  const lanes = [-1.4, -0.7, 0, 0.7, 1.4]
  const cols = [-3.2, -1.6, 0, 1.6, 3.2]

  cols.forEach((cx, ci) => {
    lanes.forEach((ly, li) => {
      if ((ci === 0 || ci === 4) && Math.abs(ly) > 0.75) return
      const z = Math.sin(ci * 1.1 + li * 0.9) * 0.55
      nodes.push({
        pos: new THREE.Vector3(cx, ly * 0.85, z),
        canary: ci === 2 && li === 3,
        phase: ci * 0.55 + li * 0.35,
      })
    })
  })

  const tubes: THREE.TubeGeometry[] = []
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i].pos
      const b = nodes[j].pos
      const dx = b.x - a.x
      if (dx > 1.0 && dx < 1.9 && Math.abs(b.y - a.y) < 1.2) {
        const mid = a.clone().lerp(b, 0.5)
        mid.z += 0.16
        const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
        tubes.push(new THREE.TubeGeometry(curve, 12, 0.011, 5, false))
      }
    }
  }

  const edgeGeo = mergeGeometries(tubes, false)
  tubes.forEach((t) => t.dispose())
  return { nodes, edgeGeo }
}

export function ParallelDag() {
  const groupRef = useRef<THREE.Group>(null)
  const nodesRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const baseColor = useMemo(() => new THREE.Color('#202b40'), [])
  const pulseColor = useMemo(() => new THREE.Color('#38e8ff'), [])
  const canaryColor = useMemo(() => new THREE.Color('#ff5d47'), [])
  const tempColor = useMemo(() => new THREE.Color(), [])

  const { nodes, edgeGeo } = useMemo(() => buildDagGraph(), [])

  const edgeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2c4166',
        emissive: '#10344c',
        emissiveIntensity: 0.65,
        roughness: 0.3,
        metalness: 0.6,
      }),
    [],
  )

  useLayoutEffect(() => {
    return () => {
      edgeGeo?.dispose()
      edgeMat.dispose()
    }
  }, [edgeGeo, edgeMat])

  useFrame((state, dt) => {
    const group = groupRef.current
    if (!group) return
    const p = sceneState.scrollProgress
    group.visible = p > 0.1 && p < 0.72

    const t = state.clock.elapsedTime
    const mx = sceneState.reduced ? 0 : sceneState.pointerX * 0.12
    const my = sceneState.reduced ? 0 : sceneState.pointerY * 0.08
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, mx - 0.08, 3, dt)
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, my + 0.14, 3, dt)

    const inst = nodesRef.current
    if (inst) {
      nodes.forEach((node, idx) => {
        const wave = sceneState.reduced ? 0.5 : Math.sin(t * 2.1 - node.phase) * 0.5 + 0.5
        const s = node.canary ? 0.24 + wave * 0.05 : 0.18 + wave * 0.04
        dummy.position.copy(node.pos)
        if (!sceneState.reduced) {
          dummy.position.z += Math.sin(t * 0.9 + node.phase) * 0.06
        }
        dummy.scale.set(s, s * 0.38, s)
        dummy.rotation.set(0.25, t * 0.2 + node.phase, 0)
        dummy.updateMatrix()
        inst.setMatrixAt(idx, dummy.matrix)

        if (node.canary) {
          tempColor.copy(canaryColor).multiplyScalar(0.85 + wave * 0.65)
        } else {
          tempColor.copy(baseColor).lerp(pulseColor, Math.pow(wave, 3.0) * 0.85)
        }
        inst.setColorAt(idx, tempColor)
      })
      inst.instanceMatrix.needsUpdate = true
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true
    }
  })

  return (
    <group ref={groupRef} position={[0, -7.2, -13]} scale={0.95}>
      {edgeGeo && <mesh geometry={edgeGeo} material={edgeMat} />}
      <instancedMesh ref={nodesRef} args={[undefined, undefined, nodes.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.22} metalness={0.65} toneMapped={false} />
      </instancedMesh>
      <pointLight position={[0, 1.5, 2]} intensity={1.8} distance={10} color="#38e8ff" />
      <pointLight position={[0, -0.6, 1]} intensity={1.1} distance={6} color="#ff6b4a" />
    </group>
  )
}
