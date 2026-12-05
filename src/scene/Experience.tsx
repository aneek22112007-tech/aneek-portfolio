import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Cut } from './Cut'
import { Iris } from './Iris'
import { Join } from './Join'
import { sceneState } from './state'

const poses = {
  iris: { p: new THREE.Vector3(0.04, 0.04, 4.55), t: new THREE.Vector3(0.72, 0.0, 0) },
  cut: { p: new THREE.Vector3(0.2, 0.78, 3.45), t: new THREE.Vector3(0.2, -0.02, 0) },
  join: { p: new THREE.Vector3(-0.25, 0.32, 3.85), t: new THREE.Vector3(0.35, 0.02, 0) },
}

export function Experience() {
  const iris = useRef<THREE.Group>(null)
  const cut = useRef<THREE.Group>(null)
  const join = useRef<THREE.Group>(null)
  const shown = useRef({ iris: 1, cut: 0, join: 0 })
  const look = useRef(new THREE.Vector3(0.72, 0, 0))
  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)

  useFrame((_, dt) => {
    const lambda = sceneState.reduced ? 18 : 2.5
    const mode = sceneState.mode === 'idle' ? null : sceneState.mode
    if (mode) {
      shown.current.iris = THREE.MathUtils.damp(shown.current.iris, mode === 'iris' ? 1 : 0, lambda, dt)
      shown.current.cut = THREE.MathUtils.damp(shown.current.cut, mode === 'cut' ? 1 : 0, lambda, dt)
      shown.current.join = THREE.MathUtils.damp(shown.current.join, mode === 'join' ? 1 : 0, lambda, dt)
    }

    const weights = shown.current
    const leader =
      weights.cut >= weights.iris && weights.cut >= weights.join
        ? 'cut'
        : weights.join >= weights.iris && weights.join >= weights.cut
          ? 'join'
          : 'iris'

    if (iris.current) iris.current.visible = leader === 'iris'
    if (cut.current) cut.current.visible = leader === 'cut'
    if (join.current) join.current.visible = leader === 'join'

    const pose = poses[leader]
    const mobile = window.innerWidth < 800
    const px = mobile ? pose.p.x * 0.15 : pose.p.x
    const py = mobile ? pose.p.y + 0.18 : pose.p.y
    const pz = mobile ? pose.p.z * 1.05 : pose.p.z
    const tx = mobile ? pose.t.x * 0.12 : pose.t.x
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px, lambda, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, py, lambda, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pz, lambda, dt)
    look.current.x = THREE.MathUtils.damp(look.current.x, tx, lambda, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, pose.t.y, lambda, dt)
    camera.lookAt(look.current)

    const cap = sceneState.quality === 0 ? 1 : Math.min(window.devicePixelRatio, 1.5)
    if (Math.abs(gl.getPixelRatio() - cap) > 0.05) gl.setPixelRatio(cap)
  })

  return (
    <>
      <color attach="background" args={['#0e0d0b']} />
      <hemisphereLight args={['#f4ecdf', '#1c1814', 0.48]} />
      <directionalLight position={[2.4, 3.2, 4.4]} intensity={1.55} color="#fff6ec" />
      <directionalLight position={[-3.4, 0.2, 1.6]} intensity={0.32} color="#8ea0a6" />
      <group ref={iris}>
        <Iris />
      </group>
      <group ref={cut} visible={false}>
        <Cut />
      </group>
      <group ref={join} visible={false}>
        <Join />
      </group>
    </>
  )
}
