import PageLink from "./PageLink";
import logoImg from "../assets/logo.png";
import { useApp } from "../context";

export default function Footer() {
  const { t, lang } = useApp();

  return (
    <footer className="relative mt-16 border-t border-emerald-200/40 bg-gradient-to-b from-emerald-50 to-white text-slate-700 dark:border-emerald-900/40 dark:from-slate-950 dark:to-slate-950 dark:text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <img src={logoImg} alt="Madrasah Darul Huda Logo" className="h-12 w-12 rounded-full" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
            <h3 className="text-lg font-extrabold text-emerald-800 dark:text-emerald-300">{t.siteName}</h3>
          </div>
          <p className="text-sm">{t.tagline}</p>
          <p className="text-xs">{t.contact.addressMain}</p>
        </div>

        <div>
          <h4 className="mb-3 font-bold text-emerald-800 dark:text-emerald-300">{t.footer.quickLinks}</h4>
          <ul className="space-y-2 text-sm">
            {(["home","about","academic","admission","contact"] as const).map((p) => (
              <li key={p}><PageLink page={p} className="hover:text-emerald-600 hover:underline">{(t.nav as any)[p]}</PageLink></li>
            ))}
            {([["fees","ফি তালিকা","Fees"],["syllabus","পাঠ্যসূচি","Syllabus"],["prospectus","প্রসপেক্টাস","Prospectus"],["notice","নোটিশ","Notices"],["videos","ভিডিও","Videos"],["information","প্রাতিষ্ঠানিক তথ্য","Information"]] as const).map(([p,bn,en])=><li key={p}><PageLink page={p} className="hover:underline">{lang==="bn"?bn:en}</PageLink></li>)}
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-bold text-emerald-800 dark:text-emerald-300">{t.contact.phone}</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="tel:01711962740" className="hover:text-emerald-600">📞 01711-962740</a></li>
            <li><a href="tel:01805448500" className="hover:text-emerald-600">📞 01805-448500</a></li>
            <li><a href="https://wa.me/8801711962740" className="hover:text-emerald-600">💬 WhatsApp</a></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-bold text-emerald-800 dark:text-emerald-300">Administration</h4>
          <PageLink page="admin" className="font-semibold text-emerald-700 underline dark:text-emerald-300">Admin login</PageLink>
        </div>
      </div>
      <div className="border-t border-emerald-100 px-4 py-4 text-center text-xs dark:border-emerald-900">
        © {new Date().getFullYear()} {t.siteName}. {t.footer.rights}.
      </div>
    </footer>
  );
}
