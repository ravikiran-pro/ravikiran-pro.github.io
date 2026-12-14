import { AI, Contact, Footer, Header, Hero, Record, Reference, Services, Work } from "./components/Sections";

export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Work />
        <AI />
        <Services />
        <Record />
        <Reference />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
