export const CATEGORIES = [
  "Food",
  "Books & Supplies",
  "Electronics",
  "Services",
  "Other",
];

export const CAMPUSES = ["4 Kilo", "5 Kilo", "6 Kilo", "FBE"];

export function formatPrice(price: number | null) {
  return price === null
    ? "Contact for price"
    : `ETB ${Number(price).toLocaleString("en-GB")}`;
}
