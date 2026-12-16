import { useCallback, useEffect, useState } from "react";
import { Cursor, Dock, Header, Preloader } from "./components/Chrome";
import { AiPatterns, Contact, Experience, Footer, Hero, Marquee, Stats, Statement, Studio, Services, Work } from "./components/Sections";
import { clients } from "./work";
import { installSectionNav, ScrollTrigger, startSmoothScroll } from "./motion";

export default function App() {
  const [ready, setReady] = useState(false);
  const onDone = useCallback(() => setReady(true), []);

  useEffect(() => {
    startSmoothScroll();
    const removeNav = installSectionNav();
    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      removeNav();
      window.removeEventListener("load", refresh);
    };
  }, []);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Preloader onDone={onDone} />
      <Cursor />
      <Header />
      <Dock />
      <main id="main" tabIndex={-1}>
        <Hero ready={ready} />
        <Statement />
        <Marquee items={clients.map((c) => c.label)} label="Clients and products I have built for" />
        <Stats />
        <Work />
        <AiPatterns />
        <Experience />
        <Services />
        <Studio />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
