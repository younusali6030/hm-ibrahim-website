export type FindItem = {
  kind: "product" | "range" | "indore";
  id: string;
  href: string;
  name: string;
  note: string;
  rate: string | null;
  image: string | null;
  names: string;
  desc: string;
};
