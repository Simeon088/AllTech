import { createClient } from '@supabase/supabase-js'
import type { User } from '@firebase/auth'
import { firebaseAuth } from './firebase'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
type Session = { id: string; access_token: string; expires_at: number }
let cache: { firebaseToken: string; request: Promise<Session> } | undefined

export async function dataSession(user: User): Promise<Session> {
  const token = await user.getIdToken()
  if (cache?.firebaseToken === token) {
    const session = await cache.request
    if (session.expires_at * 1000 > Date.now() + 30000) return session
  }
  const exchange = () => fetch(url + '/functions/v1/firebase-session', {
    method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + token },
  }).then(async response => {
    if (!response.ok) throw new Error('Неуспешна връзка с профила.')
    return await response.json() as Session
  })
  // Supabase magic links are single-use. Serialize exchanges across tabs.
  const request = navigator.locks
    ? navigator.locks.request('alltech-session-' + user.uid, exchange)
    : exchange()
  cache = { firebaseToken: token, request }
  try { return await request }
  catch (error) {
    if (cache?.request === request) cache = undefined
    throw error
  }
}

export const supabase = createClient(url, key, {
  accessToken: async () => {
    const user = firebaseAuth.currentUser
    if (!user?.emailVerified) return null
    return (await dataSession(user)).access_token
  },
})
