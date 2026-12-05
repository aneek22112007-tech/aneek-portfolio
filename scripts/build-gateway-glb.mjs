import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, meshopt, prune, quantize } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'

if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf
        if (typeof this.onloadend === 'function') this.onloadend()
        if (typeof this.onload === 'function') this.onload({ target: this })
      })
    }
  }
}

function buildProceduralGatewayScene() {
  const root = new THREE.Group()
  root.name = 'GatewayCoreRoot'

  const brushedTitanium = new THREE.MeshStandardMaterial({
    name: 'BrushedTitanium',
    color: 0x7c8aa6,
    metalness: 0.9,
    roughness: 0.22,
  })

  const darkGraphite = new THREE.MeshStandardMaterial({
    name: 'DarkGraphite',
    color: 0x2a3142,
    metalness: 0.84,
    roughness: 0.3,
  })

  const cyanTrimMat = new THREE.MeshStandardMaterial({
    name: 'CyanOpticalTrim',
    color: 0x38e8ff,
    emissive: 0x1aa8c8,
    emissiveIntensity: 1.0,
    metalness: 0.35,
    roughness: 0.2,
  })

  // Sleek circular stepped precision lens-barrel housing (no bulky black slab)
  const ringProfile = new THREE.Shape()
  ringProfile.absarc(0, 0, 1.46, 0, Math.PI * 2, false)
  const hole = new THREE.Path()
  hole.absarc(0, 0, 1.18, 0, Math.PI * 2, true)
  ringProfile.holes.push(hole)

  const mainHousingGeo = new THREE.ExtrudeGeometry(ringProfile, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 72,
  })
  mainHousingGeo.translate(0, 0, -0.1)
  const mainHousing = new THREE.Mesh(mainHousingGeo, darkGraphite)
  mainHousing.name = 'MachinedRingHousing'
  root.add(mainHousing)

  // Outer brushed-titanium chamfered collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.055, 20, 96), brushedTitanium)
  collar.name = 'OuterCollar'
  collar.position.z = 0.04
  root.add(collar)

  // Inner stepped bezel
  const innerBezel = new THREE.Mesh(new THREE.TorusGeometry(1.19, 0.042, 18, 84), brushedTitanium)
  innerBezel.name = 'InnerBezel'
  innerBezel.position.z = 0.08
  root.add(innerBezel)

  // Cyan optical waveguide filament
  const waveRing = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.011, 10, 84), cyanTrimMat)
  waveRing.name = 'OpticalTrimRing'
  waveRing.position.z = 0.105
  root.add(waveRing)

  // 8 precision hex fasteners around collar
  const boltGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.26, 6)
  boltGeo.rotateX(Math.PI / 2)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8
    const bolt = new THREE.Mesh(boltGeo, brushedTitanium)
    bolt.name = `CollarBolt_${i}`
    bolt.position.set(Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0.02)
    root.add(bolt)
  }

  // 36 graduated dial ticks
  const tickGeo = new THREE.BoxGeometry(0.012, 0.055, 0.018)
  for (let i = 0; i < 36; i += 1) {
    const angle = (i / 36) * Math.PI * 2
    const isMajor = i % 9 === 0
    const tick = new THREE.Mesh(tickGeo, isMajor ? cyanTrimMat : brushedTitanium)
    tick.name = `DialTick_${i}`
    tick.position.set(Math.cos(angle) * 1.34, Math.sin(angle) * 1.34, 0.13)
    tick.rotation.z = angle + Math.PI / 2
    if (isMajor) tick.scale.set(1.4, 1.4, 1.2)
    root.add(tick)
  }

  return root
}

async function main() {
  await MeshoptEncoder.ready
  const scene = new THREE.Scene()
  scene.add(buildProceduralGatewayScene())

  const exporter = new GLTFExporter()
  const rawBuffer = await new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (res) => resolve(Buffer.from(res)),
      reject,
      { binary: true },
    )
  })

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.encoder': MeshoptEncoder,
  })
  const doc = await io.readBinary(new Uint8Array(rawBuffer))
  await doc.transform(
    dedup(),
    prune(),
    quantize(),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  )

  const outDir = path.resolve(process.cwd(), 'public/models')
  fs.mkdirSync(outDir, { recursive: true })
  const outPath = path.join(outDir, 'gateway-core.glb')
  const glbBytes = await io.writeBinary(doc)
  fs.writeFileSync(outPath, glbBytes)
  console.log(`Wrote Meshopt-compressed ${outPath} (${(glbBytes.byteLength / 1024).toFixed(2)} KB)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
