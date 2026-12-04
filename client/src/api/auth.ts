import type {User} from '../types'

export async function fetchSession(): Promise<User | null>{
    const res = await fetch('/auth/session', {
        credentials: 'include'
    })
    if (!res.ok){
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch session');
    }
    const data = await res.json();
    return data?.user ?? null
}

export async function signOut(){
    const csrf = await fetch('/auth/csrf', {credentials: 'include'})
        if (!csrf.ok){
        const errorData = await csrf.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to log out');
    }
    const {csrfToken} = await csrf.json();
    await fetch('/auth/signout', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ csrfToken }) })
    }