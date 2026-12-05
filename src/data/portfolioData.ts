export type ExhibitCategory = 'agentic' | 'climate' | 'systems'

export interface Exhibit {
  id: string
  ekranId: string
  index: string
  category: ExhibitCategory
  categoryLabel: string
  title: string
  subtitle: string
  meta: string
  impact: string
  highlights: string[]
  stack: string[]
  repo?: string
  live?: string
  accent: string
  metric?: { value: string; label: string }
  sculpture: 'iris' | 'canary' | 'graph' | 'guardrail' | 'watershed' | 'rl' | 'hpx' | 'wasm'
}

export interface PullRequestItem {
  repo: 'HPX' | 'WasmEdge'
  id: string
  href: string
  title: string
  summary: string
}

export interface ArchiveRepo {
  name: string
  title: string
  description: string
  language: string
  category: ExhibitCategory
  href: string
  live?: string
  meta?: string
}

export const PERSON = {
  name: 'Aneek Das',
  handle: 'aneek22112007-tech',
  title: 'AI Engineer',
  disciplines: ['AI Engineering', 'Agentic Systems', 'Backend & Cloud Engineering'],
  location: 'Bengaluru, India',
  coords: '12.97° N · 77.59° E',
  email: 'aneek22112007@gmail.com',
  github: 'https://github.com/aneek22112007-tech',
  linkedin: 'https://www.linkedin.com/in/aneek-das-97a468332/',
  site: 'https://aneek22112007-tech.github.io/aneek-portfolio/',
  education: {
    degree: 'Integrated B.Tech CSE (AI & ML)',
    school: 'Polaris School of Technology, Bengaluru',
    years: '2025–2029',
  },
  achievements: [
    {
      title: 'OCI 2025 AI Foundations Associate',
      detail: 'Oracle Cloud Infrastructure certification in AI & ML foundations.',
    },
    {
      title: 'NSO Gold Medal — International Rank 64',
      detail: 'National Science Olympiad Gold Medal achievement.',
    },
    {
      title: 'Targeting CNCF LFX Mentorship 2027',
      detail: 'Building cloud-native & runtime systems momentum via HPX and WasmEdge.',
    },
  ],
} as const

