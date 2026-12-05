import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor.js'
import * as THREE from 'three'
import { Experience } from './Experience'
import { sceneState } from './state'

interface SceneProps {
  live: boolean
  onProjectClick: (id: string) => void
}

export function Scene({ live, onProjectClick }: SceneProps) {
  const initialQuality = sceneState.quality
  return (
    <div className="webgl-layer" aria-hidden="true">
      <Canvas
        dpr={initialQuality ? [1, 1.5] : 1}
        frameloop={live ? 'always' : 'never'}
        gl={{
          antialias: initialQuality === 1,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0.15, 5.2], fov: 44, near: 0.1, far: 80 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.08
        }}
      >
        <PerformanceMonitor
          ms={280}
          flipflops={2}
          onDecline={() => {
            sceneState.quality = 0
          }}
        />
        <Experience onProjectClick={onProjectClick} />
      </Canvas>
      <div className="webgl-vignette" />
    </div>
  )
}
