import { AppProvider, useApp } from "./context";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Floating from "./components/Floating";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import {CmsProvider} from "./lib/CmsContext";
import {AdmissionForm,Collection,DepartmentDirectory,Search} from "./pages/CmsPages";
import {supabase} from "./lib/cms";
import {
  About, Teachers, Notice, Gallery, Contact,
  Scholars, Guardians, Hafeez, Student,
} from "./pages/Pages";

function Router() {
  const { page } = useApp();
  if(page.startsWith("department/")) return <DepartmentDirectory id={page.split("/")[1]}/>;
  if(page.startsWith("admission/")) return <AdmissionForm key={page} initial={page.split("/")[1]}/>;
  switch (page) {
    case "home": return <Home />;
    case "about": return <About />;
    case "academic": return <DepartmentDirectory />;
    case "search": return <Search/>;
    case "admin": return <Admin/>;
    case "prospectus": return <Collection kind="prospectus"/>;
    case "fees": return <Collection kind="fee"/>;
    case "syllabus": return <Collection kind="syllabus"/>;
    case "videos": return <Collection kind="video"/>;
    case "information": return <Collection kind="information"/>;
    case "teachers": return supabase?<Collection kind="teacher"/>:<Teachers/>;
    case "scholars": return <Scholars />;
    case "guardians": return <Guardians />;
    case "hafeez": return supabase?<Collection kind="hafiz"/>:<Hafeez/>;
    case "student": return <Student />;
    case "notice": return supabase?<Collection kind="notice"/>:<Notice/>;
    case "gallery": return <Gallery />;
    case "contact": return <Contact />;
    case "admission": return <AdmissionForm/>;
    case "girls": return <DepartmentDirectory id="girls"/>;
    default: return <Home />;
  }
}

export default function App() {
  return (
    <AppProvider><CmsProvider>
      <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />
        <main><Router /></main>
        <Footer />
        <Floating />
      </div>
    </CmsProvider></AppProvider>
  );
}
