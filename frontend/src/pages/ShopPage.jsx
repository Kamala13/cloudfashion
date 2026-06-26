import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts, useCategories } from "../hooks/useCatalog";
import ProductCard from "../components/ProductCard";

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: categories } = useCategories();

  const filters = Object.fromEntries(searchParams.entries());
  const { data: products, isLoading } = useProducts(filters);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  return (
    <div className="max-w-7xl mx-auto px-8 py-10">
      <div className="flex justify-between items-end flex-wrap gap-4 mb-8">
        <div>
          <span className="font-accent text-maroon">All Jewellery</span>
          <h1 className="font-display text-3xl text-maroon-deep">Shop Collection</h1>
        </div>
        <select
          value={filters.sort || ""}
          onChange={(e) => updateFilter("sort", e.target.value)}
          className="border border-black/10 rounded px-4 py-2 text-sm bg-white"
        >
          <option value="">Sort: Featured</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="newest">Newest First</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-9">
        <aside className="bg-white border border-black/5 rounded-2xl p-6 self-start">
          <FilterGroup title="Category">
            {(categories || []).map((c) => (
              <FilterCheckbox
                key={c.slug}
                label={c.name}
                checked={filters.category === c.slug}
                onChange={(checked) => updateFilter("category", checked ? c.slug : "")}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Material">
            <div className="flex flex-wrap gap-2">
              {["gold", "silver", "platinum", "diamond"].map((m) => (
                <button
                  key={m}
                  onClick={() => updateFilter("material", filters.material === m ? "" : m)}
                  className={`text-xs px-3 py-1.5 rounded-full border capitalize ${
                    filters.material === m ? "bg-gold border-gold text-maroon-deep font-semibold" : "border-black/10 bg-[#fdf9ef]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="Occasion">
            {["bridal", "festival", "daily", "gifting"].map((occ) => (
              <FilterCheckbox
                key={occ}
                label={occ.charAt(0).toUpperCase() + occ.slice(1)}
                checked={filters.occasion === occ}
                onChange={(checked) => updateFilter("occasion", checked ? occ : "")}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Availability">
            <FilterCheckbox
              label="In Stock Only"
              checked={filters.in_stock === "true"}
              onChange={(checked) => updateFilter("in_stock", checked ? "true" : "")}
            />
          </FilterGroup>

          <button
            onClick={() => setSearchParams({})}
            className="w-full text-center text-xs border border-maroon text-maroon rounded py-2 mt-2"
          >
            Clear All Filters
          </button>
        </aside>

        <div>
          {isLoading && <p className="text-sm text-gray-400">Loading products…</p>}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {products?.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          {!isLoading && !products?.length && (
            <p className="text-sm text-gray-500 mt-10 text-center">No products match these filters yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }) {
  return (
    <div className="border-b border-black/5 pb-4 mb-4 last:border-none">
      <h4 className="text-xs uppercase tracking-wide text-maroon-deep mb-3">{title}</h4>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function FilterCheckbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm text-[#4a4a4a] cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-gold" />
      {label}
    </label>
  );
}
