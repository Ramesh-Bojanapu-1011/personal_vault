import Head from "next/head";

type SeoProps = {
  title: string;
  description: string;
  url: string;
  image?: string;
  keywords?: string;
  noIndex?: boolean;
  type?: string;
  locale?: string;
  author?: string;
};

const DEFAULT_TITLE = "LifeVault AI";
const DEFAULT_IMAGE = "preview_page.png";
const DEFAULT_KEYWORDS =
  "digital vault, secure storage, personal data protection, AI vault, password manager, document security, life management";
const BASE_URL = "https://personal-vault-lemon.vercel.app";
const DEFAULT_LOCALE = "en_US";

export default function Seo({
  title,
  description,
  url,
  image = DEFAULT_IMAGE,
  keywords = DEFAULT_KEYWORDS,
  noIndex = false,
  type = "website",
  locale = DEFAULT_LOCALE,
  author = DEFAULT_TITLE,
}: SeoProps) {
  const pageUrl = url.startsWith("http") ? url : `${BASE_URL}${url}`;
  const pageTitle = title.includes(DEFAULT_TITLE)
    ? title
    : `${title} | ${DEFAULT_TITLE}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: pageTitle,
    description,
    url: pageUrl,
    inLanguage: locale.replace("_", "-"),
    isPartOf: {
      "@type": "WebSite",
      name: DEFAULT_TITLE,
      url: BASE_URL,
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: DEFAULT_TITLE,
          item: BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: title,
          item: pageUrl,
        },
      ],
    },
  };

  return (
    <Head>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta
        name="robots"
        content={noIndex ? "noindex, nofollow" : "index, follow"}
      />
      <meta name="author" content={author} />
      <meta name="keywords" content={keywords} />
      <meta httpEquiv="content-language" content="en-US" />

      <link rel="canonical" href={pageUrl} />

      <meta property="og:locale" content={locale} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:site_name" content={DEFAULT_TITLE} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={`${DEFAULT_TITLE} preview`} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={`${DEFAULT_TITLE} preview`} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Head>
  );
}
