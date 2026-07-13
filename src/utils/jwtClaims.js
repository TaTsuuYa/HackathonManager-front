import { jwtDecode } from 'jwt-decode'

// The backend signs claims via ClaimTypes.NameIdentifier / .Name / .Role, which
// JwtSecurityTokenHandler's default outbound map shortens to these JWT claim
// names. `displayName` is a plain custom claim, so it isn't shortened.
const CLAIM_CANDIDATES = {
  id: ['nameid', 'sub', 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'],
  username: ['unique_name', 'name', 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
  role: ['role', 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
  displayName: ['displayName'],
}

function resolveClaim(decoded, candidates) {
  for (const key of candidates) {
    if (decoded[key] !== undefined) return decoded[key]
  }
  return undefined
}

export function decodeUser(token) {
  const decoded = jwtDecode(token)

  const id = resolveClaim(decoded, CLAIM_CANDIDATES.id)
  const username = resolveClaim(decoded, CLAIM_CANDIDATES.username)
  const role = resolveClaim(decoded, CLAIM_CANDIDATES.role)
  const displayName = resolveClaim(decoded, CLAIM_CANDIDATES.displayName) ?? username

  if (import.meta.env.DEV && (id === undefined || username === undefined || role === undefined)) {
    console.warn(
      'jwtClaims: could not resolve one or more expected claims from token. Raw claim keys:',
      Object.keys(decoded)
    )
  }

  return {
    id: id !== undefined ? Number(id) : undefined,
    username,
    role,
    displayName,
    exp: decoded.exp,
  }
}

export function isExpired(exp) {
  if (!exp) return false
  return exp * 1000 < Date.now()
}
