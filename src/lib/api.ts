const API_BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
export function getAccessToken(): string | null { return localStorage.getItem('grh_access_token'); }
export function saveTokens(access: string, refresh: string) { localStorage.setItem('grh_access_token',access); localStorage.setItem('grh_refresh_token',refresh); }
export function clearTokens() { localStorage.removeItem('grh_access_token'); localStorage.removeItem('grh_refresh_token'); }
export async function api<T=any>(path:string, options:RequestInit = {}):Promise<T> {
 const headers = new Headers(options.headers || {});
 if (!(options.body instanceof FormData)) headers.set('Content-Type','application/json');
 const token=getAccessToken(); if(token) headers.set('Authorization',`Bearer ${token}`);
 const response=await fetch(`${API_BASE}${path.startsWith('/')?path:`/${path}`}`,{...options,headers});
 const payload= response.status===204 ? null : await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(payload?.detail || payload?.error || Object.values(payload||{}).flat().join(' ') || `Request failed (${response.status})`);
 return payload as T;
}
