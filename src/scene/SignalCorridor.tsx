import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EXHIBITS, type Exhibit } from '../data/portfolioData'
import { beamFragment, beamVertex, horizonGridFragment, horizonGridVertex } from './shaders'
import { createExhibitTexture } from './textures'
import { notifyScene, sceneState } from './state'
import { soundEngine } from '../utils/sound'

export const CORRIDOR_Y = -20
export const CORRIDOR_START_Z = -24
export const CORRIDOR_STEP_Z = 6.2

interface ExhibitScreenProps {
  exhibit: Exhibit
  index: number
  side: number
  position: [number, number, number]
  rotationY: number
  onSelect: (id: string) => void
}

function SculptureBadge({ exhibit, side }: { exhibit: Exhibit; side: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!ref.current || sceneState.reduced) return
    const t = state.clock.elapsedTime
    ref.current.rotation.y = t * 0.65
    ref.current.position.y = 0.62 + Math.sin(t * 1.4) * 0.05
  })

  const sideX = -side * 1.92
  return (
    <group ref={ref} position={[sideX, 0.62, 0.28]}>
      {exhibit.sculpture === 'iris' && (
        <mesh>
          <torusGeometry args={[0.32, 0.055, 12, 36]} />
          <meshStandardMaterial color={exhibit.accent} emissive={exhibit.accent} emissiveIntensity={0.55} metalness={0.7} roughness={0.2} />
        </mesh>
      )}
      {exhibit.sculpture === 'canary' && (
        <mesh>
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#ff6b4a" emissive="#ff6b4a" emissiveIntensity={0.85} roughness={0.25} />
        </mesh>
      )}
      {exhibit.sculpture === 'graph' && (
        <mesh>
          <icosahedronGeometry args={[0.3, 1]} />
          <meshStandardMaterial color={exhibit.accent} wireframe emissive={exhibit.accent} emissiveIntensity={0.6} />
        </mesh>
      )}
      {exhibit.sculpture === 'guardrail' && (
        <mesh>
          <boxGeometry args={[0.42, 0.42, 0.42]} />
          <meshStandardMaterial color={exhibit.accent} wireframe emissive={exhibit.accent} emissiveIntensity={0.55} />
        </mesh>
      )}
      {exhibit.sculpture === 'watershed' && (
        <mesh rotation={[0.45, 0, 0]}>
          <torusKnotGeometry args={[0.22, 0.06, 48, 8, 2, 3]} />
          <meshStandardMaterial color={exhibit.accent} emissive={exhibit.accent} emissiveIntensity={0.45} metalness={0.5} roughness={0.3} />
        </mesh>
      )}
      {(exhibit.sculpture === 'rl' || exhibit.sculpture === 'hpx' || exhibit.sculpture === 'wasm') && (
        <mesh>
          <dodecahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color={exhibit.accent} emissive={exhibit.accent} emissiveIntensity={0.55} metalness={0.6} roughness={0.25} />
        </mesh>
      )}
    </group>
  )
}

function ExhibitScreen({ exhibit, index, side, position, rotationY, onSelect }: ExhibitScreenProps) {
  const gl = useThree((s) => s.gl)
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)

  const texture = useMemo(
    () => createExhibitTexture(exhibit, gl.capabilities.getMaxAnisotropy()),
    [exhibit, gl],
  )

  useLayoutEffect(() => {
    return () => {
      texture.dispose()
    }
  }, [texture])

  useFrame((_, dt) => {
    if (!groupRef.current) return
    const targetScale = hovered ? 1.05 : 1.0
    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, dt)
    groupRef.current.scale.setScalar(s)
  })

  const handleOver = useCallback(
    (e: { stopPropagation: () => void }) => {
      e.stopPropagation()
      setHovered(true)
      sceneState.hoveredExhibit = index
      document.body.style.cursor = 'pointer'
      soundEngine.ping(580 + index * 40)
      notifyScene()
    },
    [index],
  )

  const handleOut = useCallback((e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    setHovered(false)
    sceneState.hoveredExhibit = null
    document.body.style.cursor = 'default'
    notifyScene()
  }, [])

  const handleClick = useCallback(
    (e: { stopPropagation: () => void }) => {
      e.stopPropagation()
      soundEngine.ping(820)
      onSelect(exhibit.id)
    },
    [exhibit.id, onSelect],
  )

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      {/* Backing titanium bezel */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[3.42, 2.18, 0.06]} />
        <meshStandardMaterial color="#10131e" metalness={0.85} roughness={0.32} />
      </mesh>
      {/* Accent rim */}
      <mesh position={[0, 0, -0.018]}>
        <boxGeometry args={[3.34, 2.1, 0.02]} />
        <meshStandardMaterial
          color={exhibit.accent}
          emissive={exhibit.accent}
          emissiveIntensity={hovered ? 1.25 : 0.45}
          toneMapped={false}
        />
      </mesh>
      {/* Interactive screen plane (ekran) */}
      <mesh
        name={exhibit.ekranId}
        position={[0, 0, 0.01]}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      >
        <planeGeometry args={[3.22, 2.0]} />
        <meshBasicMaterial map={texture} toneMapped={false} color={hovered ? '#ffffff' : '#dce6ff'} />
      </mesh>
      <SculptureBadge exhibit={exhibit} side={side} />
    </group>
  )
}

