import test from 'node:test';
import assert from 'node:assert/strict';
import {isAuthorized,sessionCookie,passwordMatches,sameOrigin} from '../lib/session.js';
import handler from '../api/session.js';
process.env.APP_PASSWORD='test-only-long-password';process.env.SESSION_SECRET='test-only-secret-for-session-32-characters';
const response=()=>({headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.statusCode=n;return this},json(v){this.body=v;return this}});
test('signed cookie, tampering, rotation and same-origin login',()=>{
 const cookie=sessionCookie().split(';')[0];assert(isAuthorized({headers:{cookie}}));assert(!isAuthorized({headers:{cookie:cookie+'x'}}));assert(!isAuthorized({headers:{}}));assert(passwordMatches('test-only-long-password'));assert(!passwordMatches('wrong'));assert(!sameOrigin({headers:{origin:'https://evil.test',host:'example.test'}}));
 const out=response();handler({method:'POST',headers:{host:'example.test',origin:'https://example.test'},body:{password:'test-only-long-password'}},out);assert.equal(out.statusCode,200);assert(out.headers['Set-Cookie'].includes('HttpOnly'));
 const bad=response();handler({method:'POST',headers:{host:'example.test'},body:{password:'wrong'}},bad);assert.equal(bad.statusCode,401);
 process.env.APP_PASSWORD='rotated-test-password';assert(!isAuthorized({headers:{cookie}}));process.env.APP_PASSWORD='test-only-long-password';
});
