import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor.js'
import * as THREE from 'three'
import { Experience } from './Experience'
import { sceneState } from './state'

type Props = {
  live: boolean
}

export function Scene({ live }: Props) {
  const initialQuality = sceneState.quality
  return (
    <div className="webgl" aria-hidden="true">
      <Canvas
        dpr={initialQuality ? [1, 1.5] : 1}
        frameloop={live ? 'always' : 'never'}
        gl={{
          antialias: initialQuality === 1,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0.04, 0.04, 4.55], fov: 32, near: 0.1, far: 30 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.08
        }}
      >
        <PerformanceMonitor
          ms={300}
          flipflops={2}
          onDecline={() => {
            sceneState.quality = 0
          }}
        />
        <Experience />
      </Canvas>
      <div className="vignette" />
    </div>
  )
}
