export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET')return res.status(200).json({ok:true,authenticationRequired:false});
 return res.status(405).json({error:'Method not allowed'});
}
