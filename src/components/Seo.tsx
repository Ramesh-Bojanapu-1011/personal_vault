import Head from "next/head";

type FaqItem = {
  question: string;
  answer: string;
};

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
  canonicalUrl?: string;
  alternateLocale?: string;
  faqItems?: FaqItem[];
  schema?: Record<string, unknown> | Record<string, unknown>[];
};

const DEFAULT_TITLE = "LifeVault AI";
const DEFAULT_IMAGE = "/logo.png";
const DEFAULT_KEYWORDS =
  "digital vault, secure storage, personal data protection, AI vault, password manager, document security, life management";
const BASE_URL = "https://personal-vault-lemon.vercel.app";
const DEFAULT_LOCALE = "en_US";

function toAbsoluteUrl(value: string, fallbackBase: string) {
  if (!value) {
    return fallbackBase;
  }

  if (value.startsWith("http")) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${fallbackBase}${value}`;
  }

  return `${fallbackBase}/${value}`;
}

export default function Seo({
  title,
  description,
  url,
  image = "/preview_page.png",
  keywords = DEFAULT_KEYWORDS,
  noIndex = false,
  type = "website",
  locale = DEFAULT_LOCALE,
  author = DEFAULT_TITLE,
  canonicalUrl,
  alternateLocale,
  faqItems,
  schema,
}: SeoProps) {
  const pageUrl = toAbsoluteUrl(
    url.startsWith("http") ? url : `/${url.replace(/^\//, "")}`,
    BASE_URL,
  );
  const canonical = canonicalUrl
    ? toAbsoluteUrl(canonicalUrl, BASE_URL)
    : pageUrl;
  const pageTitle = title.includes(DEFAULT_TITLE)
    ? title
    : `${title} | ${DEFAULT_TITLE}`;
  const imageUrl = toAbsoluteUrl(image, BASE_URL);
  const localeCode = locale.replace("_", "-");

  const schemaObjects: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: DEFAULT_TITLE,
      url: BASE_URL,
      slogan: "Secure your digital life with AI-powered vault protection",
      description,
      sameAs: ["https://www.linkedin.com", "https://x.com"],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: DEFAULT_TITLE,
      url: BASE_URL,
      description,
      inLanguage: localeCode,
      potentialAction: {
        "@type": "SearchAction",
        target: `${BASE_URL}/?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: DEFAULT_TITLE,
      applicationCategory: "SecurityApplication",
      operatingSystem: "Web",
      description,
      url: pageUrl,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ];

  if (faqItems && faqItems.length > 0) {
    schemaObjects.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  if (schema) {
    if (Array.isArray(schema)) {
      schemaObjects.push(...schema);
    } else {
      schemaObjects.push(schema);
    }
  }

  const jsonLd =
    schemaObjects.length > 1
      ? { "@context": "https://schema.org", "@graph": schemaObjects }
      : schemaObjects[0];

  return (
    <Head>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta
        name="robots"
        content={
          noIndex
            ? "noindex, nofollow"
            : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        }
      />
      <meta name="theme-color" content="#020617" />
      <meta name="author" content={author} />
      <meta name="keywords" content={keywords} />
      <meta httpEquiv="content-language" content="en-US" />

      <link rel="canonical" href={canonical} />
      {alternateLocale ? (
        <link rel="alternate" hrefLang={alternateLocale} href={canonical} />
      ) : null}
      <link rel="sitemap" type="application/xml" href="/sitemap.xml" />

      <meta property="og:locale" content={localeCode} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:site_name" content={DEFAULT_TITLE} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={`${DEFAULT_TITLE} preview`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={`${DEFAULT_TITLE} preview`} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Head>
  );
}
