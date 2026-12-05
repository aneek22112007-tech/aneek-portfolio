import { Suspense, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei/core/Environment.js'
import { Lightformer } from '@react-three/drei/core/Lightformer.js'
import * as THREE from 'three'
import { GatewayCore } from './GatewayCore'
import { ParallelDag } from './ParallelDag'
import { CORRIDOR_START_Z, CORRIDOR_STEP_Z, CORRIDOR_Y, SignalCorridor } from './SignalCorridor'
import { SpaceField } from './SpaceField'
import { EXHIBITS } from '../data/portfolioData'
import { sceneState } from './state'

function computeCameraTarget(targetPos: THREE.Vector3, targetLook: THREE.Vector3) {
  const p = THREE.MathUtils.clamp(sceneState.scrollProgress, 0, 1)
  const cp = sceneState.corridorProgress

  // Inside the 3D Signal Corridor (#work): glide directly down the screen lane
  if (sceneState.act === 'corridor' || (cp > 0.001 && cp < 0.999)) {
    const idx = cp * Math.max(EXHIBITS.length - 1, 1)
    const activeIdx = Math.round(idx)
    const side = activeIdx % 2 === 0 ? -1 : 1
    const zScreen = CORRIDOR_START_Z - idx * CORRIDOR_STEP_Z
    const camX = side * (sceneState.isMobile ? 0.08 : 0.28)
    targetPos.set(camX, CORRIDOR_Y + 0.24, zScreen + (sceneState.isMobile ? 6.6 : 5.75))
    targetLook.set(side * (sceneState.isMobile ? 0.15 : 0.42), CORRIDOR_Y + 0.14, zScreen)
    return
  }

  // Before corridor (Hero -> About -> GitHub -> Skills -> Interlude)
  if (sceneState.act === 'hero' || p < 0.14) {
    const t = THREE.MathUtils.smoothstep(p / 0.14, 0, 1)
    targetPos.set(
      THREE.MathUtils.lerp(0.0, -0.75, t),
      THREE.MathUtils.lerp(0.15, 0.35, t),
      THREE.MathUtils.lerp(5.2, 4.0, t),
    )
    targetLook.set(THREE.MathUtils.lerp(0.55, 0.7, t), 0.0, 0.0)
    return
  }

  if (sceneState.act === 'about' || sceneState.act === 'github' || sceneState.act === 'skills' || p < 0.34) {
    const t = THREE.MathUtils.smoothstep((p - 0.14) / 0.2, 0, 1)
    targetPos.set(
      THREE.MathUtils.lerp(-0.75, 0.25, t),
      THREE.MathUtils.lerp(0.35, -6.5, t),
      THREE.MathUtils.lerp(4.0, -6.2, t),
    )
    targetLook.set(0.0, THREE.MathUtils.lerp(0.0, -7.2, t), THREE.MathUtils.lerp(0.0, -13.0, t))
    return
  }

  if (sceneState.act === 'interlude' || cp <= 0.001) {
    targetPos.set(0.0, CORRIDOR_Y + 0.4, CORRIDOR_START_Z + 5.2)
    targetLook.set(-0.55, CORRIDOR_Y + 0.15, CORRIDOR_START_Z)
    return
  }

  // Archive & Footer after corridor
  const endZ = CORRIDOR_START_Z - (EXHIBITS.length - 1) * CORRIDOR_STEP_Z
  targetPos.set(0.0, CORRIDOR_Y + 1.4, endZ - 2.5)
  targetLook.set(0.0, CORRIDOR_Y + 0.4, endZ - 14.0)
}

export function Experience({ onProjectClick }: { onProjectClick: (id: string) => void }) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const desiredPos = useMemo(() => new THREE.Vector3(), [])
  const desiredLook = useMemo(() => new THREE.Vector3(), [])
  const smoothLook = useRef(new THREE.Vector3(0.55, 0, 0))

  useFrame((_, dt) => {
    const lambda = sceneState.reduced ? 20 : 4.8
    computeCameraTarget(desiredPos, desiredLook)

    const pxOffset = sceneState.reduced ? 0 : sceneState.pointerX * (sceneState.isMobile ? 0.06 : 0.18)
    const pyOffset = sceneState.reduced ? 0 : sceneState.pointerY * (sceneState.isMobile ? 0.04 : 0.12)

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x + pxOffset, lambda, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y + pyOffset, lambda, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, lambda, dt)

    smoothLook.current.x = THREE.MathUtils.damp(smoothLook.current.x, desiredLook.x, lambda, dt)
    smoothLook.current.y = THREE.MathUtils.damp(smoothLook.current.y, desiredLook.y, lambda, dt)
    smoothLook.current.z = THREE.MathUtils.damp(smoothLook.current.z, desiredLook.z, lambda, dt)
    camera.lookAt(smoothLook.current)

    const targetDpr = sceneState.quality === 0 ? 1 : Math.min(window.devicePixelRatio || 1, sceneState.isMobile ? 1.25 : 1.5)
    if (Math.abs(gl.getPixelRatio() - targetDpr) > 0.05) {
      gl.setPixelRatio(targetDpr)
    }
  })

  return (
    <>
      <color attach="background" args={['#02030a']} />
      <fog attach="fog" args={['#02030a', 16, 56]} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#dceaff" position={[0, 5, 4]} scale={[12, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.8} color="#38e8ff" position={[-6, 1, 3]} scale={[4, 10, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#f5b749" position={[6, -2, 3]} scale={[4, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.5} color="#5842d8" position={[0, -5, -2]} scale={[14, 6, 1]} target={[0, 0, 0]} />
      </Environment>
      <hemisphereLight args={['#c8dcff', '#0c1024', 0.85]} />
      <directionalLight position={[4.5, 5.5, 6.5]} intensity={1.9} color="#eef6ff" />
      <directionalLight position={[-5, 2.5, 3]} intensity={1.05} color="#6b5cff" />

      <SpaceField />

      <Suspense fallback={null}>
        <GatewayCore />
      </Suspense>
      <ParallelDag />
      <SignalCorridor onProjectClick={onProjectClick} />
    </>
  )
}
