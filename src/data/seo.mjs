export const SITE_URL = "https://gastrocosmic.com";

export function resolveSeoPath(pathname, search, metadata) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/" && new URLSearchParams(search).get("view") === "bowl-builder") {
    return "/embed/bowl-builder";
  }
  return Object.hasOwn(metadata, path) ? path : "/404";
}

export function buildSeo(path, metadata, faq) {
  const page = metadata[path];
  const brand = metadata.brand;
  const url = SITE_URL + path;
  const image = SITE_URL + (page.image || "/og-image.jpg");
  const imageAlt = page.imageAlt || `${brand} yemek görselleri ve interaktif menü tanıtımı`;
  const brandId = SITE_URL + "/#brand";
  const siteId = SITE_URL + "/#website";
  const schema = page.index ? {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Brand",
        "@id": brandId,
        name: brand,
        url: SITE_URL + "/",
        logo: SITE_URL + "/assets/logo/gc-icon-512.png",
        sameAs: ["https://www.instagram.com/gastrocosmic.co/"],
      },
      {
        "@type": "WebSite",
        "@id": siteId,
        url: SITE_URL + "/",
        name: brand,
        inLanguage: "tr-TR",
        about: { "@id": brandId },
      },
      {
        "@type": page.faq ? "FAQPage" : "WebPage",
        "@id": url + "#page",
        name: page.title,
        description: page.description,
        url,
        inLanguage: "tr-TR",
        isPartOf: { "@id": siteId },
        ...(page.faq ? {
          mainEntity: faq.items.map(({ q, a }) => ({
            "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a },
          })),
        } : {}),
      },
      ...(page.services || []).map(({ name, description, fragment }) => ({
        "@type": "Service",
        "@id": `${url}#${fragment}`,
        url: `${url}#${fragment}`,
        name,
        description,
        brand: { "@id": brandId },
        areaServed: { "@type": "Country", name: "Türkiye" },
      })),
    ],
  } : null;

  return {
    title: page.title,
    canonical: path === "/404" ? null : url,
    schema,
    meta: {
      description: page.description,
      robots: page.index ? "index, follow" : "noindex, follow",
      "og:title": page.title,
      "og:description": page.description,
      "og:url": path === "/404" ? null : url,
      "og:type": "website",
      "og:site_name": brand,
      "og:locale": "tr_TR",
      "og:image": image,
      "og:image:alt": imageAlt,
      "og:image:width": "1200",
      "og:image:height": "630",
      "twitter:card": "summary_large_image",
      "twitter:title": page.title,
      "twitter:description": page.description,
      "twitter:image": image,
      "twitter:image:alt": imageAlt,
    },
  };
}

export function serializeSchema(schema) {
  return JSON.stringify(schema).replaceAll("<", "\\u003c");
}
