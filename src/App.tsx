import { useCallback, useEffect, useState } from "react";
import { Cursor, Dock, Header, Preloader } from "./components/Chrome";
import { AiPatterns, Contact, Experience, Footer, Hero, Marquee, Stats, Statement, Studio, Services, Work } from "./components/Sections";
import { clients } from "./work";
import { ScrollTrigger, startSmoothScroll } from "./motion";

export default function App() {
  const [ready, setReady] = useState(false);
  const onDone = useCallback(() => setReady(true), []);

  useEffect(() => {
    startSmoothScroll();
    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => window.removeEventListener("load", refresh);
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
      <main id="main">
        <Hero ready={ready} />
        <Marquee items={clients.map((c) => c.label)} label="Clients and products I have built for" />
        <Statement />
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
