// One-off dev seed script: populates the local backend (localhost:5042) with
// sample hackathons, users, teams, submissions, and evaluations so the
// frontend has real data to click through. Not wired into any npm script on
// purpose — run manually with `node scripts/seed.mjs` against a fresh dev DB.
//
// Requires an existing Admin account (self-registration only ever creates
// Participants; Mentor accounts and hackathons can only be created by an
// Admin), passed via env vars:
//   ADMIN_USERNAME=Admin ADMIN_PASSWORD='Password@123' node scripts/seed.mjs

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:5042'
const ADMIN_USERNAME = process.env.ADMIN_USERNAME
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD

if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_USERNAME and ADMIN_PASSWORD env vars before running this script.')
  process.exit(1)
}

async function api(method, path, { token, body, params } = {}) {
  const url = new URL(BASE_URL + path)
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, v)
    }
  }
  const res = await fetch(url, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  if (!res.ok) {
    throw new Error(`${method} ${path} -> ${res.status}: ${typeof data === 'string' ? data : JSON.stringify(data)}`)
  }
  return data
}

const login = (username, password) => api('POST', '/api/auth/token', { body: { username, password } })
const register = (username, displayName, password) =>
  api('POST', '/api/auth/register', { body: { username, displayName, password } })

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function main() {
  console.log('Logging in as Admin...')
  const adminToken = await login(ADMIN_USERNAME, ADMIN_PASSWORD)

  console.log('Creating mentor accounts...')
  const mentors = [
    { username: 'mentor.morgan', displayName: 'Morgan Reyes', password: 'Seed!Passw0rd_Mentor1' },
    { username: 'mentor.jules', displayName: 'Jules Okafor', password: 'Seed!Passw0rd_Mentor2' },
  ]
  for (const m of mentors) {
    await api('POST', '/api/users', {
      token: adminToken,
      body: { username: m.username, displayName: m.displayName, password: m.password, role: 'Mentor' },
    }).catch((e) => console.log(`  (skip) ${m.username}: ${e.message}`))
  }

  const now = Date.now()
  const day = 24 * 60 * 60 * 1000
  console.log('Creating hackathons...')
  const hackathons = [
    {
      key: 'upcoming',
      theme: 'AI for Good',
      rules: 'Teams of up to 5. Any language/framework. Original work only.',
      evaluationCriteria: 'Innovation, technical quality, presentation, and solution fit, each scored 0-10.',
      startDate: new Date(now + 30 * day).toISOString(),
      endDate: new Date(now + 33 * day).toISOString(),
    },
    {
      key: 'ongoing1',
      theme: 'Web3 Builders',
      rules: 'Build a decentralized app. Smart contracts must be verifiable.',
      evaluationCriteria: 'Innovation, technical quality, presentation, and solution fit, each scored 0-10.',
      startDate: new Date(now - 1 * day).toISOString(),
      endDate: new Date(now + 5 * day).toISOString(),
    },
    {
      key: 'ongoing2',
      theme: 'Green Tech Sprint',
      rules: 'Focus on sustainability and climate impact.',
      evaluationCriteria: 'Innovation, technical quality, presentation, and solution fit, each scored 0-10.',
      startDate: new Date(now - 2 * day).toISOString(),
      endDate: new Date(now + 10 * day).toISOString(),
    },
    {
      key: 'closingSoon',
      theme: 'Quick Sprint Demo',
      rules: 'A short-fuse hackathon used to seed an already-evaluated submission.',
      evaluationCriteria: 'Innovation, technical quality, presentation, and solution fit, each scored 0-10.',
      startDate: new Date(now - 1 * day).toISOString(),
      endDate: new Date(now + 90 * 1000).toISOString(),
    },
  ]
  const created = {}
  for (const h of hackathons) {
    const { key, ...dto } = h
    created[key] = await api('POST', '/api/hackathons', { token: adminToken, body: dto })
    console.log(`  created hackathon "${dto.theme}" (id ${created[key].id})`)
  }

  console.log('Registering participants...')
  const participants = [
    { username: 'alice', displayName: 'Alice Chen', password: 'Seed!Passw0rd_Alice1' },
    { username: 'bob', displayName: 'Bob Nguyen', password: 'Seed!Passw0rd_Bob1' },
    { username: 'carol', displayName: 'Carol Diaz', password: 'Seed!Passw0rd_Carol1' },
    { username: 'dave', displayName: 'Dave Kim', password: 'Seed!Passw0rd_Dave1' },
    { username: 'erin', displayName: 'Erin Walsh', password: 'Seed!Passw0rd_Erin1' },
  ]
  const tokens = {}
  for (const p of participants) {
    await register(p.username, p.displayName, p.password).catch((e) => console.log(`  (skip) ${p.username}: ${e.message}`))
    tokens[p.username] = await login(p.username, p.password)
  }

  console.log('Creating teams...')
  const teamCodeCrafters = await api('POST', '/api/teams', {
    token: tokens.alice,
    body: { name: 'Code Crafters', description: 'Full-stack builders who love a good hackathon.' },
  })
  const teamByteBusters = await api('POST', '/api/teams', {
    token: tokens.bob,
    body: { name: 'Byte Busters', description: 'Systems and performance nerds.' },
  })
  console.log(`  Code Crafters (id ${teamCodeCrafters.id}), Byte Busters (id ${teamByteBusters.id})`)

  console.log('Joining teams...')
  await api('POST', `/api/teams/${teamCodeCrafters.id}/members`, { token: tokens.carol })
  await api('POST', `/api/teams/${teamCodeCrafters.id}/members`, { token: tokens.erin })
  await api('POST', `/api/teams/${teamByteBusters.id}/members`, { token: tokens.dave })

  console.log('Creating submissions...')
  const submissions = []
  submissions.push(
    await api('POST', '/api/submissions', {
      token: tokens.alice,
      body: {
        title: 'EcoRoute Planner',
        description: 'A route planner that minimizes carbon footprint for delivery fleets.',
        url: 'https://github.com/code-crafters/ecoroute',
        teamId: teamCodeCrafters.id,
        hackathonId: created.ongoing1.id,
      },
    })
  )
  submissions.push(
    await api('POST', '/api/submissions', {
      token: tokens.bob,
      body: {
        title: 'SolarGrid Optimizer',
        description: 'Optimizes microgrid battery storage using real-time weather data.',
        url: 'https://github.com/byte-busters/solargrid',
        teamId: teamByteBusters.id,
        hackathonId: created.ongoing2.id,
      },
    })
  )
  const demoSubmissionAlice = await api('POST', '/api/submissions', {
    token: tokens.alice,
    body: {
      title: 'QuickNotes AI',
      description: 'Summarizes meeting notes in real time using an on-device model.',
      url: 'https://github.com/code-crafters/quicknotes-ai',
      teamId: teamCodeCrafters.id,
      hackathonId: created.closingSoon.id,
    },
  })
  const demoSubmissionBob = await api('POST', '/api/submissions', {
    token: tokens.bob,
    body: {
      title: 'PitchPerfect',
      description: 'Real-time speech coaching for hackathon demo pitches.',
      url: 'https://github.com/byte-busters/pitchperfect',
      teamId: teamByteBusters.id,
      hackathonId: created.closingSoon.id,
    },
  })
  console.log(`  created ${submissions.length + 2} submissions`)

  const msUntilClosed = new Date(created.closingSoon.endDate).getTime() - Date.now() + 5000
  if (msUntilClosed > 0) {
    console.log(`Waiting ${Math.ceil(msUntilClosed / 1000)}s for "Quick Sprint Demo" to close so it can be evaluated...`)
    await sleep(msUntilClosed)
  }

  console.log('Creating evaluations...')
  const mentorMorganToken = await login('mentor.morgan', 'Seed!Passw0rd_Mentor1')
  const mentorJulesToken = await login('mentor.jules', 'Seed!Passw0rd_Mentor2')

  await api('POST', '/api/evaluations', {
    token: mentorMorganToken,
    body: {
      submissionId: demoSubmissionAlice.id,
      innovationScore: 8.5,
      technicalQualityScore: 7,
      presentationQualityScore: 9,
      solutionPertinenceScore: 8,
    },
  })
  await api('POST', '/api/evaluations', {
    token: mentorJulesToken,
    body: {
      submissionId: demoSubmissionAlice.id,
      innovationScore: 7,
      technicalQualityScore: 8,
      presentationQualityScore: 7.5,
      solutionPertinenceScore: 7,
    },
  })
  await api('POST', '/api/evaluations', {
    token: mentorMorganToken,
    body: {
      submissionId: demoSubmissionBob.id,
      innovationScore: 6,
      technicalQualityScore: 9,
      presentationQualityScore: 6.5,
      solutionPertinenceScore: 7,
    },
  })
  console.log('  created 3 evaluations')

  console.log('\nDone. Sample logins:')
  console.log('  Admin:       (as provided)')
  console.log('  Mentor:      mentor.morgan / Seed!Passw0rd_Mentor1')
  console.log('  Mentor:      mentor.jules / Seed!Passw0rd_Mentor2')
  console.log('  Participant: alice / Seed!Passw0rd_Alice1 (leads Code Crafters)')
  console.log('  Participant: bob / Seed!Passw0rd_Bob1 (leads Byte Busters)')
  console.log('  Participant: carol / Seed!Passw0rd_Carol1 (member of Code Crafters)')
  console.log('  Participant: dave / Seed!Passw0rd_Dave1 (member of Byte Busters)')
  console.log('  Participant: erin / Seed!Passw0rd_Erin1 (member of Code Crafters)')
}

main().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
