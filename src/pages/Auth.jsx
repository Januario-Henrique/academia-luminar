import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../store";
import { useT } from "../i18n";

export function Login() {
  const { login } = useApp();
  const { t } = useT();
  const navigate = useNavigate();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    const res = await login(f.email.trim(), f.password);
    if (res === "ok") navigate("/app");
    else setErr(res === "inactive" ? "login.inactive" : "login.err");
  };
  return (
    <section className="auth">
      <h1>{t("login.title")}</h1>
      {err && <p className="err">{t(err)}</p>}
      <form onSubmit={submit}>
        <label>{t("email")}<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></label>
        <label>{t("password")}<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required minLength={6} /></label>
        <div className="row-tight mb-sm">
          <button className="btn navy">{t("nav.login")}</button>
          <Link className="auth-link" to="/forgot-password">{t("login.forgot")}</Link>
        </div>
      </form>
      <p className="hint">{t("login.demo")}</p>
    </section>
  );
}

export function Register() {
  const { register } = useApp();
  const { t } = useT();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const ok = await register({ ...f, name: f.name.trim(), email: f.email.trim() });
    setMsg(ok ? "reg.ok" : "reg.exists");
    if (ok) setTimeout(() => navigate("/login"), 1200);
  };
  return (
    <section className="auth">
      <h1>{t("reg.title")}</h1>
      {msg && <p className={msg === "reg.ok" ? "ok" : "err"}>{t(msg)}</p>}
      <form onSubmit={submit}>
        <label>{t("name")}<input value={f.name} onChange={set("name")} required /></label>
        <label>{t("email")}<input type="email" value={f.email} onChange={set("email")} required /></label>
        <label>{t("phone")}<input type="tel" value={f.phone} onChange={set("phone")} required /></label>
        <label>{t("password")}<input type="password" value={f.password} onChange={set("password")} required minLength={6} /></label>
        <button className="btn navy">{t("nav.register")}</button>
      </form>
    </section>
  );
}

export function ForgotPassword() {
  const { requestPasswordReset, confirmPasswordReset } = useApp();
  const { t } = useT();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [devCode, setDevCode] = useState("");
  const [status, setStatus] = useState(null);

  const sendCode = async (e) => {
    e.preventDefault();
    setStatus(null);
    try {
      const res = await requestPasswordReset(email);
      setDevCode(res?.resetCode || "");
      setStep(2);
      setStatus({ type: "ok", key: "forgot.codeSent" });
    } catch (err) {
      setStatus({ type: "err", key: err.message === "forgot.notFound" ? "forgot.notFound" : "err.api" });
    }
  };

  const resetPass = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setStatus({ type: "err", key: "forgot.mismatch" });
      return;
    }
    setStatus(null);
    try {
      await confirmPasswordReset({ email, code, newPassword });
      setStatus({ type: "ok", key: "forgot.success" });
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setStatus({ type: "err", key: err.message === "forgot.invalidCode" ? "forgot.invalidCode" : "err.api" });
    }
  };

  return (
    <section className="auth">
      <h1>{t("forgot.title")}</h1>
      <p className="muted">{t("forgot.sub")}</p>
      {status && <p className={status.type}>{t(status.key)}</p>}
      {step === 1 ? (
        <form onSubmit={sendCode}>
          <label>
            {t("email")}
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <div className="row-tight">
            <button className="btn navy">{t("forgot.sendCode")}</button>
            <Link className="auth-link" to="/login">{t("forgot.backLogin")}</Link>
          </div>
        </form>
      ) : (
        <form onSubmit={resetPass}>
          {devCode && (
            <div className="code-box">
              <small>{t("forgot.demoCode")}:</small> <strong>{devCode}</strong>
            </div>
          )}
          <label>
            {t("forgot.code")}
            <input value={code} onChange={(e) => setCode(e.target.value)} required />
          </label>
          <label>
            {t("forgot.newPass")}
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} />
          </label>
          <label>
            {t("forgot.confirmPass")}
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} />
          </label>
          <div className="row-tight">
            <button className="btn navy">{t("forgot.submit")}</button>
            <Link className="auth-link" to="/login">{t("forgot.backLogin")}</Link>
          </div>
        </form>
      )}
    </section>
  );
}
