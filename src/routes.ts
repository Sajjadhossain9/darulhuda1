export function pageHref(page:string) {
  return import.meta.env.BASE_URL === "/" ? (page==="home"?"/":"/"+page) : "#/"+page;
}
export function readPage() {
  const hash=window.location.hash;
  return hash.startsWith("#/")?hash.slice(2).replace(/\/$/,"")||"home":
    import.meta.env.BASE_URL==="/" ? window.location.pathname.replace(/^\/+|\/+$/g,"")||"home":"home";
}
