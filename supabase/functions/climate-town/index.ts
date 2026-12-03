import {createHandler} from './handler.js';
const allowed=Deno.env.get('CLIMATE_ALLOWED_ORIGINS');
Deno.serve(createHandler({url:Deno.env.get('SUPABASE_URL')!,anonKey:Deno.env.get('SUPABASE_ANON_KEY')!,serviceKey:Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,...(allowed?{origins:allowed.split(',').map(x=>x.trim())}:{})}));
