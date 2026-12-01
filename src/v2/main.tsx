import { StrictMode, Suspense, lazy, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import "./v2.css";
import Home from "./pages/Home";

// Route-level code splitting keeps the first load small.
const Courses = lazy(() => import("./pages/Courses"));
const CourseDetail = lazy(() => import("./pages/CourseDetail"));
const Learn = lazy(() => import("./pages/Learn"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Warm up the other routes once the browser is idle.
const prefetch = () => {
  import("./pages/Courses");
  import("./pages/CourseDetail");
  import("./pages/Learn");
};

function ScrollTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function Fallback() {
  return (
    <div className="min-h-screen grid place-items-center">
      <div className="w-10 h-10 rounded-full border-4 border-zinc-200 border-t-[rgb(var(--brand))] animate-spin" />
    </div>
  );
}

function App() {
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => void };
    if (w.requestIdleCallback) w.requestIdleCallback(prefetch); else setTimeout(prefetch, 1500);
  }, []);
  return (
    <BrowserRouter>
      <ScrollTop />
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/course/:slug" element={<CourseDetail />} />
          <Route path="/learn/:slug" element={<Learn />} />
          <Route path="/learn/:slug/:lessonId" element={<Learn />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
