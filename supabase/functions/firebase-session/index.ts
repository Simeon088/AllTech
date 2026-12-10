import { createClient } from 'npm:@supabase/supabase-js@2'
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@6'

const project = 'alltech-6b3a6'
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'))
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers })
  if (req.method !== 'POST') return new Response(null, { status: 405, headers })
  let identity
  try {
    const { payload } = await jwtVerify((req.headers.get('authorization') ?? '').replace(/^Bearer /i, ''), keys, {
      issuer: 'https://securetoken.google.com/' + project, audience: project,
      algorithms: ['RS256'], requiredClaims: ['sub', 'iat', 'exp'],
    })
    if (!payload.sub || typeof payload.email !== 'string' || payload.email_verified !== true) throw new Error()
    identity = { uid: payload.sub, email: payload.email.toLowerCase(), name: typeof payload.name === 'string' ? payload.name : '' }
  } catch {
    return new Response(null, { status: 401, headers })
  }
  const url = Deno.env.get('SUPABASE_URL')!
  const options = { auth: { persistSession: false, autoRefreshToken: false } }
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, options)
  try {
    const accounts = () => admin.from('firebase_accounts')
    const { data: linked, error } = await accounts().select('account_id').eq('firebase_uid', identity.uid).maybeSingle()
    if (error) throw error
    let accountId = linked?.account_id
    if (!accountId) {
      const { data: legacy, error } = await accounts().select('account_id,firebase_uid').eq('legacy_email', identity.email).maybeSingle()
      if (error) throw error
      if (legacy) {
        if (legacy.firebase_uid && legacy.firebase_uid !== identity.uid) throw new Error()
        // Compare-and-set prevents two Firebase users from claiming the same account.
        const bound = await accounts().update({ firebase_uid: identity.uid }).eq('account_id', legacy.account_id)
          .is('firebase_uid', null).select('account_id').maybeSingle()
        if (bound.error) throw bound.error
        if (!bound.data) {
          const owner = await accounts().select('firebase_uid').eq('account_id', legacy.account_id).single()
          if (owner.error || owner.data?.firebase_uid !== identity.uid) throw new Error()
        }
        accountId = legacy.account_id
      }
    }
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity.uid)))
    const localPart = Array.from(digest, b => b.toString(16).padStart(2, '0')).join('')
    let email = localPart + '@firebase.alltech.invalid'
    if (accountId) {
      const account = await admin.auth.admin.getUserById(accountId)
      if (!account.data.user?.email || account.error) throw new Error()
      email = account.data.user.email
    }
    // Generate a database session server-side. No email is sent from Supabase.
    const link = await admin.auth.admin.generateLink({ type: 'magiclink', email,
      options: { data: { full_name: identity.name } } })
    if (link.error || (accountId && link.data.user.id !== accountId)) throw new Error()
    if (!accountId) {
      accountId = link.data.user.id
      const binding = await accounts().upsert({ account_id: accountId, firebase_uid: identity.uid },
        { onConflict: 'account_id', ignoreDuplicates: true })
      if (binding.error) throw binding.error
      const check = await accounts().select('firebase_uid').eq('account_id', accountId).single()
      if (check.data?.firebase_uid !== identity.uid) throw new Error()
    }
    const client = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, options)
    const result = await client.auth.verifyOtp({ type: 'magiclink', token_hash: link.data.properties.hashed_token })
    const session = result.data.session
    if (result.error || !session || session.user.id !== accountId) throw new Error()
    return Response.json({ id: accountId, access_token: session.access_token, expires_at: session.expires_at }, { headers })
  } catch {
    return Response.json({ error: 'Profile connection unavailable' }, { headers, status: 503 })
  }
})
