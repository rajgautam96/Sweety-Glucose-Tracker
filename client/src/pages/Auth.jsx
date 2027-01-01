import { useState, useContext } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Session } from "../context/Session";
import { api } from "../api";
import { Logo } from "../components/Common";
export default function Auth({ register = false }) {
  const { login, notice } = useContext(Session);
  const [show, toggle] = useState(false),
    [busy, pending] = useState(false),
    [error, set] = useState("");
  async function submit(e) {
    e.preventDefault();
    const { email, password, name, confirm } = Object.fromEntries(
      new FormData(e.target),
    );
    if (register && !name.trim()) return set("Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return set("Enter a valid email.");
    if (
      password.trim().length < 8 ||
      new TextEncoder().encode(password).length > 72
    )
      return set("Use at least 8 characters and at most 72 bytes.");
    if (register && confirm !== password) return set("Passwords do not match.");
    pending(true);
    try {
      login(
        await api.post(register ? "/auth/register" : "/auth/login", {
          email,
          password,
          name,
        }),
      );
    } catch (e) {
      set(e.message);
    } finally {
      pending(false);
    }
  }
  return (
    <main className="auth">
      <form className="card grid gap-4" onSubmit={submit} noValidate>
        <Logo />
        <div>
          <h1>{register ? "Create your account" : "Welcome back"}</h1>
          <p>
            {register
              ? "Start your personal glucose log."
              : "Sign in to your glucose tracker."}
          </p>
        </div>
        {register && (
          <label>
            Full name
            <input name="name" autoComplete="name" maxLength={100} required />
          </label>
        )}
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <div className="relative">
          <label>
            Password
            <input
              name="password"
              type={show ? "text" : "password"}
              autoComplete={register ? "new-password" : "current-password"}
              required
            />
          </label>
          <button
            type="button"
            className="eye"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => toggle(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {register && (
          <label>
            Confirm password
            <input
              name="confirm"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              required
            />
          </label>
        )}
        {(error || notice) && <p role="alert">{error || notice}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
        </button>
        <p className="text-center">
          {register ? "Already registered? " : "New to Sweety? "}
          <Link to={register ? "/login" : "/register"}>
            {register ? "Sign in" : "Create account"}
          </Link>
        </p>
      </form>
    </main>
  );
}
