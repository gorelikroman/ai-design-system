import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import SignInApp from "./app/SignInApp.tsx";
import RulesApp from "./rules/RulesApp.tsx";
import "./styles/index.css";

type AppRoute = "rules" | "quiz" | "signin";

function readApp(): AppRoute {
  const hash = window.location.hash || "";
  if (hash.includes("app=quiz")) return "quiz";
  if (hash.includes("app=signin")) return "signin";
  return "rules";
}

function Root() {
  const [app, setApp] = useState<AppRoute>(() => readApp());
  useEffect(() => {
    const onChange = () => setApp(readApp());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  if (app === "quiz") return <App />;
  if (app === "signin") return <SignInApp />;
  return <RulesApp />;
}

createRoot(document.getElementById("root")!).render(<Root />);