export const EXHIBITS: Exhibit[] = [
  {
    id: 'mcp-guard',
    ekranId: 'ekran1',
    index: '01',
    category: 'agentic',
    categoryLabel: 'Agentic Security',
    title: 'MCP Guard',
    subtitle: 'Secure MCP Tool Gateway',
    meta: 'OJT Project · 2026',
    impact:
      'Fail-closed gateway for Model Context Protocol (MCP) tools with per-key scopes, audit-first execution, live audit feed, tool-poisoning detection, and an isolated Docker sandbox.',
    highlights: [
      'Fail-closed policy boundary: every tool call denied unless explicitly scoped by API key',
      'Audit-first pipeline streaming structured execution events to a live feed',
      'Tool-poisoning inspection and isolated Docker container execution sandbox',
    ],
    stack: ['Python', 'FastAPI', 'MCP', 'Docker', 'LangGraph', 'React'],
    repo: 'https://github.com/aneek22112007-tech/mcp-a2a-secure',
    accent: '#38e8ff',
    metric: { value: 'FAIL-CLOSED', label: 'Scoped per-key boundary' },
    sculpture: 'iris',
  },
  {
    id: 'fire-drill',
    ekranId: 'ekran2',
    index: '02',
    category: 'agentic',
    categoryLabel: 'AI Oversight Chaos',
    title: 'Fire Drill',
    subtitle: 'Human Oversight Chaos Engineering',
    meta: 'Flip the Switch Hackathon · Nov 2026',
    impact:
      'Injects safe canary flaws into live AI approval streams to measure whether human reviewers actually catch subtle failures—catching 5/12 canaries in a recorded run.',
    highlights: [
      'Continuous chaos-engineering harness for human-in-the-loop AI approvals',
      'Deterministic canary injection tracking reviewer vigilance without breaking production',
      'Recorded evaluation run surfaced 5 of 12 injected canary anomalies',
    ],
    stack: ['Python', 'Agent Oversight', 'Chaos Engineering'],
    repo: 'https://github.com/aneek22112007-tech/fire-drill',
    accent: '#ff6b4a',
    metric: { value: '5 / 12', label: 'Canaries caught in recorded run' },
    sculpture: 'canary',
  },
  {
    id: 'cascade-sentinel',
    ekranId: 'ekran3',
    index: '03',
    category: 'climate',
    categoryLabel: 'Graph Climate AI',
    title: 'Cascade Sentinel',
    subtitle: 'Graph-Based Climate Response',
    meta: 'Graph Hacks · Oct 2026',
    impact:
      'Multi-agent climate-cascade intelligence system running on FalkorDB with 11 specialized MCP tools to trace compounding environmental risks.',
    highlights: [
      'Knowledge-graph reasoning engine backed by FalkorDB for causal cascade paths',
      '11 orchestrated MCP tools querying risk, precedent, and response nodes',
      'Live web deployment ready for interactive scenario inspection',
    ],
    stack: ['Python', 'FalkorDB', 'MCP (11 Tools)', 'Multi-Agent'],
    repo: 'https://github.com/aneek22112007-tech/cascade-sentinel',
    live: 'https://cascade-sentinel.onrender.com/app',
    accent: '#2ce6b5',
    metric: { value: '11', label: 'MCP tools on FalkorDB' },
    sculpture: 'graph',
  },
  {
    id: 'nummuss',
    ekranId: 'ekran4',
    index: '04',
    category: 'agentic',
    categoryLabel: 'Guardrailed Agents',
    title: 'Nummuss',
    subtitle: 'Safety Layer for Trading Agents',
    meta: '2026',
    impact:
      'Simulation-only twin-agent trading experiment enforced by AWS Bedrock Guardrails on serverless infrastructure—strictly isolated from live capital.',
    highlights: [
      'Twin-agent architecture separating strategy proposal from policy enforcement',
      'AWS Bedrock Guardrails boundary validating simulated agent actions',
      'Serverless AWS event flow built strictly for simulation-only safety testing',
    ],
    stack: ['AWS Lambda', 'DynamoDB', 'Bedrock Guardrails', 'Python'],
    repo: 'https://github.com/aneek22112007-tech/nummuss',
    accent: '#f5b749',
    metric: { value: 'SIM-ONLY', label: 'Bedrock Guardrails enforced' },
    sculpture: 'guardrail',
  },
  {
    id: 'thirstcast',
    ekranId: 'ekran5',
    index: '05',
    category: 'climate',
    categoryLabel: 'Water Nowcasting',
    title: 'ThirstCast',
    subtitle: 'Climate Water-Demand Nowcasting',
    meta: 'Environmental Hacks · Oct 2026',
    impact:
      'Detects emerging "thirstwaves" and estimates water demand across farms and lakes, paired with a bilingual English and Hindi AI assistant.',
    highlights: [
      'Nowcasts hydrological stress ("thirstwaves") for agricultural & lake basins',
      'Bilingual English and Hindi AI assistant for accessible field guidance',
      'Deployed live on AWS Amplify for instant stakeholder access',
    ],
    stack: ['Python', 'TypeScript', 'AWS Amplify', 'Bilingual AI (EN/HI)'],
    repo: 'https://github.com/aneek22112007-tech/thirstcast',
    live: 'https://main.d2hlw69ycq26ka.amplifyapp.com/',
    accent: '#3cd6a0',
    metric: { value: 'EN / HI', label: 'Bilingual watershed assistant' },
    sculpture: 'watershed',
  },
  {
    id: 'rl-envs',
    ekranId: 'ekran6',
    index: '06',
    category: 'climate',
    categoryLabel: 'RL & Post-Training',
    title: 'RL Environments',
    subtitle: 'LegalArgue RL · SocraticRL · InboxZeroEnv',
    meta: 'GRPO · OpenEnv',
    impact:
      'Three domain-specific reinforcement-learning environments trained with Group Relative Policy Optimization (GRPO) and OpenEnv for structured reasoning and triage.',
    highlights: [
      'LegalArgue RL: structured legal argumentation reward shaping',
      'SocraticRL: step-wise guided tutoring and reasoning verification',
      'InboxZeroEnv: high-signal email triage and action-selection environment',
    ],
    stack: ['Python', 'GRPO', 'OpenEnv', 'Reinforcement Learning'],
    accent: '#8c7aff',
    metric: { value: '3 ENVS', label: 'Trained with GRPO / OpenEnv' },
    sculpture: 'rl',
  },
  {
    id: 'hpx-oss',
    ekranId: 'ekran7',
    index: '07',
    category: 'systems',
    categoryLabel: 'C++20 Runtime OSS',
    title: 'HPX Parallel Runtime',
    subtitle: 'TheHPXProject / hpx · Merged PRs',
    meta: 'Open Source · C++20',
    impact:
      'Multiple merged pull requests in HPX, a C++20 standard library for parallelism and concurrency—spanning collectives shutdown, parcelset failure reporting, and synchronization.',
    highlights: [
      'PR #8050: collectives — detach global barrier after all shutdown functions',
      'PR #7965: parcelset — report rescheduled put_parcel failures via write handler',
      'PR #7902: synchronization — return pred() when condition_variable_any observes stop',
    ],
    stack: ['C++20', 'Concurrency', 'Collectives', 'Parcelset'],
    repo: 'https://github.com/TheHPXProject/hpx/pulls?q=author%3Aaneek22112007-tech+is%3Amerged',
    accent: '#38e8ff',
    metric: { value: 'C++20', label: 'Merged upstream runtime PRs' },
    sculpture: 'hpx',
  },
  {
    id: 'wasmedge-oss',
    ekranId: 'ekran8',
    index: '08',
    category: 'systems',
    categoryLabel: 'CNCF WebAssembly OSS',
    title: 'WasmEdge Runtime',
    subtitle: 'WasmEdge / WasmEdge · PR #5483 Merged',
    meta: 'Open Source · CNCF · LFX 2027 Target',
    impact:
      'Contributed merged PR #5483 implementing post-quantum ML-KEM keypair reconstruction (wasi_crypto) inside the CNCF WasmEdge runtime.',
    highlights: [
      'Merged PR #5483: feat(wasi_crypto) implementing ML-KEM keypair_from_pk_and_sk',
      'Contributes directly toward cloud-native WebAssembly security primitives',
      'Targeting CNCF LFX Mentorship 2027 across systems & cloud-native runtimes',
    ],
    stack: ['C++', 'WebAssembly', 'wasi_crypto', 'ML-KEM'],
    repo: 'https://github.com/WasmEdge/WasmEdge/pull/5483',
    accent: '#7aa2ff',
    metric: { value: 'PR #5483', label: 'Merged in CNCF WasmEdge' },
    sculpture: 'wasm',
  },
]

