import pages from "./seoPages.json";
import {useEffect} from "react";
import {useApp} from "./context";
import {useCms} from "./lib/CmsContext";

export const SITE = "https://madrasahdarulhuda.com";
export function Seo(){
  const {page}=useApp();
  const {departments,loading,content}=useCms();
  useEffect(()=>{
    const all=pages as Record<string,string[]>;
    const department=page.startsWith("department/")?departments.find(d=>d.id===page.split("/")[1]):undefined;
    const admission=page.startsWith("admission/");
    const route=all[page]?page:admission?"admission":page.startsWith("department/")?"academic":"home";
    const [name,description]=department?[department.name_bn,department.description_en||department.description_bn]:all[route];
    const valid=!!all[page]||!!department||admission;
    const unpublished=!!({teachers:"teacher",hafeez:"hafiz",videos:"video"} as Record<string,string>)[page]&&!content.some(i=>i.kind===({teachers:"teacher",hafeez:"hafiz",videos:"video"} as Record<string,string>)[page]);
    const noindex=page==="admin"||page==="search"||admission||(!valid&&!loading)||unpublished;
    const canonical=SITE+(page==="home"?"/":page==="girls"?"/department/girls":admission?"/admission":"/"+page);
    const title=name+" | Madrasah Darul Huda, Lalmonirhat";
    document.title=title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href",canonical);
    for(const [selector,value] of [
      ['meta[name="description"]',description],
      ['meta[name="robots"]',noindex?"noindex, follow":"index, follow"],
      ['meta[property="og:title"]',title],['meta[property="og:description"]',description],['meta[property="og:url"]',canonical],
      ['meta[name="twitter:title"]',title],['meta[name="twitter:description"]',description],
    ])document.querySelector(selector)?.setAttribute("content",value);
  },[page,departments,content,loading]);
  return null;
}
