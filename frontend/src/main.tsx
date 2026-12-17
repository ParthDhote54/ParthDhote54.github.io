import React, { Component, Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import "./styles/global.css";
import Home from "./pages/Home";
import { BrandWordmark } from "./components/BrandMark";
import { portfolio } from "./services/content";
const CaseStudy = lazy(() => import("./pages/CaseStudy"));
const Engineering = lazy(() => import("./pages/Engineering"));
const CodingJourney = lazy(() => import("./pages/CodingJourney"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));

function Navigation() {
  const [open, setOpen] = useState(false);
  const [light, setLight] = useState(
    () => localStorage.getItem("theme") === "light",
  );
  const location = useLocation();
  useEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
    localStorage.setItem("theme", light ? "light" : "dark");
  }, [light]);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header">
        <Link to="/" className="wordmark" aria-label="Parth Dhote home">
          <BrandWordmark size={32} />
        </Link>
        <nav
          aria-label="Main navigation"
          id="mobile-links"
          className={open ? "nav open" : "nav"}
        >
          <NavLink
            to="/#work"
            onClick={() => {
              setOpen(false);
              setTimeout(
                () => document.getElementById("work")?.scrollIntoView(),
                50,
              );
            }}
          >
            Work
          </NavLink>
          <NavLink to="/engineering" onClick={() => setOpen(false)}>
            Engineering
          </NavLink>
          <NavLink to="/coding-journey" onClick={() => setOpen(false)}>
            Coding
          </NavLink>
          <Link
            to="/#open-source"
            onClick={() => {
              setOpen(false);
              setTimeout(
                () => document.getElementById("open-source")?.scrollIntoView(),
                50,
              );
            }}
          >
            Open source
          </Link>
          <NavLink to="/about" onClick={() => setOpen(false)}>
            About
          </NavLink>
          <NavLink to="/contact" onClick={() => setOpen(false)}>
            Contact
          </NavLink>
          <Link
            className="compact-resume-link"
            to="/about#resume"
            onClick={() => setOpen(false)}
          >
            Resume
          </Link>
        </nav>
        <div className="nav-actions">
          <Link className="resume-link" to="/about#resume">
            Resume <ArrowUpRight size={14} />
          </Link>
          <button
            className="icon-button"
            aria-label={
              light ? "Switch to dark theme" : "Switch to light theme"
            }
            onClick={() => setLight(!light)}
          >
            {light ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button
            className="icon-button mobile-menu"
            aria-expanded={open}
            aria-controls="mobile-links"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
function RouteMetadata() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const routePath = pathname.replace(/\/+$/, "") || "/";
    const project = portfolio.projects.find(
      (p) => `/work/${p.slug}` === routePath,
    );
    const names: Record<string, string> = {
      "/": "Software Engineer",
      "/engineering": "Engineering",
      "/coding-journey": "Coding Journey",
      "/about": "About",
      "/contact": "Contact",
    };
    document.title = `${project?.name ?? names[routePath] ?? "Page not found"} � Parth Dhote`;
    const descriptions: Record<string, string> = {
      "/": "Parth Dhote, a Computer Science student at IIIT Bhopal building reliable backend systems and evidence-driven AI applications.",
      "/engineering":
        "Explore demonstrated backend, database, applied AI and reliability capabilities through real project implementations.",
      "/coding-journey":
        "Problem-solving consistency, Codolio 2026 Rewind snapshot, and verified Codeforces rating progression for Parth Dhote.",
      "/about":
        "About Parth Dhote: IIIT Bhopal Computer Science student, expected May 2027 graduate, focused on backend and applied AI engineering.",
      "/contact":
        "Contact Parth Dhote about software engineering, backend and applied AI opportunities.",
    };
    const description =
      project?.summary ??
      descriptions[routePath] ??
      "Explore Parth Dhote�s engineering work.";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", document.title);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", description);
    if (hash)
      setTimeout(() => document.querySelector(hash)?.scrollIntoView(), 150);
  }, [pathname, hash]);
  return null;
}
class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main id="main" className="page">
        <h1>Something interrupted this page.</h1>
        <p>Please reload, or get in touch by email.</p>
        <a href="mailto:parthdhote54@gmail.com">Email Parth</a>
        <button onClick={() => window.location.reload()}>Reload page</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function App() {
  return (
    <BrowserRouter>
      <RouteMetadata />
      <Navigation />
      <ErrorBoundary>
        <Suspense
          fallback={
            <main id="main" className="page" aria-busy="true">
              <div className="loading-brand">
                <BrandWordmark compact size={26} />
              </div>
              <div className="skeleton" />
              Loading engineering notes…
            </main>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work/:slug" element={<CaseStudy />} />
            <Route path="/engineering" element={<Engineering />} />
            <Route path="/coding-journey" element={<CodingJourney />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="*"
              element={
                <main id="main" className="page">
                  <p className="eyebrow">404 / PAGE NOT FOUND</p>
                  <h1>A route without a destination.</h1>
                  <Link className="button" to="/">
                    Back to home <ArrowUpRight size={16} />
                  </Link>
                </main>
              }
            />
          </Routes>
        </Suspense>
      </ErrorBoundary>
      <footer className="footer">
        <Link className="wordmark" to="/" aria-label="Parth Dhote home">
          <BrandWordmark compact size={26} />
        </Link>
        <span>Built with care. Designed for clarity.</span>
        <div>
          <a
            href="https://github.com/ParthDhote54"
            aria-label="Parth on GitHub"
          >
            <Github size={17} />
          </a>
          <a href="mailto:parthdhote54@gmail.com">
            Get in touch <ArrowUpRight size={14} />
          </a>
          <a href="#main" aria-label="Back to top">
            <ArrowDown className="rotate" size={17} />
          </a>
        </div>
        <small>© {new Date().getFullYear()} Parth Dilip Dhote</small>
      </footer>
    </BrowserRouter>
  );
}
const root = document.getElementById("root")!;
const application = (
  <React.StrictMode>
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: 1, staleTime: 300000 } },
        })
      }
    >
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);
createRoot(root).render(application);
