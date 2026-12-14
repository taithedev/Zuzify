import {useEffect,useState} from "react";
import "./websites.css";
import {Link} from "react-router-dom";
import {ArrowUpRight,Bell,LifeBuoy} from "lucide-react";
type Site={domain:string;title:string;category:"owned"|"hosted"};
export function Websites(){const [sites,setSites]=useState<Site[]|null>(null),[error,setError]=useState(""),[query,setQuery]=useState(""),[attempt,setAttempt]=useState(0);
useEffect(()=>{
  const controller=new AbortController();
  let active=true;
  setError("");setSites(null);
  const timer=window.setTimeout(()=>controller.abort(),10000);
  void fetch("/api/directory",{cache:"no-store",signal:controller.signal})
    .then(async response=>{
      if(!response.ok)throw new Error("Directory unavailable.");
      const data=await response.json() as {sites?:unknown};
      if(!Array.isArray(data.sites))throw new Error("Invalid directory response.");
      return data.sites;
    })
    .then(data=>{if(active)setSites(data)})
    .catch(()=>{if(active)setError("The directory is temporarily unavailable.")})
    .finally(()=>window.clearTimeout(timer));
  return()=>{active=false;window.clearTimeout(timer);controller.abort()};
},[attempt]);
const filtered=(sites||[]).filter(s=>(s.title+" "+s.domain).toLowerCase().includes(query.trim().toLowerCase()));
return <section className="sites-page"><div className="center-hero"><span className="eyebrow">ZUZIFY / GLOBAL HUB</span><h1>Everything Zuzify.<br/>One place.</h1><p>Explore owned domains and hosted projects. Manage your Zuzify ID, support and notifications.</p><div className="center-shortcuts"><Link className="portal-primary" to="/account">Your Zuzify ID <ArrowUpRight size={16}/></Link><Link className="portal-quiet" to="/support">Get support</Link></div></div>
<div className="center-tiles"><Link to="/support"><LifeBuoy size={22}/><strong>Support center</strong><span>Open and track support tickets.</span></Link><Link to="/notifications"><Bell size={22}/><strong>Notifications</strong><span>Updates, rank changes and email preferences.</span></Link></div>
<div className="hub-toolbar"><input type="search" aria-label="Search websites" placeholder="Search websites…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
{error?<div><p role="alert">{error}</p><button type="button" className="portal-quiet" onClick={()=>setAttempt(value=>value+1)}>Retry directory</button></div>:!sites?<p role="status">Loading directory…</p>:["owned","hosted"].map(category=><section className="hub-section" key={category}><span className="eyebrow">{category==="owned"?"01 / OFFICIAL DOMAINS":"02 / HOSTED PROJECTS"}</span><h2>{category==="owned"?"Main websites":"Vercel websites"}</h2><div className="sites-list">{filtered.filter(s=>s.category===category).map(s=><article className="sites-entry" key={s.domain}><h2>{s.title}</h2><p className="sites-entry-byline">{category==="owned"?"Owned domain":"Vercel hosted"}</p><a className="sites-entry-link" href={"https://"+s.domain} target="_blank" rel="noopener noreferrer">{s.domain} ↗</a></article>)}</div>{!filtered.some(s=>s.category===category)&&<p className="hub-muted">No matching websites.</p>}</section>)}</section>}
