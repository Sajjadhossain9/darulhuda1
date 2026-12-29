import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { pageHref, readPage } from "./routes";
import { dict, type Lang, type Dict } from "./i18n";

type AppCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
  dark: boolean;
  setDark: (d: boolean) => void;
  page: string;
  setPage: (p: string) => void;
};

const Ctx = createContext<AppCtx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem("dh-lang") as Lang | null;
    return saved && ["bn", "en", "ar"].includes(saved) ? saved : "bn";
  });
  const [dark, setDarkState] = useState<boolean>(() => localStorage.getItem("dh-dark") === "1");
  const [page, setPageState] = useState<string>(() => readPage());

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("dh-lang", l);
  };
  const setDark = (d: boolean) => {
    setDarkState(d);
    localStorage.setItem("dh-dark", d ? "1" : "0");
  };
  const setPage = (p: string) => {
    setPageState(p);
    const next=pageHref(p);
    if(import.meta.env.BASE_URL==="/"){if(window.location.pathname!==next||window.location.hash)window.history.pushState(null,"",next)}else if(window.location.hash!==next)window.location.hash=next;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Apply dir + lang to <html> whenever language changes — fixes the "doesn't switch" issue
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = dict[lang].dir;
    html.setAttribute("data-lang", lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    const sync=()=>{
      const route=readPage();
      if(import.meta.env.BASE_URL==="/"&&window.location.hash.startsWith("#/"))window.history.replaceState(null,"",pageHref(route));
      setPageState(route);
    };
    sync();
    window.addEventListener("hashchange",sync);
    window.addEventListener("popstate",sync);
    return ()=>{window.removeEventListener("hashchange",sync);window.removeEventListener("popstate",sync)};
  }, []);

  return (
    <Ctx.Provider value={{ lang, setLang, t: dict[lang], dark, setDark, page, setPage }}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp must be inside AppProvider");
  return c;
}
