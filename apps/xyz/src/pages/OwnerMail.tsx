import {useEffect,useState,type FormEvent} from "react";
import {getApiToken} from "../auth/apiToken";
type Mail={id:string;recipient:string;subject:string;status:string;created_at:string};
async function request<T>(payload?:Record<string,unknown>):Promise<T>{
 const token=await getApiToken();
 const r=await fetch("/api/owner"+(payload?"":"?mail=1"),{method:payload?"POST":"GET",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:payload?JSON.stringify(payload):undefined,cache:"no-store",credentials:"omit"});
 const data=await r.json().catch(()=>({error:"Email service unavailable."}));
 if(!r.ok)throw new Error(data.error||"Email service unavailable.");
 return data as T;
}
export function OwnerMail(){
 const [to,setTo]=useState(""),[subject,setSubject]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[configured,setConfigured]=useState(false),[messages,setMessages]=useState<Mail[]>([]),[error,setError]=useState(""),[status,setStatus]=useState("");
 async function refresh(){const d=await request<{configured:boolean;messages:Mail[]}>();setConfigured(d.configured);setMessages(d.messages);}
 useEffect(()=>{void refresh().catch(e=>setError(e.message));},[]);
 async function submit(e:FormEvent){
  e.preventDefault();if(busy||!window.confirm("Send this email to "+to+"?"))return;
  setBusy(true);setError("");setStatus("");
  try{await request({action:"send-email",to,subject,message});setStatus("Email accepted by the provider. Inbox delivery is not guaranteed.");setTo("");setSubject("");setMessage("");}
  catch(e){setError(e instanceof Error?e.message:"Send failed.");}
  finally{setBusy(false);void refresh().catch(()=>{});}
 }
 return <div className="hub-list"><form className="center-panel center-form" onSubmit={submit}>
 <h2>Compose email</h2><p>Send individual, legitimate correspondence using the Zuzify domain. Limit: 20 attempts per hour. Not for bulk or unsolicited marketing.</p>
 <label>From<input readOnly value="Zuzify Owner &lt;owner@zuzify.xyz&gt;"/></label>
 <label>To<input type="email" required maxLength={254} placeholder="person@example.com" value={to} onChange={e=>setTo(e.target.value)}/></label>
 <label>Subject<input required maxLength={150} value={subject} onChange={e=>setSubject(e.target.value)}/></label>
 <label>Message<textarea required rows={8} maxLength={6000} value={message} onChange={e=>setMessage(e.target.value)}/></label>
 {!configured&&<p role="status">Email sending is unavailable until the service is configured.</p>}
 {error&&<p className="portal-error" role="alert">{error}</p>}{status&&<p role="status">{status}</p>}
 <button className="portal-primary" disabled={!configured||busy||!to.trim()||!subject.trim()||!message.trim()}>{busy?"Sending…":"Send email"}</button>
 </form><section className="center-panel"><h2>Recent sends</h2><p>Provider acceptance is not a delivery receipt. Message bodies are not stored in this history.</p>{messages.length?messages.map(m=><article className="hub-row" key={m.id}><div><strong>{m.subject}</strong><small>{m.recipient} · {new Date(m.created_at).toLocaleString()} · {m.status}</small></div></article>):<p>No recent sends.</p>}</section></div>;
}
