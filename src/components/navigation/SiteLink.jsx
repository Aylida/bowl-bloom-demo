import React from "react";

// bowl.gastrocosmic.com yalnızca kase oluşturucuyu sunar; alt bilgideki site içi bağlantılar ana siteye gider.
export const MAIN_SITE = "https://gastrocosmic.com";
export default function SiteLink({ href, children, ...props }) {
  const target = typeof href === "string" && href.startsWith("/") ? MAIN_SITE + href : href;
  return <a href={target} {...props}>{children}</a>;
}
