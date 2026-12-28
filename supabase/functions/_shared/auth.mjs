// Telegram Mini App HMAC authentication. Never trust initDataUnsafe.
const bytes=s=>new TextEncoder().encode(s);
async function hmac(key,data){const k=await crypto.subtle.importKey('raw',key,{name:'HMAC',hash:'SHA-256'},false,['sign']);return new Uint8Array(await crypto.subtle.sign('HMAC',k,bytes(data)));}
export async function verifyInitData(raw,token,now=Date.now()){
 if(typeof raw!=='string'||!raw||raw.length>8192||!token)throw new Error('Unauthorized');
 const params=new URLSearchParams(raw), keys=[...params.keys()];
 if(new Set(keys).size!==keys.length)throw new Error('Unauthorized');
 const hash=params.get('hash');if(!hash||!/^[a-f0-9]{64}$/i.test(hash))throw new Error('Unauthorized');
 params.delete('hash');
 const check=[...params.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>k+'='+v).join('\n');
 const secret=await hmac(bytes('WebAppData'),token);
 const expected=await hmac(secret,check);
 let diff=0;for(let i=0;i<32;i++)diff|=expected[i]^parseInt(hash.slice(i*2,i*2+2),16);
 if(diff!==0)throw new Error('Unauthorized');
 const authDate=Number(params.get('auth_date')),seconds=Math.floor(now/1000);
 if(!Number.isSafeInteger(authDate)||authDate>seconds+60||seconds-authDate>86400)throw new Error('Unauthorized');
 let user;try{user=JSON.parse(params.get('user')||'null')}catch{throw new Error('Unauthorized')}
 if(!user||!Number.isSafeInteger(user.id)||user.id<=0)throw new Error('Unauthorized');
 return String(user.id);
}
