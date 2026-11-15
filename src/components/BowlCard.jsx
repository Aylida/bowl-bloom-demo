import { Link } from "react-router-dom";
import { TAGS, formatPrice } from "../data/business";

export function BowlImage({ image, alt, eager = false }) {
  return (
    <img
      src={`/assets/bowls/${image}-600.webp`}
      srcSet={`/assets/bowls/${image}-600.webp 600w, /assets/bowls/${image}-1200.webp 1200w`}
      sizes="(min-width: 760px) 340px, 100vw"
      alt={alt}
      width="600"
      height="600"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

export default function BowlCard({ bowl }) {
  return (
    <article className="bowl-card" id={bowl.id}>
      <div className="bowl-card-media">
        <BowlImage image={bowl.image} alt={bowl.name} />
      </div>
      <div className="bowl-card-body">
        <div className="bowl-card-head">
          <h3>{bowl.name}</h3>
          <strong>{formatPrice(bowl.price)}</strong>
        </div>
        {bowl.tags.length > 0 && (
          <ul className="tags">
            {bowl.tags.map((tag) => (
              <li key={tag} className={`tag tag-${tag}`}>
                {TAGS[tag]}
              </li>
            ))}
          </ul>
        )}
        <p>{bowl.description}</p>
        {bowl.preset && (
          <Link className="text-link" to={`/kase?preset=${bowl.preset}`}>
            Bu kaseyi kendine göre düzenle →
          </Link>
        )}
      </div>
    </article>
  );
}
