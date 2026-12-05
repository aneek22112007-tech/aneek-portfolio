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

  const titaniumMat = new THREE.MeshStandardMaterial({
    name: 'BrushedTitanium',
    color: 0x3b445c,
    metalness: 0.78,
    roughness: 0.24,
  })

  const darkAlloyMat = new THREE.MeshStandardMaterial({
    name: 'ObsidianAlloy',
    color: 0x161b28,
    metalness: 0.65,
    roughness: 0.36,
  })

  const cyanTrimMat = new THREE.MeshStandardMaterial({
    name: 'CyanOpticalTrim',
    color: 0x38e8ff,
    emissive: 0x1688a8,
    emissiveIntensity: 0.9,
    metalness: 0.4,
    roughness: 0.2,
  })

  // Chamfered octagonal outer housing
  const outerShape = new THREE.Shape()
  const r = 1.85
  const c = 0.48
  outerShape.moveTo(-r + c, -r)
  outerShape.lineTo(r - c, -r)
  outerShape.lineTo(r, -r + c)
  outerShape.lineTo(r, r - c)
  outerShape.lineTo(r - c, r)
  outerShape.lineTo(-r + c, r)
  outerShape.lineTo(-r, r - c)
  outerShape.lineTo(-r, -r + c)
  outerShape.closePath()

  const innerHole = new THREE.Path()
  innerHole.absarc(0, 0, 1.32, 0, Math.PI * 2, true)
  outerShape.holes.push(innerHole)

  const housingGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.045,
    bevelSegments: 2,
    curveSegments: 48,
  })
  housingGeo.translate(0, 0, -0.14)
  const housing = new THREE.Mesh(housingGeo, titaniumMat)
  housing.name = 'OctagonHousing'
  root.add(housing)

  // Inner calibrated bezel ring
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.075, 18, 72), darkAlloyMat)
  bezel.name = 'InnerBezel'
  bezel.position.z = 0.06
  root.add(bezel)

  // Optical waveguide ring
  const waveRing = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.014, 10, 72), cyanTrimMat)
  waveRing.name = 'OpticalTrimRing'
  waveRing.position.z = 0.12
  root.add(waveRing)

  // 8 corner precision hex bolts
  const boltGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.34, 6)
  boltGeo.rotateX(Math.PI / 2)
  const boltOffsets = [
    [-1.42, -1.42],
    [1.42, -1.42],
    [1.42, 1.42],
    [-1.42, 1.42],
  ]
  boltOffsets.forEach(([x, y], idx) => {
    const bolt = new THREE.Mesh(boltGeo, darkAlloyMat)
    bolt.name = `HousingBolt_${idx}`
    bolt.position.set(x, y, 0)
    root.add(bolt)
  })

  // 24 radial tick markers on the bezel
  const tickGeo = new THREE.BoxGeometry(0.018, 0.075, 0.03)
  for (let i = 0; i < 24; i += 1) {
    const angle = (i / 24) * Math.PI * 2
    const tick = new THREE.Mesh(tickGeo, i % 6 === 0 ? cyanTrimMat : titaniumMat)
    tick.name = `DialTick_${i}`
    tick.position.set(Math.cos(angle) * 1.47, Math.sin(angle) * 1.47, 0.15)
    tick.rotation.z = angle + Math.PI / 2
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
