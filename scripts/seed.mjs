// One-off dev seed script: populates the local backend (localhost:5042) with a
// large, realistic dataset (multiple admins/mentors/participants, teams,
// hackathons in every status, submissions, and evaluations) so the frontend
// has enough data to click through AND to exercise pagination (10 items/page)
// across every list page. Not wired into any npm script on purpose — run
// manually with `node scripts/seed.mjs` against a fresh dev DB.
//
// Requires an existing (bootstrap) Admin account — self-registration only
// ever creates Participants, and only an Admin can create Mentor/Admin
// accounts or hackathons — passed via env vars:
//   ADMIN_USERNAME=Admin ADMIN_PASSWORD='Password@123' node scripts/seed.mjs
//
// Every account this script creates (admins, mentors, participants) uses the
// password User@123. Takes a few minutes to run: most of the time is ~250
// sequential API calls, plus one short built-in wait so the batch of "ended"
// hackathons can actually finish (they're created with a near-future end
// date so submissions are still allowed, then the script waits for that date
// to pass before creating evaluations for them).

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:5042'
const ADMIN_USERNAME = process.env.ADMIN_USERNAME
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD

if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_USERNAME and ADMIN_PASSWORD env vars before running this script.')
  process.exit(1)
}

// Every account this script creates shares this password.
const SEED_PASSWORD = 'User@123'

// Fixed calendar anchor per the seeding spec: ongoing hackathons must end
// after this date, upcoming hackathons must start after it.
const AUG_1_2026 = new Date('2026-08-01T00:00:00Z').getTime()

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
const day = 24 * 60 * 60 * 1000
const randomScore = () => Math.round(Math.random() * 20) / 2 // 0-10 in 0.5 steps
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const usernameFor = (displayName) => slugify(displayName).replace(/-/g, '.')

// Curated, meaningful names/themes — every list below is sized to exactly
// cover what it's used for, with no overlap between categories (so generated
// usernames never collide).
const ADMIN_NAMES = ['Sofia Marquez', 'Daniel Osei']

const MENTOR_NAMES = [
  'Morgan Reyes', 'Jules Okafor', 'Priya Raman', 'Lucas Bennett',
  'Fatima Al-Sayed', 'Tom Whitfield', 'Nadia Petrov', 'Kenji Watanabe',
  'Aaliyah Brooks', 'Marco Rinaldi', 'Yuki Tanaka', 'Elena Kowalski',
]

const PARTICIPANT_NAMES = [
  'Alice Chen', 'Bob Nguyen', 'Carol Diaz', 'Dave Kim', 'Erin Walsh',
  'Frank Ibarra', 'Grace Lindqvist', 'Heidi Novak', 'Ivan Petrenko', 'Judy Alvarez',
  'Mallory Singh', 'Niaj Rahman', 'Olivia Park', 'Peggy Silva', 'Quentin Haddad',
  'Rosa Fernandez', 'Sam Delacroix', 'Tara Mehta', 'Umar Farouk', 'Vera Kowalczyk',
  'Wendell Ashford', 'Ximena Torres', 'Yusuf Demir', 'Zara Hussain', 'Aiden Murphy',
  'Bianca Rossi', 'Caleb Odhiambo', 'Delia Popescu', 'Ezra Lindberg', 'Farah Nasser',
  'Gustavo Mendes', 'Hana Kobayashi', 'Isla MacGregor', 'Jamal Bakr', 'Kira Sokolova',
  'Leo Castellano', 'Mira Vasquez', 'Nolan Fitzgerald', 'Priya Chandran', 'Rania Aziz',
]

const TEAM_NAMES = [
  'Code Crafters', 'Byte Busters', 'Pixel Pioneers', 'Neural Ninjas', 'CloudNine Collective',
  'Quantum Leap', 'GreenGrid Guild', 'Data Wizards', 'Night Owls Dev', 'Syntax Squad',
  'HackHive', 'Binary Blaze', 'The Debuggers', 'Innovate Labs', 'ByteForce',
]

