import { createContext, useState, useEffect } from "react";
import { api } from "../api";
export const Session = createContext(null);
export function Provider({ children }) {
  const [user, set] = useState(null),
    [notice, message] = useState("");
  function logout() {
    delete api.defaults.headers.common.Authorization;
    set(null);
    message("");
  }
  function login(data) {
    api.defaults.headers.common.Authorization = "Bearer " + data.token;
    set(data.user);
    message("");
  }
  useEffect(() => {
    function expired() {
      logout();
      message("Session expired. Please sign in again.");
    }
    window.addEventListener("expired", expired);
    return () => window.removeEventListener("expired", expired);
  }, []);
  return (
    <Session.Provider value={{ user, login, logout, notice }}>
      {children}
    </Session.Provider>
  );
}
