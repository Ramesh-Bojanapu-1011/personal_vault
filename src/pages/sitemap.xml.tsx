import type { GetServerSideProps } from "next";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://personal-vault-lemon.vercel.app";
const PAGES = [
  "/",
  "/about",
  "/login",
  "/register",
  "/dashboard",
  "/passwords-manager",
  "/business/documents",
  "/banking/accounts",
  "/documents/ids",
];

export default function Sitemap() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const lastMod = new Date().toISOString().split("T")[0];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(
  (page) => `  <url>
    <loc>${BASE_URL}${page}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${page === "/" ? "1.0" : "0.7"}</priority>
  </url>`,
).join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml");
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
};
