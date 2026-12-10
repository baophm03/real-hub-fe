export const propertyCategories = {
  apartment: {
    labelKey: "header.catApartment",
    types: "APARTMENT",
    items: { condo: null, studio: null, penthouse: null },
  },
  townhouse: {
    labelKey: "header.catTownhouse",
    types: "HOUSE,SHOPHOUSE",
    items: { townhouse: "HOUSE", streetFront: "SHOPHOUSE" },
  },
  villa: {
    labelKey: "header.catVilla",
    types: "VILLA",
    items: { detached: null, semiDetached: null },
  },
  land: {
    labelKey: "header.catLand",
    types: "LAND",
    items: { residentialLand: null, projectLand: null },
  },
  commercial: {
    labelKey: "header.catCommercial",
    types: "OFFICE,WAREHOUSE,SHOP",
    items: { office: "OFFICE", shop: "SHOP", warehouse: "WAREHOUSE" },
  },
} as const;
