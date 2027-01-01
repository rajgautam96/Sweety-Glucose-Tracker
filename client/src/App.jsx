import { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Provider, Session } from "./context/Session";
import Shell from "./layouts/Shell";
import Auth from "./pages/Auth";
import Tracker from "./pages/Tracker";
function Pages() {
  const { user } = useContext(Session);
  return (
    <Routes>
      {user ? (
        <Route element={<Shell />}>
          {["dashboard", "readings", "reports"].map((page) => (
            <Route
              key={page}
              path={page === "dashboard" ? "/" : "/" + page}
              element={<Tracker key={page} page={page} />}
            />
          ))}
          <Route path="*" element={<Navigate replace to="/" />} />
        </Route>
      ) : (
        <>
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth key="register" register />} />
          <Route path="*" element={<Navigate replace to="/login" />} />
        </>
      )}
    </Routes>
  );
}
export default function App() {
  return (
    <Provider>
      <Pages />
    </Provider>
  );
}
