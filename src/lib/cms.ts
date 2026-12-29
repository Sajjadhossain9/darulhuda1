import { createClient } from "@supabase/supabase-js";
const env = (import.meta as ImportMeta & { env: Record<string,string|undefined> }).env;
export const supabase = env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY
  ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false } }) : null;

export type Department = {id:string; name_bn:string; name_en:string; description_bn:string; description_en:string; programs:string; sort_order:number; published:boolean};
export type Kind = "teacher"|"hafiz"|"notice"|"video"|"syllabus"|"fee"|"prospectus"|"information";
export type Content = {id:string; kind:Kind; department_id:string|null; title_bn:string; title_en:string; body_bn:string; body_en:string; url:string; amount:number|null; sort_order:number; published:boolean};
export type Settings={id:number; admissions_open:boolean};
export const DEPARTMENTS:Department[]=[
 {id:"academy",name_bn:"দারুল হুদা একাডেমি",name_en:"Darul Huda Academy",description_bn:"প্লে থেকে পঞ্চম শ্রেণি (ছাত্র/ছাত্রী)। ইসলামী ও জেনারেল শিক্ষার সমন্বয়।",description_en:"Playgroup through Grade Five, for boys and girls. Integrated Islamic and general education.",programs:"প্লে,নার্সারি,প্রথম,দ্বিতীয়,তৃতীয়,চতুর্থ,পঞ্চম",sort_order:1,published:true},
 {id:"boys",name_bn:"দারুল হুদা মাদরাসা (বালক শাখা)",name_en:"Darul Huda Madrasah – Boys",description_bn:"তৃতীয় থেকে পঞ্চম শ্রেণি; মক্তব, নাজেরা ও হিফজুল কুরআন।",description_en:"Grades Three through Five; Maktab, Nazera and Hifzul Quran.",programs:"মক্তব,নাজেরা,হিফজুল কুরআন",sort_order:2,published:true},
 {id:"girls",name_bn:"দারুল হুদা মাদরাসা (বালিকা শাখা)",name_en:"Darul Huda Madrasah – Girls",description_bn:"তৃতীয় থেকে পঞ্চম শ্রেণি; মক্তব, নাজেরা ও হিফজুল কুরআন।",description_en:"Grades Three through Five; Maktab, Nazera and Hifzul Quran.",programs:"মক্তব,নাজেরা,হিফজুল কুরআন",sort_order:3,published:true},
 {id:"after-school",name_bn:"আফটার স্কুল মাকতাব",name_en:"After School Maktab",description_bn:"স্কুলগামী শিক্ষার্থীদের কুরআন, মাসাইল ও ফরযে আইন শিক্ষা।",description_en:"Quran, Islamic practices and essential religious knowledge for school-going students.",programs:"মক্তব,নাজেরা,হিফজুল কুরআন",sort_order:4,published:true}
];
const prospectus=(id:string,title_bn:string,title_en:string,url:string,sort_order:number):Content=>({id,kind:"prospectus",department_id:null,title_bn,title_en,body_bn:"",body_en:"",url,amount:null,sort_order,published:true});
export const PROSPECTUS=[prospectus("front","মাদরাসা পরিচিতি","Institution prospectus","prospectus/front.webp",1),prospectus("back","ভর্তি, ফি ও পাঠ্যসূচি","Admission, fees and syllabus","prospectus/back.webp",2)];
export const FALLBACK_CONTENT:Content[]=[...PROSPECTUS,...DEPARTMENTS.flatMap((d,i)=>[
 {...prospectus("syllabus-"+d.id,"বার্ষিক পাঠ্যসূচি","Annual syllabus","prospectus/back.webp",i+1),kind:"syllabus" as const,department_id:d.id},
 {...prospectus("fee-"+d.id,"প্রকাশিত ফি তালিকা","Printed fee schedule","prospectus/back.webp",i+1),kind:"fee" as const,department_id:d.id,body_bn:"বর্তমান ফি অফিস থেকে নিশ্চিত করুন।",body_en:"Confirm current fees with the office."}
])];
export const label=(bn:string,en:string,lang:string)=>lang==="bn"?bn:en||bn;
export const titleFor=(item:Content,lang:string)=>label(item.title_bn,item.title_en,lang);
export const deptFor=(item:Department,lang:string)=>label(item.name_bn,item.name_en,lang);
export const bodyFor=(item:Content,lang:string)=>label(item.body_bn,item.body_en,lang);
export const KINDS:Record<Kind,[string,string]>={teacher:["শিক্ষক","Teachers"],hafiz:["হাফেজ","Hafiz graduates"],notice:["নোটিশ","Notices"],video:["ভিডিও","Videos"],syllabus:["পাঠ্যসূচি","Syllabus"],fee:["ফি","Fees"],prospectus:["প্রসপেক্টাস","Prospectus"],information:["অন্যান্য তথ্য","Information"]};
export const PAGE_FOR:Record<Kind,string>={teacher:"teachers",hafiz:"hafeez",notice:"notice",video:"videos",syllabus:"syllabus",fee:"fees",prospectus:"prospectus",information:"information"};
export function safeUrl(value:string, image=false):string {
  const s=value.trim();
  if (/^(prospectus|image)\/[\w.-]+$/.test(s)) return new URL(s,new URL(import.meta.env.BASE_URL,window.location.href.split("#")[0])).href;
  try {
    const u=new URL(s);
    if(u.protocol!=="https:" || u.username || u.password) return "";
    if(image && u.hostname==="drive.google.com"){
      const id=u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] || u.searchParams.get("id");
      if(id && /^[\w-]+$/.test(id)) return "https://drive.google.com/thumbnail?id="+encodeURIComponent(id)+"&sz=w1200";
    }
    return u.href;
  } catch {return ""}
}
export function youtubeId(value:string):string {
  try {const u=new URL(value);if(u.protocol!=="https:") return "";const v=u.hostname==="youtu.be"?u.pathname.slice(1):["youtube.com","www.youtube.com","m.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(u.hostname)?u.searchParams.get("v")||u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1]:"";return v&&/^[\w-]{11}$/.test(v)?v:""}catch{return ""}
}