export function SignalCorridor({ onProjectClick }: { onProjectClick: (id: string) => void }) {
  const rootRef = useRef<THREE.Group>(null)

  const floorUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAccent: { value: new THREE.Color('#38e8ff') },
    }),
    [],
  )

  const beamUniformsList = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        uTime: { value: 0 },
        uPhase: { value: i * 0.19 },
        uColor: { value: new THREE.Color(i % 2 === 0 ? '#38e8ff' : '#8c7aff') },
      })),
    [],
  )

  useFrame((state) => {
    const p = sceneState.scrollProgress
    if (rootRef.current) {
      rootRef.current.visible =
        p > 0.3 || sceneState.act === 'interlude' || sceneState.act === 'corridor' || sceneState.act === 'archive'
    }
    const t = sceneState.reduced ? 0 : state.clock.elapsedTime
    floorUniforms.uTime.value = t
    floorUniforms.uScroll.value = sceneState.corridorProgress

    const activeEx = EXHIBITS[sceneState.activeExhibit] ?? EXHIBITS[0]
    floorUniforms.uAccent.value.lerp(new THREE.Color(activeEx.accent), 0.08)

    beamUniformsList.forEach((u) => {
      u.uTime.value = t
    })
  })

  return (
    <group ref={rootRef} position={[0, CORRIDOR_Y, 0]}>
      {/* Horizon Energy Grid Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, CORRIDOR_START_Z - 24]}>
        <planeGeometry args={[48, 72, 1, 1]} />
        <shaderMaterial
          vertexShader={horizonGridVertex}
          fragmentShader={horizonGridFragment}
          uniforms={floorUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Architectural Obsidian Corridor Ribs + Vertical Light Beams */}
      {Array.from({ length: 10 }, (_, i) => {
        const z = CORRIDOR_START_Z - i * 5.2
        return (
          <group key={i} position={[0, 0, z]}>
            {/* Left & Right vertical energy beams */}
            <mesh position={[-4.8, 0.8, 0]}>
              <planeGeometry args={[0.045, 5.2]} />
              <shaderMaterial
                vertexShader={beamVertex}
                fragmentShader={beamFragment}
                uniforms={beamUniformsList[i]}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[4.8, 0.8, 0]}>
              <planeGeometry args={[0.045, 5.2]} />
              <shaderMaterial
                vertexShader={beamVertex}
                fragmentShader={beamFragment}
                uniforms={beamUniformsList[i]}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Overhead dark structural beam */}
            <mesh position={[0, 3.35, 0]}>
              <boxGeometry args={[9.8, 0.06, 0.08]} />
              <meshStandardMaterial color="#0b0e18" metalness={0.8} roughness={0.4} />
            </mesh>
          </group>
        )
      })}

      {/* 8 Clickable 3D Exhibit Screens */}
      {EXHIBITS.map((exhibit, idx) => {
        const side = idx % 2 === 0 ? -1 : 1
        const z = CORRIDOR_START_Z - idx * CORRIDOR_STEP_Z
        return (
          <ExhibitScreen
            key={exhibit.id}
            exhibit={exhibit}
            index={idx}
            side={side}
            position={[side * 1.28, 0.15, z]}
            rotationY={-side * 0.2}
            onSelect={onProjectClick}
          />
        )
      })}

      <pointLight position={[0, 2.5, CORRIDOR_START_Z - 10]} intensity={1.4} distance={28} color="#8c7aff" />
      <pointLight position={[0, 2.5, CORRIDOR_START_Z - 32]} intensity={1.4} distance={28} color="#38e8ff" />
    </group>
  )
}
