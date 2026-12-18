export type Site={domain:string;title:string;category:"owned"|"hosted"};

export function parseDirectory(data:unknown):Site[]{
  if(!data||typeof data!=="object"||!("sites" in data)||!Array.isArray(data.sites))
    throw new Error("Invalid directory response.");
  const sites=new Map<string,Site>();
  for(const row of data.sites){
    if(!row||typeof row!=="object"||typeof row.domain!=="string"||typeof row.title!=="string")continue;
    if(row.category!=="owned"&&row.category!=="hosted")continue;
    const domain=row.domain.trim().toLowerCase();
    const title=row.title.trim();
    if(!title||domain.length>253||!domain.includes(".")||!domain.split(".").every(
      part=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part)))continue;
    const previous=sites.get(domain);
    if(!previous||(previous.category==="hosted"&&row.category==="owned"))
      sites.set(domain,{domain,title,category:row.category});
  }
  if(data.sites.length&&!sites.size)throw new Error("Invalid directory entries.");
  return [...sites.values()];
}
