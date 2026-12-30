import {createClient} from '@supabase/supabase-js';
import {createHash} from 'node:crypto';
const reply=(status,data)=>Response.json(data,{status,headers:{'cache-control':'no-store','referrer-policy':'no-referrer'}});
export default async request=>{
 if(request.method!=='POST') return reply(405,{error:'Метод не поддерживается'});
 const ip=request.headers.get('x-nf-client-connection-ip');
 if(!ip) return reply(503,{error:'Проверка временно недоступна'});
 let body; try{body=await request.json()}catch{return reply(400,{error:'Некорректный запрос'})}
 const code=String(body.code||'').trim().toLowerCase().replace(/^nr-/,'NR-');
 const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key) return reply(503,{error:'Сервис временно недоступен'});
 const db=createClient(url,key,{auth:{persistSession:false}});
 const bucket=createHash('sha256').update(ip).digest('hex');
 const {data,error}=await db.rpc('lookup_order_tracking',{p_code:code,p_bucket:bucket});
 if(error) return reply(503,{error:'Сервис временно недоступен'});
 if(data?.limited) return reply(429,{error:'Слишком много попыток. Попробуйте через 10 минут.'});
 if(!data) return reply(404,{error:'Заявка не найдена. Проверьте номер.'});
 return reply(200,data);
};