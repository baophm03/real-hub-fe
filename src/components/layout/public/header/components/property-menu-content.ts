import { propertyCategories } from "@/constants/property-categories";
import { propertyPriceRanges } from "@/constants/property-price-ranges";

type Transaction = "SALE" | "RENT";

type ListingsQuery = {
  transactionType?: Transaction;
  types?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price-asc" | "area-desc";
};

type ListingsHref = { pathname: "/listings"; query?: ListingsQuery };

type MenuLink = {
  label: string;
  href: ListingsHref | "/projects" | "/contact" | "/news/all";
  thumbnail?: string;
  description?: string;
};

type MenuSection = {
  label: string;
  href?: ListingsHref;
  links: MenuLink[];
};

type Category = { labelKey: string; types: string; items: Record<string, string | null> };

const { apartment, townhouse, villa, land, commercial } = propertyCategories;
const items = "header.propertyMenu.items.";
const descriptions = "header.propertyMenu.descriptions.";
const sections = "header.propertyMenu.sections.";

function listings(query?: ListingsQuery): ListingsHref {
  return { pathname: "/listings", query };
}

function propertyLink<T extends Category>(
  category: T,
  thumbnail: keyof T["items"] & string,
  transactionType?: Transaction,
  label = `${items}${thumbnail}`,
  description = `${descriptions}${thumbnail}`,
): MenuLink {
  return {
    label,
    description,
    thumbnail,
    href: listings({
      types: category.items[thumbnail] ?? category.types,
      ...(transactionType && { transactionType }),
    }),
  };
}

function budget(transactionType: Transaction): MenuLink[] {
  return propertyPriceRanges
    .filter(({ type }) => type === transactionType)
    .slice(0, 3)
    .map(({ value, min, max }) => ({
      label: `home.${value}`,
      href: listings({ transactionType, minPrice: min, ...(max !== null && { maxPrice: max }) }),
    }));
}

const projects: MenuLink = { label: "nav.projects", description: `${descriptions}projects`, href: "/projects" };
const contact: MenuLink = { label: `${items}contact`, description: `${descriptions}contact`, href: "/contact" };

export const propertyMenuContent = {
  all: {
    href: listings(),
    sections: [
      ...Object.values<Category>(propertyCategories).map((category) => ({
        label: category.labelKey,
        href: listings({ types: category.types }),
        links: Object.keys(category.items).map((id) => propertyLink(category, id)),
      })),
      {
        label: `${sections}browse`,
        links: [
          { label: "header.viewSaleProperties", href: listings({ transactionType: "SALE" }) },
          { label: "header.viewRentProperties", href: listings({ transactionType: "RENT" }) },
          projects,
        ],
      },
    ],
  },
  SALE: {
    href: listings({ transactionType: "SALE" }),
    sections: [
      {
        label: `${sections}buyHome`,
        links: [
          propertyLink(apartment, "condo", "SALE", "header.catApartment", `${descriptions}apartment`),
          propertyLink(townhouse, "townhouse", "SALE"),
          propertyLink(villa, "detached", "SALE", "header.catVilla", `${descriptions}villa`),
        ],
      },
      {
        label: `${sections}buyLand`,
        links: [
          propertyLink(land, "residentialLand", "SALE"),
          propertyLink(land, "projectLand", "SALE"),
          propertyLink(townhouse, "streetFront", "SALE"),
        ],
      },
      {
        label: `${sections}buyBusiness`,
        links: [
          propertyLink(commercial, "office", "SALE"),
          propertyLink(commercial, "shop", "SALE"),
          propertyLink(commercial, "warehouse", "SALE"),
        ],
      },
      { label: `${sections}budgetBuy`, links: budget("SALE") },
      {
        label: `${sections}compare`,
        links: [
          { label: "listings.sortPriceAsc", href: listings({ transactionType: "SALE", sort: "price-asc" }) },
          { label: "listings.sortAreaDesc", href: listings({ transactionType: "SALE", sort: "area-desc" }) },
        ],
      },
      { label: `${sections}buyHelp`, links: [projects, contact] },
    ],
  },
  RENT: {
    href: listings({ transactionType: "RENT" }),
    sections: [
      {
        label: `${sections}rentHome`,
        links: [
          propertyLink(apartment, "condo", "RENT", "header.catApartment", `${descriptions}apartment`),
          propertyLink(townhouse, "townhouse", "RENT"),
          propertyLink(villa, "detached", "RENT", "header.catVilla", `${descriptions}villa`),
        ],
      },
      {
        label: `${sections}rentRetail`,
        links: [propertyLink(townhouse, "streetFront", "RENT"), propertyLink(commercial, "shop", "RENT")],
      },
      {
        label: `${sections}rentWork`,
        links: [propertyLink(commercial, "office", "RENT"), propertyLink(commercial, "warehouse", "RENT")],
      },
      { label: `${sections}budgetRent`, links: budget("RENT") },
      {
        label: `${sections}sortRent`,
        links: [
          { label: "listings.sortPriceAsc", href: listings({ transactionType: "RENT", sort: "price-asc" }) },
          { label: "listings.sortAreaDesc", href: listings({ transactionType: "RENT", sort: "area-desc" }) },
        ],
      },
      {
        label: `${sections}rentHelp`,
        links: [contact, { label: "nav.news", description: `${descriptions}news`, href: "/news/all" }],
      },
    ],
  },
} satisfies Record<"all" | Transaction, { href: ListingsHref; sections: MenuSection[] }>;