const HACKATHON_THEMES = [
  // Ended
  'AI for Good', 'Web3 Builders Summit', 'Green Tech Sprint', 'FinTech Frontier', 'HealthTech Innovate',
  'EdTech Reboot', 'Smart Cities Challenge', 'AR/VR Playground', 'Cybersecurity Gauntlet', 'Open Data Hack',
  // Ongoing
  'Robotics Rally', 'Voice Tech Jam', 'Sustainable Supply Chain Hack', 'Accessibility First', 'Game Dev Jam',
  'Quantum Curious', 'Space Tech Sprint', 'Biotech Breakthrough', 'Creator Economy Tools', 'Climate Resilience Hack',
  // Upcoming
  'Fraud Detection Challenge', 'Mental Health Tech', 'Agri-Tech Innovate', 'Civic Hacking Weekend', 'Retail Tech Reimagined',
  'Energy Grid Hackathon', 'Autonomous Vehicles Jam', 'Digital Identity Hack', 'Ocean Tech Challenge', 'Future of Work Hackathon',
]
const ENDED_THEMES = HACKATHON_THEMES.slice(0, 10)
const ONGOING_THEMES = HACKATHON_THEMES.slice(10, 20)
const UPCOMING_THEMES = HACKATHON_THEMES.slice(20, 30)

const PROJECT_NAMES = [
  'EcoRoute Planner', 'SolarGrid Optimizer', 'QuickNotes AI', 'PitchPerfect', 'CarbonTrace',
  'MediMatch', 'SkillBridge', 'SafeStreet', 'AquaSense', 'FarmSight',
  'VoteEasy', 'AccessAI', 'ClimateLens', 'SupplyGuard', 'MoodMate',
  'CivicPulse', 'EnergyFlow', 'IdentityVault', 'OceanWatch', 'WorkFlowAI',
  'BudgetBuddy', 'CropCast', 'TrafficTamer', 'HealthPulse', 'RecycleRight',
]

// Scale knobs — kept in sync with the curated lists above (all comfortably
// exceed one page (10 items) on every paginated list in the app).
const EXTRA_ADMIN_COUNT = ADMIN_NAMES.length // + the bootstrap admin = 3 admins total
const MENTOR_COUNT = MENTOR_NAMES.length // 12, split evenly across all admins
const PARTICIPANT_COUNT = PARTICIPANT_NAMES.length // 40
const TEAM_COUNT = TEAM_NAMES.length // 15
const HACKATHONS_PER_STATUS = ENDED_THEMES.length // 10 x 3 statuses = 30
const TEAMS_PER_ENDED_HACKATHON = 2 // 10 ended x 2 = 20 submissions
const ONGOING_HACKATHONS_WITH_SUBMISSIONS = 5 // of the 10 ongoing
const EVALUATORS_PER_ENDED_SUBMISSION = 2 // 20 submissions x 2 = 40 evaluations

async function createAdminUser(token, { username, displayName }) {
  await api('POST', '/api/users', {
    token,
    body: { username, displayName, password: SEED_PASSWORD, role: 'Admin' },
  }).catch((e) => console.log(`  (skip) admin ${username}: ${e.message}`))
  return login(username, SEED_PASSWORD)
}

async function createMentorUser(token, { username, displayName }) {
  await api('POST', '/api/users', {
    token,
    body: { username, displayName, password: SEED_PASSWORD, role: 'Mentor' },
  }).catch((e) => console.log(`  (skip) mentor ${username}: ${e.message}`))
  return login(username, SEED_PASSWORD)
}

async function createParticipant({ username, displayName }) {
  await register(username, displayName, SEED_PASSWORD).catch((e) => console.log(`  (skip) ${username}: ${e.message}`))
  return login(username, SEED_PASSWORD)
}

