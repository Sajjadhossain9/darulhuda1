import { createClient } from "npm:@supabase/supabase-js@2.121.0";
const allowed = new Set((Deno.env.get("ALLOWED_ORIGINS") || "https://madrasahdarulhuda.com,https://www.madrasahdarulhuda.com").split(",").map(x=>x.trim()));
const url=Deno.env.get("SUPABASE_URL")!;
const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const trim=(x:unknown)=>typeof x==="string"?x.trim():"";
async function sync(id:string){
 const endpoint=Deno.env.get("SHEETS_WEBHOOK_URL"),secret=Deno.env.get("SHEETS_WEBHOOK_SECRET");
 if(!endpoint||!secret)return "pending";
 try{
  const u=new URL(endpoint);if(u.protocol!=="https:"||u.hostname!=="script.google.com")throw Error("Bad endpoint");
  const {data,error}=await db.from("dh_admissions").select("id,created_at,department_id,program,student_name,guardian_name,phone,status").eq("id",id).single();
  if(error||!data)throw Error("Not found");
  const response=await fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({secret,application:data}),signal:AbortSignal.timeout(12000)});
  const result=await response.json();if(!response.ok||result.ok!==true)throw Error("Sheet sync failed");
  const updated=await db.from("dh_admissions").update({sheet_status:"synced"}).eq("id",id);if(updated.error)throw updated.error;
  return "synced";
 }catch{await db.from("dh_admissions").update({sheet_status:"failed"}).eq("id",id);return "failed"}
}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Access-Control-Allow-Origin":allowed.has(origin)?origin:"https://madrasahdarulhuda.com","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Content-Type":"application/json"};
 const send=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(origin&&!allowed.has(origin))return send({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return send({error:"Method not allowed"},405);
 try{
  const raw=await req.text();if(raw.length>8000)return send({error:"Request too large"},413);
  const a=JSON.parse(raw);
  if(a.action==="retry"){
   const token=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"")||"";
   const {data,error}=await db.auth.getUser(token);
   if(error||!data.user)return send({error:"Unauthorized"},401);
   const admin=await db.from("dh_admins").select("user_id").eq("user_id",data.user.id).maybeSingle();
   if(admin.error||!admin.data)return send({error:"Forbidden"},403);
   if(!/^[0-9a-f-]{36}$/i.test(trim(a.id)))return send({error:"Invalid ID"},400);
   const found=await db.from("dh_admissions").select("id").eq("id",a.id).maybeSingle();
   if(found.error||!found.data)return send({error:"Not found"},404);
   return send({sheet_status:await sync(a.id)});
  }
  if(trim(a.website))return send({error:"Invalid submission"},400);
  const student_name=trim(a.student_name),guardian_name=trim(a.guardian_name),phone=trim(a.phone).replace(/^\+?880/,"0"),department_id=trim(a.department_id),program=trim(a.program),address=trim(a.address),age=Number(a.age);
  if(a.consent!==true||student_name.length<2||student_name.length>100||guardian_name.length<2||guardian_name.length>100||!/^01[3-9][0-9]{8}$/.test(phone)||!Number.isInteger(age)||age<3||age>99||address.length<2||address.length>500||program.length<1||program.length>100)return send({error:"Check the required fields"},400);
  const [s,d]=await Promise.all([db.from("dh_settings").select("admissions_open").eq("id",1).single(),db.from("dh_departments").select("id,programs,published").eq("id",department_id).maybeSingle()]);
  if(s.error||d.error)return send({error:"Service unavailable"},503);
  if(!s.data?.admissions_open||!d.data?.published||!d.data.programs.split(",").map((x:string)=>x.trim()).includes(program))return send({error:"Admission is closed or program is invalid"},400);
  const recent=await db.from("dh_admissions").select("id",{count:"exact",head:true}).eq("phone",phone).gte("created_at",new Date(Date.now()-86400000).toISOString());
  if(recent.error)return send({error:"Service unavailable"},503);
  if((recent.count||0)>=5)return send({error:"Too many applications. Please contact the office."},429);
  const inserted=await db.from("dh_admissions").insert({student_name,guardian_name,phone,department_id,program,address,age,consent:true}).select("id").single();
  if(inserted.error||!inserted.data)return send({error:"Could not save application"},503);
  const id=inserted.data.id;const sheet_status=await sync(id);
  return send({id,sheet_status},201);
 }catch{return send({error:"Could not process the request"},400)}
});
