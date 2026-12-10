import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { onIdTokenChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendEmailVerification, updateProfile, signOut as firebaseSignOut } from '@firebase/auth'
import { firebaseAuth } from '../lib/firebase'
import { dataSession, supabase } from '../lib/supabase'

export type Role = 'customer' | 'manager' | 'admin'
export type Profile = { id: string; full_name: string | null; phone: string | null; role: Role; is_blocked: boolean }
type User = { id: string; email: string; user_metadata: { full_name: string | null } }
type State = { user: User | null; profile: Profile | null; loading: boolean; dataError: boolean }
const initial: State = { user: null, profile: null, loading: true, dataError: false }

export function authMessage(error: unknown) {
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : ''
  const messages: Record<string,string> = {
    'auth/email-already-in-use': 'Този имейл вече е регистриран. Избери вход или забравена парола.',
    'auth/invalid-credential': 'Невалиден имейл или парола.',
    'auth/weak-password': 'Избери по-силна парола.',
    'auth/too-many-requests': 'Изчакай малко и опитай отново.',
    'auth/popup-closed-by-user': 'Входът с Google беше прекъснат.',
    'auth/operation-not-allowed': 'Този метод за вход още не е включен във Firebase.',
  }
  return messages[code] ?? 'Заявката не успя. Опитай отново.'
}

async function signUp(email: string, password: string, name: string) {
  try {
    const { user } = await createUserWithEmailAndPassword(firebaseAuth, email, password)
    await updateProfile(user, { displayName: name })
    await sendEmailVerification(user)
    return null
  } catch (error) { return authMessage(error) }
}
async function signIn(email: string, password: string) {
  try {
    const { user } = await signInWithEmailAndPassword(firebaseAuth, email, password)
    if (user.emailVerified) return null
    await sendEmailVerification(user)
    return 'Имейлът още не е потвърден. Изпратихме ти нова връзка. Отвори я и влез отново.'
  } catch (error) { return authMessage(error) }
}
const signOut = () => firebaseSignOut(firebaseAuth)
type AuthState = State & { signIn: typeof signIn; signUp: typeof signUp; signOut: typeof signOut; isStaff: boolean; isAdmin: boolean }
const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initial)
  useEffect(() => {
    let version = 0
    let activeUid: string | undefined
    const unsubscribe = onIdTokenChanged(firebaseAuth, async account => {
      const current = ++version
      if (!account?.emailVerified) {
        activeUid = undefined
        setState({ ...initial, loading: false })
        return
      }
      if (account.uid !== activeUid) setState(initial)
      activeUid = account.uid
      try {
        const session = await dataSession(account)
        const { data: profile, error } = await supabase.from('profiles').select('id,full_name,phone,role,is_blocked')
          .eq('id', session.id).single<Profile>()
        if (error) throw error
        if (current === version) setState({ loading: false, dataError: false, profile,
          user: { id: session.id, email: account.email ?? '', user_metadata: { full_name: account.displayName } } })
      } catch {
        if (current === version) setState(previous => ({ ...previous, loading: false, dataError: true }))
      }
    })
    return () => { version++; unsubscribe() }
  }, [])
  const isAdmin = state.profile?.role === 'admin'
  return <AuthContext.Provider value={{ ...state, signIn, signUp, signOut, isAdmin, isStaff: isAdmin || state.profile?.role === 'manager' }}>{children}</AuthContext.Provider>
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('Липсва AuthProvider')
  return context
}
