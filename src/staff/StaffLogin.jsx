import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDemoSession } from "./DemoSession";
import "./staff-login.css";

function Icon({ name, ...props }) {
  const paths = {
    leaf: <><path d="M10 33C8 18 18 8 37 7c1 19-8 30-23 26" /><path d="M9 42c3-13 9-21 20-28M10 29C0 24 1 14 7 12c4-1 7 1 9 4" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2z" /></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
    hidden: <><path d="m3 3 18 18M10 6.2c.6-.1 1.3-.2 2-.2 6.5 0 10 6 10 6a20 20 0 0 1-3.2 3.7M6 6.8A21 21 0 0 0 2 12s3.5 6 10 6c1.8 0 3.4-.5 4.7-1.1" /><path d="M10.2 10.2a2.5 2.5 0 0 0 3.6 3.6" /></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  };
  return <svg viewBox={name === "leaf" ? "0 0 48 48" : "0 0 24 24"} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}

export default function StaffLogin() {
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, notify } = useDemoSession();
  const navigate = useNavigate();
  const usernameRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    const title = document.title;
    document.title = "Personel Girişi · Bowl Bloom";
    return () => { document.title = title; };
  }, []);

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!usernameRef.current.value.trim()) next.username = "Lütfen kullanıcı adınızı girin.";
    if (!passwordRef.current.value.trim()) next.password = "Lütfen şifrenizi girin.";
    setErrors(next);
    if (next.username) usernameRef.current.focus();
    else if (next.password) passwordRef.current.focus();
    else if (login(usernameRef.current.value.trim(), passwordRef.current.value)) navigate("/personel/genel-bakis", { replace: true });
    if (Object.keys(next).length) notify("Lütfen kullanıcı adı ve şifrenizi girin.", "error");
  };

  const clearFeedback = (field) => {
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  return (
    <main className="staff-login">
      <div className="staff-login-photo" aria-hidden="true" />
      <section className="staff-login-intro" aria-labelledby="staff-panel-title">
        <Icon name="leaf" className="staff-brand-leaf" />
        <div className="staff-brand-name">Bowl Bloom</div>
        <h1 id="staff-panel-title">Personel Paneli</h1>
      </section>

      <section className="staff-login-card" aria-labelledby="staff-login-title">
        <header className="staff-card-header">
          <Icon name="leaf" className="staff-card-leaf" />
          <h2 id="staff-login-title">Personel Girişi</h2>
          <p>Bowl Bloom çalışma paneline erişim</p>
        </header>
        <form onSubmit={submit} noValidate>
          <div className="staff-field-group">
            <label className="staff-sr-only" htmlFor="staff-username">Kullanıcı Adı</label>
            <div className={`staff-field${errors.username ? " staff-field-invalid" : ""}`}>
              <Icon name="user" />
              <input ref={usernameRef} id="staff-username" name="username" type="text" placeholder="Kullanıcı Adı" autoComplete="username" autoCapitalize="none" spellCheck={false} required aria-invalid={Boolean(errors.username)} aria-describedby={errors.username ? "staff-username-error" : undefined} onChange={() => clearFeedback("username")} />
            </div>
            {errors.username && <p className="staff-error" id="staff-username-error">{errors.username}</p>}
          </div>
          <div className="staff-field-group">
            <label className="staff-sr-only" htmlFor="staff-password">Şifre</label>
            <div className={`staff-field${errors.password ? " staff-field-invalid" : ""}`}>
              <Icon name="lock" />
              <input ref={passwordRef} id="staff-password" name="password" type={visible ? "text" : "password"} placeholder="Şifre" autoComplete="current-password" required aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "staff-password-error" : undefined} onChange={() => clearFeedback("password")} />
              <button className="staff-password-toggle" type="button" aria-label={visible ? "Şifreyi gizle" : "Şifreyi göster"} aria-pressed={visible} aria-controls="staff-password" onClick={() => setVisible((value) => !value)}><Icon name={visible ? "hidden" : "eye"} /></button>
            </div>
            {errors.password && <p className="staff-error" id="staff-password-error">{errors.password}</p>}
          </div>
          <button className="staff-submit" type="submit"><span>Giriş Yap</span><Icon name="arrow" /></button>
        </form>
      </section>
    </main>
  );
}
