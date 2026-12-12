import { useState } from "react";
import Navbar, { AwwwardsBadge } from "./components/Navbar";
import PassModal from "./components/PassModal";
import { useRouter } from "./hooks/useRouter";
import { useVisitorPass } from "./hooks/useVisitorPass";
import AboutPage from "./pages/AboutPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import NoteDetailPage from "./pages/NoteDetailPage";
import NotesPage from "./pages/NotesPage";
import PlayPage from "./pages/PlayPage";
import SharedPassPage from "./pages/SharedPassPage";
import WorkDetailPage from "./pages/WorkDetailPage";

function App() {
  const { pathname, search, navigate } = useRouter();
  const visitorPass = useVisitorPass();
  const [passOpen, setPassOpen] = useState(false);

  const renderRoute = () => {
    if (pathname === "/") {
      return (
        <HomePage
          visitorPass={visitorPass}
          onOpenPass={() => setPassOpen(true)}
          onNavigate={navigate}
        />
      );
    }

    if (pathname.startsWith("/pass/")) {
      return (
        <SharedPassPage
          key={`${pathname}${search}`}
          pathname={pathname}
          search={search}
          onNavigate={navigate}
          inkConfig={visitorPass.inkConfig}
        />
      );
    }

    if (pathname === "/play") {
      return <PlayPage />;
    }

    if (pathname === "/about") {
      return (
        <AboutPage
          onNavigate={navigate}
          inkConfig={visitorPass.inkConfig}
        />
      );
    }

    if (pathname === "/notes") {
      return (
        <NotesPage
          onNavigate={navigate}
          inkConfig={visitorPass.inkConfig}
        />
      );
    }

    if (pathname.startsWith("/notes/")) {
      const slug = pathname.replace("/notes/", "");
      return (
        <NoteDetailPage
          slug={slug}
          onNavigate={navigate}
          inkConfig={visitorPass.inkConfig}
        />
      );
    }

    if (pathname.startsWith("/work/")) {
      const slug = pathname.replace("/work/", "");
      return (
        <WorkDetailPage
          slug={slug}
          onNavigate={navigate}
          inkConfig={visitorPass.inkConfig}
        />
      );
    }

    return (
      <NotFoundPage
        onNavigate={navigate}
        inkConfig={visitorPass.inkConfig}
      />
    );
  };

  return (
    <div className="app-appearance" data-appearance="light">
      <div className="site-card" data-site-card="0">
        <div tabIndex={-1} data-stage="true">
          {renderRoute()}
        </div>
      </div>

      <Navbar
        currentPath={pathname}
        onNavigate={navigate}
        inkConfig={visitorPass.inkConfig}
      />
      <AwwwardsBadge />

      <PassModal
        isOpen={passOpen}
        onClose={() => setPassOpen(false)}
        onNavigate={navigate}
        onEnsurePass={visitorPass.requestVisitorRecord}
        pass={visitorPass.pass}
        inkConfig={visitorPass.inkConfig}
        formattedNumber={visitorPass.formattedNumber}
        firstVisitFormatted={visitorPass.firstVisitFormatted}
        isThirdVisitDue={visitorPass.isThirdVisitDue}
        onUpdatePass={visitorPass.updatePass}
        onKeepPass={visitorPass.keepPass}
        buildShareUrl={visitorPass.buildShareUrl}
      />
    </div>
  );
}

export default App;
