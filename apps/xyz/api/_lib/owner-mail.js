import {randomUUID} from "node:crypto";
import {clean,fail} from "./communications.js";

export async function history(sql,u){
 return sql`SELECT id,recipient,subject,status,created_at FROM zuzify_comms.owner_mail WHERE owner_id=${u.id} ORDER BY created_at DESC LIMIT 30`;
}
export async function ownerMail(sql,u,b){
 if(!process.env.RESEND_API_KEY)throw fail(503,"Email delivery is not configured.");
 const to=clean(b.to,254),subject=clean(b.subject,150),message=clean(b.message,6000);
 if(!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(to)||/[\r\n]/.test(subject))throw fail(400,"Enter one valid email address and a single-line subject.");
 const id=randomUUID(),hour=Math.floor(Date.now()/3600000);
 const rows=await sql`INSERT INTO zuzify_comms.owner_mail(id,owner_id,recipient,subject,hour_bucket,slot)
 SELECT ${id}::uuid,${u.id},${to},${subject},${hour},s FROM generate_series(1,20) AS g(s)
 WHERE NOT EXISTS(SELECT 1 FROM zuzify_comms.owner_mail m WHERE m.owner_id=${u.id} AND m.hour_bucket=${hour} AND m.slot=s)
 ORDER BY s LIMIT 1 ON CONFLICT DO NOTHING RETURNING id`;
 if(!rows.length)throw fail(429,"Hourly email limit reached or another send is in progress.");
 const payload={from:"Zuzify Owner <owner@zuzify.xyz>",to:[to],subject,text:message+"\n\n— Zuzify\nhttps://zuzify.xyz"};
 if(process.env.ZUZIFY_SUPPORT_INBOX)payload.reply_to=process.env.ZUZIFY_SUPPORT_INBOX;
 let status="unknown",providerId=null;
 try{
  const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"zuzify-owner/"+id},body:JSON.stringify(payload),signal:AbortSignal.timeout(8000),redirect:"error"});
  if(r.ok){status="accepted";const result=await r.json().catch(()=>({}));providerId=typeof result.id==="string"?result.id:null;}
  else if(r.status<500)status="rejected";
 }catch{}
 try{await sql`UPDATE zuzify_comms.owner_mail SET status=${status},provider_id=${providerId} WHERE id=${id}::uuid`;}catch{console.error("Owner email audit status update failed");}
 if(status==="rejected")throw fail(502,"The email provider rejected this message. Check sender configuration.");
 if(status!=="accepted")throw fail(503,"Delivery status is unknown. Check Resend before trying again.");
 return {ok:true,status:"accepted"};
}
