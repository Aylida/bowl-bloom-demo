import React, { useId } from "react";
import { FiArrowRight, FiInstagram, FiMapPin, FiPhone } from "react-icons/fi";
import { footerContent } from "../data/footerContent";
import { CookiePreferencesButton } from "./consent/CookieConsent";
import SiteLink from "./navigation/SiteLink";
import SectionDivider from "./shared/SectionDivider";
import "../assets/css/footer.css";

const validEmail = (email) => !email.includes("[") && !email.includes("]") && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validPhone = (phone) => /^\+?\d{10,15}$/.test(phone.replace(/[\s()-]/g, ""));

function FooterNewsletter() {
  const inputId = useId();
  const statusId = useId();
  return (
    <div className="bloom-footer-column bloom-footer-newsletter">
      <h2>Bültenimize Katılın</h2>
      <p>Yeni hizmetler, örnek çalışmalar ve özel fırsatlardan ilk siz haberdar olun.</p>
      <form className="bloom-footer-subscribe" onSubmit={(event) => event.preventDefault()} aria-describedby={statusId}>
        <label className="bloom-footer-sr-only" htmlFor={inputId}>E-posta adresiniz</label>
        <input id={inputId} name="newsletterEmail" type="email" autoComplete="email" placeholder="E-posta adresiniz" required aria-describedby={statusId} />
        <button type="submit" aria-label="Bültene katıl — henüz kullanıma açık değil" disabled><FiArrowRight aria-hidden="true" /></button>
      </form>
      <p className="bloom-footer-newsletter-status" id={statusId}>Bülten aboneliği yakında kullanıma açılacak.</p>

    </div>
  );
}

export default function StudioFooter() {
  const { contact } = footerContent;
  const hasEmail = validEmail(contact.email);
  const hasPhone = validPhone(contact.phone);
  return (
    <footer className="bloom-footer">
      <div className="bloom-footer-inner">
        <div className="bloom-footer-grid">
          <div className="bloom-footer-column bloom-footer-brand-column">
            <SiteLink className="bloom-footer-brand" href="/#studio-home" aria-label="Gastro Cosmic ana sayfa">
              <img className="bloom-footer-logo" src="/assets/logo/logo.png" alt="Gastro Cosmic" width="1774" height="887" loading="lazy" />
            </SiteLink>
            <p>{footerContent.description}</p>
          </div>
          <nav className="bloom-footer-column bloom-footer-nav" aria-label="Hızlı bağlantılar">
            <h2>Hızlı Bağlantılar</h2>
            <ul>{footerContent.links.map(({ label, href }) => <li key={href}><SiteLink href={href}>{label}</SiteLink></li>)}</ul>
          </nav>
          <div className="bloom-footer-column bloom-footer-contact">
            <h2>İletişim</h2>
            <ul>
              {hasEmail && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
              {hasPhone && <li><FiPhone aria-hidden="true" /><a href={`tel:${contact.phone.replace(/[\s()-]/g, "")}`}>{contact.phone}</a></li>}
              {contact.location && <li><FiMapPin aria-hidden="true" /><span>{contact.location}</span></li>}
              {footerContent.socials.filter(({ url }) => url).map(({ label, icon, url }) => (
                <li key={label}>
                  {icon === "instagram" ? (
                    <a className="bloom-footer-instagram" href={url} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                      <FiInstagram aria-hidden="true" />
                    </a>
                  ) : (
                    <a href={url} target="_blank" rel="noopener noreferrer">{label} · @{url.replace(/\/+$/, "").split("/").pop()}</a>
                  )}
                </li>
              ))}
              {!hasEmail && !hasPhone && <li><SiteLink href="/#iletisim">İletişim formundan bize ulaşın.</SiteLink></li>}
            </ul>
          </div>
          <FooterNewsletter />
        </div>
        <SectionDivider className="bloom-footer-divider" />
        <div className="bloom-footer-bottom">
          <p>© {new Date().getFullYear()} Gastro Cosmic. Tüm hakları saklıdır.</p>
          <div className="bloom-footer-legal">{footerContent.legal.map(({ label, href }) => <SiteLink key={href} href={href}>{label}</SiteLink>)}<CookiePreferencesButton /></div>
        </div>
      </div>
      <svg className="bloom-footer-waves" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path fill="#873030" d="M0 12 C210 32 350 92 540 90 C770 88 885 36 1060 48 C1200 28 1300 -2 1440 12 L1440 100 L0 100Z" />
        <path fill="#6D0808" d="M0 60 C180 18 370 96 540 90 C760 84 845 22 1030 45 C1190 62 1320 92 1440 94 L1440 100 L0 100Z" />
      </svg>
    </footer>
  );
}
