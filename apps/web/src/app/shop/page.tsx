import ShopClient from "@/components/ShopClient";

export const dynamic = "force-dynamic";

export default function ShopPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const get = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  return (
    <ShopClient
      initial={{
        q: get("q"),
        category: get("category"),
        brand: get("brand"),
        featured: get("featured"),
        sort: get("sort"),
        page: get("page"),
      }}
    />
  );
}
