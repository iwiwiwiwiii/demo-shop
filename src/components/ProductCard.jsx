export default function ProductCard({ product, onSelect }) {
  const src = product.image ? product.image : "/picture.png";
  const cardClass = product.isLowStock ? "product-card card-low-stock" : "product-card";

  const imgError = (e) => {
    console.log("Не загрузилась картинка для", product.name);
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/picture.png";
  };

  return (
    <article className={cardClass} onClick={() => onSelect(product.id)} style={{ cursor: "pointer" }}>
      <img className="product-thumb" src={src} alt={product.name} onError={imgError} />
      <div>
        <h3 className="product-title">{product.manufacturer_name} | {product.name}</h3>
        <p className="product-meta">Категория: {product.categoryName}</p>
        <p className="product-meta">Количество: {product.stockLabel}</p>
        <p className="product-meta">Состав: {product.composition}</p>
      </div>
      <div className="price-box">
        {product.discountPercent > 0 && <span className="price-old">{product.base_price} ₽</span>}
        <span className="price-current">{product.discountedPrice} ₽</span>
        {product.discountPercent > 0 && <span className="product-meta" style={{ color: "red" }}>Скидка −{product.discountPercent}%</span>}
      </div>
    </article>
  );
}