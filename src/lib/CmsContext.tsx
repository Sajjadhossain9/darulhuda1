import {createContext,useContext,useEffect,useState, type ReactNode} from "react";
import {supabase,DEPARTMENTS,FALLBACK_CONTENT,type Department,type Content,type Settings} from "./cms";
type Data={departments:Department[];content:Content[];settings:Settings;loading:boolean;error:string;refresh:()=>Promise<void>};
const Context=createContext<Data|null>(null);
export function CmsProvider({children}:{children:ReactNode}){
 const [departments,setDepartments]=useState(DEPARTMENTS);
 const [content,setContent]=useState<Content[]>(FALLBACK_CONTENT);
 const [settings,setSettings]=useState<Settings>({id:1,admissions_open:false});
 const [loading,setLoading]=useState(!!supabase);
 const [error,setError]=useState("");
 async function refresh(){
   if(!supabase)return;
   setLoading(true);setError("");
   try {
     const [d,c,s]=await Promise.all([supabase.from("dh_departments").select("*").eq("published",true).order("sort_order"),supabase.from("dh_content").select("*").eq("published",true).order("sort_order"),supabase.from("dh_settings").select("*").eq("id",1).single()]);
     if(d.error||c.error||s.error)throw Error("Content could not be loaded. Please try again.");
     setDepartments(d.data as Department[]);setContent((c.data as Content[]).filter(i=>!i.department_id||d.data.some(dep=>dep.id===i.department_id)));setSettings(s.data as Settings);
   }catch(e){setError(e instanceof Error?e.message:"Connection failed");setSettings({id:1,admissions_open:false});}
   finally{setLoading(false)}
 }
 useEffect(()=>{void refresh()},[]);
 return <Context.Provider value={{departments,content,settings,loading,error,refresh}}>{children}</Context.Provider>
}
export function useCms(){const c=useContext(Context);if(!c)throw Error("CmsProvider missing");return c}
