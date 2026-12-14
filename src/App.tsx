import { AI, Contact, Education, Experience, Footer, Header, Hero, Marquee, Skills, Work } from "./components/Site";

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Work />
        <AI />
        <Experience />
        <Skills />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
