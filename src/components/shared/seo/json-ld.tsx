interface JsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function organizationJsonLd(locale: string) {
  return {
    "@type": "Organization",
    "@id": "https://realhub.vn/#organization",
    name: "RealHub",
    url: `https://realhub.vn/${locale}`,
    description:
      locale === "vi"
        ? "Hệ sinh thái bất động sản kết nối khách hàng, chủ nhà, chủ đầu tư, sales và agency"
        : "Real estate ecosystem connecting customers, owners, developers, sales agents and agencies",
    areaServed: "VN",
  };
}

export function websiteJsonLd(locale: string) {
  return {
    "@type": "WebSite",
    "@id": "https://realhub.vn/#website",
    url: `https://realhub.vn/${locale}`,
    name: "RealHub",
    inLanguage: locale === "vi" ? "vi-VN" : "en-US",
    publisher: { "@id": "https://realhub.vn/#organization" },
  };
}

export function propertyJsonLd(property: {
  name: string;
  description: string;
  price: number;
  location: string;
  images?: string[];
  url: string;
}) {
  return {
    "@type": "Product",
    name: property.name,
    description: property.description,
    offers: {
      "@type": "Offer",
      price: property.price,
      priceCurrency: "VND",
      availability: "https://schema.org/InStock",
    },
    image: property.images,
    url: property.url,
  };
}
