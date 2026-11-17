import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import "./demo-session.css";

const SESSION_KEY = "bowl-bloom-demo-session-v1";
const SESSION_VALUE = "demo:bowlbloom";
const DemoSessionContext = createContext(null);
function readSession() {
  try { return localStorage.getItem(SESSION_KEY) === SESSION_VALUE; }
  catch { return false; }
}

// Yalnızca arayüz demosu için tarayıcı oturumu; backend kimlik doğrulaması değildir.
export function DemoSessionProvider({ children }) {
  const [signedIn, setSignedIn] = useState(readSession);
  const [toast, setToast] = useState(null);
  const toastId = useRef(0);
  const notify = (message, type = "success") => setToast({ id: ++toastId.current, message, type });
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const sync = event => { if (event.key === SESSION_KEY || event.key === null) setSignedIn(readSession()); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const login = (username, password) => {
    if (username !== "bowlbloom" || password !== "admin123") {
      notify("Kullanıcı adı veya şifre hatalı.", "error");
      return false;
    }
    try { localStorage.setItem(SESSION_KEY, SESSION_VALUE); }
    catch { notify("Demo oturumu kaydedilemedi. Tarayıcı depolama izinlerini kontrol edin.", "error"); return false; }
    setSignedIn(true);
    notify("Giriş başarılı. Hoş geldiniz!");
    return true;
  };
  const logout = () => {
    try { localStorage.removeItem(SESSION_KEY); }
    catch { notify("Oturum kaydı silinemedi. Lütfen tekrar deneyin.", "error"); return false; }
    setSignedIn(false);
    notify("Çıkış yapıldı.");
    return true;
  };
  return <DemoSessionContext.Provider value={{ signedIn, login, logout, notify }}>
    {children}
    <div className="staff-session-notifications">
      <div role="status" aria-live="polite" aria-atomic="true">{toast?.type === "success" && <Toast key={toast.id} toast={toast} onDismiss={() => setToast(null)} />}</div>
      <div role="alert" aria-atomic="true">{toast?.type === "error" && <Toast key={toast.id} toast={toast} onDismiss={() => setToast(null)} />}</div>
    </div>
  </DemoSessionContext.Provider>;
}
function Toast({ toast, onDismiss }) {
  return <div className={`staff-session-toast is-${toast.type}`}><span className="staff-session-toast-icon" aria-hidden="true">{toast.type === "error" ? "!" : "✓"}</span><p>{toast.message}</p><button type="button" aria-label="Bildirimi kapat" onClick={onDismiss}>×</button></div>;
}
export const useDemoSession = () => useContext(DemoSessionContext);
export function RequireDemoSession() {
  const { signedIn } = useDemoSession();
  return signedIn ? <Outlet /> : <Navigate to="/personel/giris" replace />;
}
export function GuestOnly({ children }) {
  const { signedIn } = useDemoSession();
  return signedIn ? <Navigate to="/personel/genel-bakis" replace /> : children;
}
