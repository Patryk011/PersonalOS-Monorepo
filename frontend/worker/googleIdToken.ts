interface IServiceAccount {
  client_email: string
  private_key: string
  token_uri: string
}

const lifetimeSeconds = 3600
const renewSeconds = 300

let cached = { expiresAt: 0, key: '', token: '' }

const toBase64Url = (binary: string) => btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')

const toBytes = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0))

const signJwt = async (claims: object, privateKey: string) => {
  const algorithm = { hash: 'SHA-256', name: 'RSASSA-PKCS1-v1_5' }
  const keyBytes = toBytes(atob(privateKey.replaceAll(/-----[A-Z ]+-----|\s/g, '')))
  const key = await crypto.subtle.importKey('pkcs8', keyBytes, algorithm, false, ['sign'])
  const content = [{ alg: 'RS256', typ: 'JWT' }, claims].map((part) => toBase64Url(JSON.stringify(part))).join('.')
  const signature = await crypto.subtle.sign(algorithm.name, key, toBytes(content))
  return `${content}.${toBase64Url(String.fromCharCode(...new Uint8Array(signature)))}`
}

/** Proves to Cloud Run that the request comes from this worker. */
export const getGoogleIdToken = async (serviceAccountKey: string, audience: string) => {
  const now = Math.floor(Date.now() / 1000)
  if (cached.key === serviceAccountKey && now < cached.expiresAt - renewSeconds) {
    return cached.token
  }

  const { client_email, private_key, token_uri }: IServiceAccount = JSON.parse(serviceAccountKey)
  const claims = {
    aud: token_uri,
    exp: now + lifetimeSeconds,
    iat: now,
    iss: client_email,
    sub: client_email,
    target_audience: audience,
  }
  const response = await fetch(token_uri, {
    body: new URLSearchParams({
      assertion: await signJwt(claims, private_key),
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    }),
    method: 'POST',
  })
  if (!response.ok) {
    throw new Error(`Google refused the service account key: ${response.status} ${await response.text()}`)
  }

  const { id_token } = await response.json()
  cached = { expiresAt: now + lifetimeSeconds, key: serviceAccountKey, token: id_token }
  return cached.token
}
