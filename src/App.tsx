import { Main, Side } from "./components/Page";

export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="shell">
        <Side />
        <Main />
      </div>
    </>
  );
}
