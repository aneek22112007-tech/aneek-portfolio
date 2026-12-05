export const horizonGridVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

export const horizonGridFragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uAccent;

  void main() {
    vec2 coord = vWorldPos.xz * 0.65;
    vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
    float line = min(grid.x, grid.y);
    float gridMask = 1.0 - min(line, 1.0);

    float dist = length(vWorldPos.xz - vec2(0.0, vWorldPos.z * 0.25));
    float radialFade = smoothstep(28.0, 2.5, dist);

    float wave = sin(vWorldPos.z * 0.45 - uTime * 1.4 - uScroll * 12.0) * 0.5 + 0.5;
    float waveBand = pow(wave, 5.0);

    vec3 base = vec3(0.012, 0.015, 0.032);
    vec3 indigoGlow = vec3(0.11, 0.08, 0.28) * radialFade * 0.55;
    vec3 gridCol = mix(vec3(0.16, 0.26, 0.44), uAccent, waveBand * 0.72);

    vec3 col = base + indigoGlow + gridCol * gridMask * radialFade * (0.34 + waveBand * 0.5);
    float alpha = clamp(radialFade * (0.24 + gridMask * 0.72), 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`

export const watershedVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;

  void main() {
    vPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

export const watershedFragment = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;

  void main() {
    vec3 p = normalize(vPos);
    float field =
      sin(p.x * 4.8 + uTime * 0.28) * cos(p.y * 4.4 - uTime * 0.22) +
      0.55 * sin(p.z * 5.2 + p.x * 2.4 - uTime * 0.18);

    float band = field * 4.2;
    float contourDist = abs(fract(band) - 0.5) / max(fwidth(band), 0.001);
    float line = 1.0 - smoothstep(0.65, 1.65, contourDist);

    float stress = smoothstep(-0.45, 0.65, sin(p.x * 2.2 + p.y * 1.9 + uTime * 0.22));
    vec3 contourCol = mix(uPrimary, uSecondary, stress);

    float ndotv = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
    float fresnel = pow(1.0 - ndotv, 2.8);

    vec3 glassBase = vec3(0.02, 0.035, 0.075);
    vec3 col = glassBase + contourCol * line * 0.92 + vec3(0.22, 0.78, 1.0) * fresnel * 0.68;
    float alpha = clamp(0.45 + line * 0.45 + fresnel * 0.42, 0.0, 0.96);
    gl_FragColor = vec4(col, alpha);
  }
`

export const beamVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const beamFragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uColor;

  void main() {
    float edgeFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    float pulse = pow(sin((vUv.y * 1.0 - uTime * 0.45 + uPhase) * 6.28318) * 0.5 + 0.5, 8.0);
    float alpha = edgeFade * (0.16 + pulse * 0.8);
    vec3 col = mix(vec3(0.45, 0.58, 0.9), uColor, pulse);
    gl_FragColor = vec4(col, alpha);
  }
`

export const starfieldVertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  varying float vPhase;
  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vPhase = aPhase;
    vec3 p = position;
    p.y += sin(uTime * 0.22 + aPhase * 6.28318) * 0.12;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(-mvPos.z, 1.5));
    gl_Position = projectionMatrix * mvPos;
  }
`

export const starfieldFragment = /* glsl */ `
  varying float vPhase;
  uniform float uTime;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.4 + vPhase * 18.0);
    vec3 col = mix(vec3(0.42, 0.62, 1.0), vec3(0.22, 0.91, 1.0), vPhase);
    gl_FragColor = vec4(col, glow * twinkle * 0.75);
  }
`
