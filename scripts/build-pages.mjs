import {readFile,writeFile} from "node:fs/promises";
const pages=JSON.parse(await readFile("src/seoPages.json","utf8"));
const html=await readFile("dist/index.html","utf8");
const SITE="https://madrasahdarulhuda.com";
// GitHub Pages uses relative base/hash routes; leave the existing single-file build intact.
if(!html.includes('href="/image/logo.png"'))process.exit(0);
const escape=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const departments={
 "department/academy":["দারুল হুদা একাডেমি","Playgroup to Grade Five, integrated Islamic and general education."],
 "department/boys":["দারুল হুদা মাদরাসা (বালক শাখা)","Boys’ Maktab, Nazera and Hifzul Quran programs."],
 "department/girls":["দারুল হুদা মাদরাসা (বালিকা শাখা)","Girls’ Maktab, Nazera and Hifzul Quran programs."],
 "department/after-school":["আফটার স্কুল মাকতাব","After-school Quran and Islamic education."]
};
const indexed=["home","about","academic","admission","fees","syllabus","prospectus","notice","information","contact",...Object.keys(departments)];
Object.assign(pages,departments);
for(const [page,[name,description]] of Object.entries(pages)){
 if(page==="home")continue;
 const title=escape(name+" | Madrasah Darul Huda, Lalmonirhat"),desc=escape(description),url=SITE+(page==="girls"?"/department/girls":"/"+page);
 let copy=html.replace(/<title>.*?<\/title>/, "<title>"+title+"</title>")
  .replace(/(<meta name="description" content=")[^"]*(")/,"$1"+desc+"$2")
  .replace(/(<link rel="canonical" href=")[^"]*(")/,"$1"+url+"$2")
  .replace(/(<meta property="og:url" content=")[^"]*(")/,"$1"+url+"$2")
  .replace(/(<meta property="og:title" content=")[^"]*(")/,"$1"+title+"$2")
  .replace(/(<meta property="og:description" content=")[^"]*(")/,"$1"+desc+"$2")
  .replace(/(<meta name="twitter:title" content=")[^"]*(")/,"$1"+title+"$2")
  .replace(/(<meta name="twitter:description" content=")[^"]*(")/,"$1"+desc+"$2");
 if(page==="admin"||page==="search")copy=copy.replace('content="index, follow"','content="noindex, follow"');
 await writeFile("dist/"+page.replace("/","-")+".html",copy);
}
await writeFile("dist/sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+indexed.map(p=>"  <url><loc>"+SITE+(p==="home"?"/":"/"+p)+"</loc></url>").join("\n")+"\n</urlset>\n");
