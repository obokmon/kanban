import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
const NAME='wife_kanban_session';
export function configured(){return (process.env.APP_PASSWORD||'').length>=12&&(process.env.SESSION_SECRET||'').length>=32;}
function signature(value){return createHmac('sha256',process.env.SESSION_SECRET).update(value+'|'+process.env.APP_PASSWORD).digest('hex');}
function equal(a,b){return a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));}
export function sameOrigin(req){try{return !req.headers?.origin||new URL(req.headers.origin).host===req.headers.host;}catch{return false;}}
export function isAuthorized(req){
 if(!configured())return false;
 try{const cookie=(req.headers?.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(NAME+'='));if(!cookie)return false;const [expiry,mac]=cookie.slice(NAME.length+1).split('.');return /^\d+$/.test(expiry)&&/^[a-f0-9]{64}$/.test(mac)&&Number(expiry)>Date.now()&&equal(mac,signature(expiry));}catch{return false;}
}
export function passwordMatches(value){return typeof value==='string'&&equal(createHash('sha256').update(value).digest('hex'),createHash('sha256').update(process.env.APP_PASSWORD).digest('hex'));}
export function sessionCookie(){const expiry=String(Date.now()+7*86400000);return `${NAME}=${expiry}.${signature(expiry)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${process.env.VERCEL?'; Secure':''}`;}
