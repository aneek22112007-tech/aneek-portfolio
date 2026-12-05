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
    float radialFade = smoothstep(26.0, 2.5, dist);

    float wave = sin(vWorldPos.z * 0.45 - uTime * 1.4 - uScroll * 12.0) * 0.5 + 0.5;
    float waveBand = pow(wave, 5.0);

    vec3 base = vec3(0.012, 0.015, 0.032);
    vec3 indigoGlow = vec3(0.09, 0.06, 0.24) * radialFade * 0.45;
    vec3 gridCol = mix(vec3(0.14, 0.22, 0.36), uAccent, waveBand * 0.65);

    vec3 col = base + indigoGlow + gridCol * gridMask * radialFade * (0.28 + waveBand * 0.45);
    float alpha = clamp(radialFade * (0.22 + gridMask * 0.68), 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`

export const watershedVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;
  uniform float uTime;
  uniform float uQuality;

  void main() {
    vec3 p = position;
    float ridge = sin(p.x * 4.5 + uTime * 0.5) * cos(p.y * 4.2 - uTime * 0.35) * sin(p.z * 4.5);
    p += normal * ridge * (0.045 * uQuality + 0.025);
    vPos = p;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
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
    float n = sin(vPos.x * 6.0 + uTime * 0.4) * cos(vPos.y * 6.0 - uTime * 0.3) + sin(vPos.z * 5.0) * 0.5;
    float contour = abs(fract(n * 3.2) - 0.5);
    float line = 1.0 - smoothstep(0.03, 0.09, contour);

    float stress = smoothstep(-0.35, 0.65, sin(vPos.x * 2.1 + vPos.y * 1.7 + uTime * 0.28));
    vec3 contourCol = mix(uPrimary, uSecondary, stress);

    float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 2.6);
    vec3 core = vec3(0.02, 0.03, 0.065);
    vec3 col = core + contourCol * line * 0.95 + uPrimary * fresnel * 0.55;
    gl_FragColor = vec4(col, 0.88);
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
    float alpha = edgeFade * (0.14 + pulse * 0.78);
    vec3 col = mix(vec3(0.45, 0.55, 0.85), uColor, pulse);
    gl_FragColor = vec4(col, alpha);
  }
`
