import { Link } from "react-router-dom";
import { signatureBowls, menuSections, formatPrice } from "../data/business";
import BowlCard from "../components/BowlCard";
import Icon from "../components/Icon";

const CHIPS = [
  { id: "imza-kaseler", label: "İmza Kaseler" },
  { id: "kendi-kasen", label: "Kendi Kasen" },
  ...menuSections.map((s) => ({ id: s.id, label: s.title })),
];

export default function Menu() {
  return (
    <>
      <div className="page-title">
        <h1>Menü</h1>
      </div>

      <nav className="chips" aria-label="Menü bölümleri">
        {CHIPS.map((chip) => (
          <a key={chip.id} href={`#${chip.id}`}>
            {chip.label}
          </a>
        ))}
      </nav>

      <section className="section" id="imza-kaseler">
        <h2>İmza Kaseler</h2>
        <div className="bowl-grid">
          {signatureBowls.map((bowl) => (
            <BowlCard key={bowl.id} bowl={bowl} />
          ))}
        </div>
      </section>

      <section className="section" id="kendi-kasen">
        <Link to="/kase" className="action action-primary">
          <Icon name="bowl" size={26} />
          <span>
            <strong>Kendi kaseni yap</strong>
            <small>Malzemeleri seç, fiyatı anında gör</small>
          </span>
          <Icon name="arrow" size={20} />
        </Link>
      </section>

      {menuSections.map((section) => (
        <section className="section" id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          <ul className="price-list">
            {section.items.map((item) => (
              <li key={item.name}>
                <div>
                  <h3>{item.name}</h3>
                  {item.description && <p>{item.description}</p>}
                </div>
                <strong>{formatPrice(item.price)}</strong>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="demo-note">Fiyatlara KDV dahildir.</p>
    </>
  );
}
