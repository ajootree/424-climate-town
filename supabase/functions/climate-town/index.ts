import {createHandler} from './handler.js';
const allowed=Deno.env.get('CLIMATE_ALLOWED_ORIGINS');
const origins=[...new Set([...(allowed?allowed.split(',').map(x=>x.trim()).filter(Boolean):['https://ajootree.github.io','http://localhost:3000']),'https://424-climate-town.pages.dev','https://424-climate.ajtr.kr'])];
Deno.serve(createHandler({url:Deno.env.get('SUPABASE_URL')!,anonKey:Deno.env.get('SUPABASE_ANON_KEY')!,serviceKey:Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,origins}));
