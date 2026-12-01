import { useState } from "react";
import ProductCard from "../components/ProductCard";
import { getProdInfo } from "../utils/catalogLogic";

export default function CatalogPage({ products, categories, orders, user, onSelectProduct, catalogTitle }) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("");

  const items = products.map((item) => getProdInfo(item, categories, orders));

  const showItems = items
    .filter((item) => {
      if (categoryId !== "all" && String(item.category_id) !== categoryId) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.discountedPrice - b.discountedPrice;
      if (sortBy === "price_desc") return b.discountedPrice - a.discountedPrice;
      return 0;
    });

  return (
    <div>
      <div className="page-bar">
        <h1>{catalogTitle}</h1>
      </div>

      {user && (
        <div className="toolbar panel" style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <input
            type="text"
            className="input"
            placeholder="Поиск по названию и описанию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="all">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>{c.name}</option>
            ))}
          </select>
          <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="">Без сортировки</option>
            <option value="price_asc">Цена: по возрастанию</option>
            <option value="price_desc">Цена: по убыванию</option>
          </select>
        </div>
      )}

      <div className="catalog-list">
        {showItems.map((prod) => (
          <ProductCard key={prod.id} product={prod} onSelect={onSelectProduct} />
        ))}
        {showItems.length === 0 && <p>Товары не найдены.</p>}
      </div>
    </div>
  );
}