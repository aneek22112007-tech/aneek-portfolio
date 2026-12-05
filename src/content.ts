export type SceneMode = 'iris' | 'cut' | 'join' | 'idle'

export type Project = {
  id: string
  scene: Exclude<SceneMode, 'idle'>
  index: string
  kicker: string
  title: string
  subtitle: string
  meta: string
  impact: string
  audit: string
  stack?: string[]
  repo?: string
  live?: string
  figure?: { value: string; over?: string; note: string }
}

export const person = {
  name: 'Aneek Das',
  role: 'AI Engineer',
  disciplines: ['AI Engineering', 'Agentic Systems', 'Backend & Cloud Engineering'],
  location: 'Bengaluru, India',
  email: 'aneek22112007@gmail.com',
  github: 'https://github.com/aneek22112007-tech',
  linkedin: 'https://www.linkedin.com/in/aneek-das-97a468332/',
  site: 'https://aneek22112007-tech.github.io/aneek-portfolio/',
}

export const projects: Project[] = [
  {
    id: 'mcp-guard',
    scene: 'iris',
    index: '01',
    kicker: 'Fail closed',
    title: 'MCP Guard',
    subtitle: 'Secure MCP Tool Gateway',
    meta: 'OJT project · 2026',
    impact:
      'A fail-closed gateway for MCP tools: per-key scopes, audit-first execution, a live audit feed, tool-poisoning detection, and an isolated Docker sandbox.',
    audit: 'allow · scoped key',
    stack: ['Python', 'FastAPI', 'MCP', 'Docker', 'LangGraph', 'React'],
    repo: 'https://github.com/aneek22112007-tech/mcp-a2a-secure',
  },
  {
    id: 'fire-drill',
    scene: 'iris',
    index: '02',
    kicker: 'Fail closed',
    title: 'Fire Drill',
    subtitle: 'Human Oversight Chaos Engineering',
    meta: 'Flip the Switch Hackathon · Nov 2026',
    impact:
      'Injects safe canary flaws into AI approval streams to test whether human reviewers catch them. A recorded run caught 5 of 12 canaries.',
    audit: 'review · 5 of 12 canaries caught',
    repo: 'https://github.com/aneek22112007-tech/fire-drill',
    figure: { value: '5', over: '12', note: 'canaries caught in a recorded run' },
  },
  {
    id: 'nummuss',
    scene: 'iris',
    index: '03',
    kicker: 'Fail closed',
    title: 'Nummuss',
    subtitle: 'Safety Layer for Trading Agents',
    meta: '2026',
    impact:
      'Simulation-only twin-agent trading experiment with Bedrock Guardrails on AWS serverless. No live orders.',
    audit: 'hold · simulation only',
    stack: ['AWS serverless', 'Bedrock Guardrails'],
    repo: 'https://github.com/aneek22112007-tech/nummuss',
  },
  {
    id: 'cascade-sentinel',
    scene: 'cut',
    index: '04',
    kicker: 'The cut',
    title: 'Cascade Sentinel',
    subtitle: 'Graph-Based Climate Response',
    meta: 'Graph Hacks · Oct 2026',
    impact: 'Multi-agent climate-cascade system on FalkorDB with 11 MCP tools.',
    audit: 'graph · 11 MCP tools',
    repo: 'https://github.com/aneek22112007-tech/cascade-sentinel',
    live: 'https://cascade-sentinel.onrender.com/app',
    figure: { value: '11', note: 'MCP tools on FalkorDB' },
  },
  {
    id: 'thirstcast',
    scene: 'cut',
    index: '05',
    kicker: 'The cut',
    title: 'ThirstCast',
    subtitle: 'Climate Water-Demand Nowcasting',
    meta: 'Environmental Hacks · Oct 2026',
    impact:
      'Detects thirstwaves and estimates water demand for farms and lakes. Includes an English and Hindi AI assistant.',
    audit: 'signal · farms and lakes',
    repo: 'https://github.com/aneek22112007-tech/thirstcast',
    live: 'https://main.d2hlw69ycq26ka.amplifyapp.com/',
  },
  {
    id: 'rl',
    scene: 'join',
    index: '06',
    kicker: 'The join',
    title: 'RL environments',
    subtitle: 'LegalArgue RL, SocraticRL, InboxZeroEnv',
    meta: 'GRPO · OpenEnv',
    impact: 'Reinforcement-learning environments trained with GRPO and OpenEnv.',
    audit: 'train · GRPO / OpenEnv',
  },
]

export const pulls = [
  {
    repo: 'HPX',
    id: '8050',
    href: 'https://github.com/TheHPXProject/hpx/pull/8050',
    title: 'collectives: detach the global barrier after all shutdown functions',
  },
  {
    repo: 'HPX',
    id: '7965',
    href: 'https://github.com/TheHPXProject/hpx/pull/7965',
    title: 'parcelset: report rescheduled put_parcel failures through the write handler',
  },
  {
    repo: 'HPX',
    id: '7902',
    href: 'https://github.com/TheHPXProject/hpx/pull/7902',
    title: 'synchronization: return pred() when condition_variable_any wait observes stop',
  },
  {
    repo: 'WasmEdge',
    id: '5483',
    href: 'https://github.com/WasmEdge/WasmEdge/pull/5483',
    title: 'feat(wasi_crypto): implement ML-KEM keypair_from_pk_and_sk',
  },
]

export const hpxMerged =
  'https://github.com/TheHPXProject/hpx/pulls?q=author%3Aaneek22112007-tech+is%3Amerged'

export const skills = [
  'Python',
  'C++20',
  'Go',
  'TypeScript',
  'FastAPI',
  'MCP',
  'LangGraph',
  'GRPO',
  'AWS Lambda',
  'DynamoDB',
  'Bedrock',
  'Docker',
  'React',
]