async function main() {
  console.log('Logging in as bootstrap Admin...')
  const bootstrapAdminToken = await login(ADMIN_USERNAME, ADMIN_PASSWORD)

  console.log(`Creating ${EXTRA_ADMIN_COUNT} additional admin(s)...`)
  const adminTokens = [bootstrapAdminToken]
  const adminUsernames = [ADMIN_USERNAME]
  for (const displayName of ADMIN_NAMES) {
    const username = usernameFor(displayName)
    const token = await createAdminUser(bootstrapAdminToken, { username, displayName })
    adminTokens.push(token)
    adminUsernames.push(username)
    console.log(`  created admin ${username} (${displayName})`)
  }

  console.log(`Distributing ${MENTOR_COUNT} mentors across the ${adminTokens.length} admins...`)
  const mentors = []
  for (let i = 0; i < MENTOR_NAMES.length; i++) {
    const displayName = MENTOR_NAMES[i]
    const username = usernameFor(displayName)
    const creatingAdmin = adminTokens[i % adminTokens.length]
    const token = await createMentorUser(creatingAdmin, { username, displayName })
    mentors.push({ username, displayName, token })
  }
  console.log(`  ${mentors.length} mentors created`)

  console.log(`Registering ${PARTICIPANT_COUNT} participants...`)
  const participants = []
  for (let i = 0; i < PARTICIPANT_NAMES.length; i++) {
    const displayName = PARTICIPANT_NAMES[i]
    const username = usernameFor(displayName)
    const token = await createParticipant({ username, displayName })
    participants.push({ username, displayName, token })
    if ((i + 1) % 10 === 0) console.log(`  ...${i + 1}/${PARTICIPANT_COUNT}`)
  }

  console.log(`Creating ${TEAM_COUNT} teams (leaders)...`)
  const teams = []
  for (let i = 0; i < TEAM_NAMES.length; i++) {
    const name = TEAM_NAMES[i]
    const leader = participants[i]
    const team = await api('POST', '/api/teams', {
      token: leader.token,
      body: { name, description: `${name} — a team formed to build something great together.` },
    })
    teams.push(team)
  }
  console.log(`  ${teams.length} teams created`)

  console.log('Distributing remaining participants across teams as members...')
  const extraMembers = participants.slice(TEAM_COUNT)
  for (let i = 0; i < extraMembers.length; i++) {
    const team = teams[i % TEAM_COUNT]
    await api('POST', `/api/teams/${team.id}/members`, { token: extraMembers[i].token }).catch((e) =>
      console.log(`  (skip) ${extraMembers[i].username} -> ${team.name}: ${e.message}`)
    )
  }
  console.log(`  ${extraMembers.length} participants joined existing teams (team sizes now vary)`)

  console.log(`Creating ${HACKATHONS_PER_STATUS * 3} hackathons (${HACKATHONS_PER_STATUS} each: ended, ongoing, upcoming)...`)
  const now = Date.now()
  // Near-future end date so submissions are still allowed at creation time;
  // the script waits for this to actually pass before creating evaluations.
  const endedEndDate = new Date(now + 120 * 1000)

  const endedHackathons = []
  for (let i = 0; i < ENDED_THEMES.length; i++) {
    const h = await api('POST', '/api/hackathons', {
      token: bootstrapAdminToken,
      body: {
        theme: ENDED_THEMES[i],
        rules: 'Teams of up to 5. Any language/framework. Original work only.',
        evaluationCriteria: 'Innovation, technical quality, presentation, and solution fit, each scored 0-10.',
        startDate: new Date(now - (5 + i) * day).toISOString(),
        endDate: endedEndDate.toISOString(),
      },
    })
    endedHackathons.push(h)
  }
  console.log(`  ${endedHackathons.length} ended hackathons created (will actually close shortly)`)

  const ongoingHackathons = []
  for (let i = 0; i < ONGOING_THEMES.length; i++) {
    const h = await api('POST', '/api/hackathons', {
      token: bootstrapAdminToken,
      body: {
        theme: ONGOING_THEMES[i],
        rules: 'Teams of up to 5. Any language/framework. Original work only.',
        evaluationCriteria: 'Innovation, technical quality, presentation, and solution fit, each scored 0-10.',
        startDate: new Date(now - (2 + i) * day).toISOString(),
        endDate: new Date(AUG_1_2026 + (5 + i) * day).toISOString(),
      },
    })
    ongoingHackathons.push(h)
  }
  console.log(`  ${ongoingHackathons.length} ongoing hackathons created`)

  const upcomingHackathons = []
  for (let i = 0; i < UPCOMING_THEMES.length; i++) {
    const startDate = new Date(AUG_1_2026 + (2 + i) * day)
    const h = await api('POST', '/api/hackathons', {
      token: bootstrapAdminToken,
      body: {
        theme: UPCOMING_THEMES[i],
        rules: 'Teams of up to 5. Any language/framework. Original work only.',
        evaluationCriteria: 'Innovation, technical quality, presentation, and solution fit, each scored 0-10.',
        startDate: startDate.toISOString(),
        endDate: new Date(startDate.getTime() + (3 + i) * day).toISOString(),
      },
    })
    upcomingHackathons.push(h)
  }
  console.log(`  ${upcomingHackathons.length} upcoming hackathons created`)

  console.log(`Submitting projects for all ${endedHackathons.length} ended hackathons (${TEAMS_PER_ENDED_HACKATHON} teams each)...`)
  const endedSubmissions = []
  for (let i = 0; i < endedHackathons.length; i++) {
    const hackathon = endedHackathons[i]
    for (let t = 0; t < TEAMS_PER_ENDED_HACKATHON; t++) {
      const team = teams[(TEAMS_PER_ENDED_HACKATHON * i + t) % TEAM_COUNT]
      const leader = participants[teams.indexOf(team)]
      const projectName = PROJECT_NAMES[endedSubmissions.length]
      const submission = await api('POST', '/api/submissions', {
        token: leader.token,
        body: {
          title: projectName,
          description: `${projectName}, built by ${team.name} for the "${hackathon.theme}" hackathon.`,
          url: `https://github.com/${slugify(team.name)}/${slugify(projectName)}`,
          teamId: team.id,
          hackathonId: hackathon.id,
        },
      })
      endedSubmissions.push(submission)
    }
  }
  console.log(`  ${endedSubmissions.length} submissions created for ended hackathons`)

  console.log(`Submitting projects for ${ONGOING_HACKATHONS_WITH_SUBMISSIONS} of the ${ongoingHackathons.length} ongoing hackathons...`)
  const ongoingSubmissions = []
  for (let i = 0; i < ONGOING_HACKATHONS_WITH_SUBMISSIONS; i++) {
    const hackathon = ongoingHackathons[i]
    const team = teams[i % TEAM_COUNT]
    const leader = participants[teams.indexOf(team)]
    const projectName = PROJECT_NAMES[endedSubmissions.length + ongoingSubmissions.length]
    const submission = await api('POST', '/api/submissions', {
      token: leader.token,
      body: {
        title: projectName,
        description: `${projectName} — a work in progress from ${team.name} for the "${hackathon.theme}" hackathon.`,
        url: `https://github.com/${slugify(team.name)}/${slugify(projectName)}`,
        teamId: team.id,
        hackathonId: hackathon.id,
      },
    })
    ongoingSubmissions.push(submission)
  }
  console.log(`  ${ongoingSubmissions.length} submissions created for ongoing hackathons (the rest have none)`)

  const msUntilClosed = endedEndDate.getTime() - Date.now() + 5000
  if (msUntilClosed > 0) {
    console.log(`Waiting ${Math.ceil(msUntilClosed / 1000)}s for the "ended" hackathons to actually close so they can be evaluated...`)
    await sleep(msUntilClosed)
  }

  console.log(`Creating evaluations for the ${endedSubmissions.length} ended-hackathon submissions (${EVALUATORS_PER_ENDED_SUBMISSION} mentors each)...`)
  let evaluationCount = 0
  for (let i = 0; i < endedSubmissions.length; i++) {
    const submission = endedSubmissions[i]
    for (let e = 0; e < EVALUATORS_PER_ENDED_SUBMISSION; e++) {
      const mentor = mentors[(EVALUATORS_PER_ENDED_SUBMISSION * i + e) % mentors.length]
      await api('POST', '/api/evaluations', {
        token: mentor.token,
        body: {
          submissionId: submission.id,
          innovationScore: randomScore(),
          technicalQualityScore: randomScore(),
          presentationQualityScore: randomScore(),
          solutionPertinenceScore: randomScore(),
        },
      })
      evaluationCount++
    }
    if ((i + 1) % 5 === 0) console.log(`  ...evaluated ${i + 1}/${endedSubmissions.length} submissions`)
  }
  console.log(`  ${evaluationCount} evaluations created`)

  console.log('\nDone. Summary:')
  console.log(`  Admins:       ${adminTokens.length} (bootstrap: ${ADMIN_USERNAME}, created: ${adminUsernames.slice(1).join(', ')})`)
  console.log(`  Mentors:      ${mentors.length} (${mentors.map((m) => m.displayName).join(', ')})`)
  console.log(`  Participants: ${participants.length} (e.g. ${participants[0].displayName}, ${participants[1].displayName}, ...)`)
  console.log(`  Teams:        ${teams.map((t) => t.name).join(', ')}`)
  console.log(`  Hackathons:   ${endedHackathons.length} ended, ${ongoingHackathons.length} ongoing, ${upcomingHackathons.length} upcoming`)
  console.log(`  Submissions:  ${endedSubmissions.length} (ended hackathons) + ${ongoingSubmissions.length} (ongoing hackathons)`)
  console.log(`  Evaluations:  ${evaluationCount}`)
  console.log(`\n  Every created account (admins, mentors, participants) uses password: ${SEED_PASSWORD}`)
}

main().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
