import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";

import Signup from "@/screens/Signup";
import Login from "@/screens/Login";
import Translate from "@/screens/Translate";
import History from "@/screens/History";
import TranslationDetail from "@/screens/TranslationDetail";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
  return (
    <div className="flex min-h-screen">
      <aside
        className="w-56 shrink-0 border-r p-4"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"Test-demo-mobile"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/translate" className={navLinkClass}>
            {"Translate transcript"}
          </NavLink>
          <NavLink to="/history" className={navLinkClass}>
            {"My translations"}
          </NavLink>
          <NavLink to="/translation-detail" className={navLinkClass}>
            {"Saved translation"}
          </NavLink>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route element={<Shell />}>
        <Route path="/translate" element={<Translate />} />
        <Route path="/history" element={<History />} />
        <Route path="/translation-detail/:id" element={<TranslationDetail />} />
        <Route path="/translation-detail" element={<TranslationDetail />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
