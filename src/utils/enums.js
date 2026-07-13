export const HackathonStatus = {
  Ended: 0,
  Ongoing: 1,
  Upcoming: 2,
}

export const HackathonStatusLabels = {
  [HackathonStatus.Ended]: 'Ended',
  [HackathonStatus.Ongoing]: 'Ongoing',
  [HackathonStatus.Upcoming]: 'Upcoming',
}

export const HackathonStatusColors = {
  [HackathonStatus.Ended]: 'default',
  [HackathonStatus.Ongoing]: 'secondary',
  [HackathonStatus.Upcoming]: 'primary',
}

export const RoleNames = {
  Admin: 'Admin',
  Mentor: 'Mentor',
  Participant: 'Participant',
}

export const EvaluationScore = {
  Min: 0,
  Max: 10,
}

export const SUBMISSION_GRACE_PERIOD_MINUTES = 10