export const PULL_REQUESTS: PullRequestItem[] = [
  {
    repo: 'HPX',
    id: '8050',
    href: 'https://github.com/TheHPXProject/hpx/pull/8050',
    title: 'collectives: detach the global barrier after all shutdown functions',
    summary: 'Prevents shutdown race conditions during distributed global barrier teardown.',
  },
  {
    repo: 'HPX',
    id: '7965',
    href: 'https://github.com/TheHPXProject/hpx/pull/7965',
    title: 'parcelset: report rescheduled put_parcel failures through the write handler',
    summary: 'Ensures asynchronous parcel errors propagate cleanly through write callbacks.',
  },
  {
    repo: 'HPX',
    id: '7902',
    href: 'https://github.com/TheHPXProject/hpx/pull/7902',
    title: 'synchronization: return pred() when condition_variable_any wait observes stop',
    summary: 'Aligns C++20 stop-token predicate return semantics on condition_variable_any.',
  },
  {
    repo: 'WasmEdge',
    id: '5483',
    href: 'https://github.com/WasmEdge/WasmEdge/pull/5483',
    title: 'feat(wasi_crypto): implement ML-KEM keypair_from_pk_and_sk',
    summary: 'Adds ML-KEM post-quantum keypair construction support to WASI crypto.',
  },
]

export const HPX_ALL_MERGED_URL =
  'https://github.com/TheHPXProject/hpx/pulls?q=author%3Aaneek22112007-tech+is%3Amerged'

