import {configured,isAuthorized,sameOrigin,passwordMatches,sessionCookie} from '../lib/session.js';
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!configured())return res.status(503).json({error:'APP_PASSWORD는 12자 이상, SESSION_SECRET는 32자 이상으로 설정해 주세요.'});
 if(req.method==='GET')return res.status(isAuthorized(req)?200:401).json({ok:isAuthorized(req)});
 if(req.method==='POST'){
  if(!sameOrigin(req))return res.status(403).json({error:'허용되지 않은 요청입니다.'});
  if(!passwordMatches(req.body?.password))return res.status(401).json({error:'비밀번호가 맞지 않습니다.'});
  res.setHeader('Set-Cookie',sessionCookie());return res.status(200).json({ok:true});
 }
 return res.status(405).json({error:'Method not allowed'});
}
