export const propertyPriceRanges = [
  { value: "priceUnder1B", min: 0, max: 1_000_000_000, type: "SALE" },
  { value: "price1to3B", min: 1_000_000_000, max: 3_000_000_000, type: "SALE" },
  { value: "price3to5B", min: 3_000_000_000, max: 5_000_000_000, type: "SALE" },
  { value: "price5to10B", min: 5_000_000_000, max: 10_000_000_000, type: "SALE" },
  { value: "price10to20B", min: 10_000_000_000, max: 20_000_000_000, type: "SALE" },
  { value: "priceOver20B", min: 20_000_000_000, max: null, type: "SALE" },
  { value: "rentUnder10M", min: 0, max: 10_000_000, type: "RENT" },
  { value: "rent10to30M", min: 10_000_000, max: 30_000_000, type: "RENT" },
  { value: "rentOver30M", min: 30_000_000, max: null, type: "RENT" },
] as const;