export const ARCHIVE_REPOS: ArchiveRepo[] = [
  {
    name: 'mcp-a2a-secure',
    title: 'MCP Guard',
    description:
      'Fail-closed gateway for MCP tools: per-key scopes, audit-first execution, live audit feed, tool-poisoning detection, and isolated Docker sandbox.',
    language: 'Python',
    category: 'agentic',
    href: 'https://github.com/aneek22112007-tech/mcp-a2a-secure',
    meta: 'OJT 2026',
  },
  {
    name: 'fire-drill',
    title: 'Fire Drill',
    description:
      'Chaos engineering for human oversight of AI agents—injects safe canary flaws into approval streams (5/12 caught in a recorded run).',
    language: 'Python',
    category: 'agentic',
    href: 'https://github.com/aneek22112007-tech/fire-drill',
    meta: 'Flip the Switch · Nov 2026',
  },
  {
    name: 'cascade-sentinel',
    title: 'Cascade Sentinel',
    description:
      'Multi-agent climate-cascade response system on FalkorDB with 11 MCP tools.',
    language: 'Python',
    category: 'climate',
    href: 'https://github.com/aneek22112007-tech/cascade-sentinel',
    live: 'https://cascade-sentinel.onrender.com/app',
    meta: 'Graph Hacks · Oct 2026',
  },
  {
    name: 'nummuss',
    title: 'Nummuss',
    description:
      'Simulation-only twin-agent trading experiment with AWS Bedrock Guardrails on serverless AWS.',
    language: 'Python',
    category: 'agentic',
    href: 'https://github.com/aneek22112007-tech/nummuss',
    meta: '2026',
  },
  {
    name: 'thirstcast',
    title: 'ThirstCast',
    description:
      'Climate water-demand nowcasting detecting thirstwaves for farms and lakes with an English/Hindi AI assistant.',
    language: 'Python',
    category: 'climate',
    href: 'https://github.com/aneek22112007-tech/thirstcast',
    live: 'https://main.d2hlw69ycq26ka.amplifyapp.com/',
    meta: 'Environmental Hacks · Oct 2026',
  },
  {
    name: 'aegis',
    title: 'Aegis',
    description:
      "AI consent proxy enforcing a vulnerable user's own wishes on every PayPal transaction.",
    language: 'TypeScript',
    category: 'agentic',
    href: 'https://github.com/aneek22112007-tech/aegis',
  },
  {
    name: 'greengate',
    title: 'GreenGate',
    description: 'Carbon-aware feature flags for Flagsmith—grid intensity selects full, eco, or off.',
    language: 'TypeScript',
    category: 'climate',
    href: 'https://github.com/aneek22112007-tech/greengate',
  },
  {
    name: 'groundlink',
    title: 'GroundLink',
    description: 'Switch-powered mission room for commercial satellite anomalies.',
    language: 'Python',
    category: 'agentic',
    href: 'https://github.com/aneek22112007-tech/groundlink',
  },
  {
    name: 'seaswarm',
    title: 'SeaSwarm',
    description: 'Multi-agent room where three AI agents (Context, Options, Action) coordinate with named human reviewers.',
    language: 'Python',
    category: 'agentic',
    href: 'https://github.com/aneek22112007-tech/seaswarm',
  },
  {
    name: 'deja-vu',
    title: 'Déjà Vu',
    description: 'Voice-first personal memory for debugging that flags repeated root causes.',
    language: 'TypeScript',
    category: 'systems',
    href: 'https://github.com/aneek22112007-tech/deja-vu',
  },
  {
    name: 'Trajectory-IR',
    title: 'Trajectory-IR',
    description: 'Intermediate representation and trajectory tooling.',
    language: 'Python',
    category: 'systems',
    href: 'https://github.com/aneek22112007-tech/Trajectory-IR',
  },
]

export const SKILLS = [
  { name: 'Python', category: 'Language', badge: 'PY' },
  { name: 'C++20', category: 'Systems', badge: 'C++' },
  { name: 'Go', category: 'Backend', badge: 'GO' },
  { name: 'TypeScript', category: 'Fullstack', badge: 'TS' },
  { name: 'FastAPI', category: 'API', badge: 'API' },
  { name: 'MCP', category: 'Protocol', badge: 'MCP' },
  { name: 'LangGraph', category: 'Agents', badge: 'LG' },
  { name: 'GRPO', category: 'RL Post-Train', badge: 'RL' },
  { name: 'AWS Lambda', category: 'Serverless', badge: 'λ' },
  { name: 'DynamoDB', category: 'Database', badge: 'DDB' },
  { name: 'Bedrock', category: 'Guardrails', badge: 'BR' },
  { name: 'Docker', category: 'Sandbox', badge: 'DKR' },
  { name: 'React', category: 'Frontend', badge: 'UI' },
] as const
