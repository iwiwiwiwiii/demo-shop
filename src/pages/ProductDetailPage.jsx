import { useState } from "react";

export default function ProductDetailPage({ product, onBack, onAddToDraft, onConfirmOrder, onCancelOrder, user }) {
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [draftLocal, setDraftLocal] = useState([]);

  if (!product) return <div className="panel">Товар не найден</div>;

  const selectedVariant = product.variants.find(v => v.id === Number(selectedVariantId));

  const handleQuantityChange = (event) => {
    const raw = event.target.value;
    if (!/^\d*$/.test(raw)) {
      setFieldError("Введите целое положительное число.");
      return;
    }
    if (selectedVariant && Number(raw) > selectedVariant.quantity) {
      setFieldError(`Доступно не более ${selectedVariant.quantity} шт.`);
      return;
    }
    setFieldError("");
    setQuantity(raw);
  };

  const handleAdd = () => {
    if (!selectedVariant || !quantity || Number(quantity) <= 0) {
      setFieldError("Выберите размер и укажите количество.");
      return;
    }
    
    const newItem = {
      variant_id: selectedVariant.id,
      product_id: product.id,
      product_name: product.name,
      manufacturer_name: product.manufacturer_name,
      size: selectedVariant.size,
      quantity: Number(quantity),
      unit_price: product.discountedPrice,
    };
    
    setDraftLocal(prev => [...prev, newItem]);
    onAddToDraft(newItem);
    setQuantity("");
    setSelectedVariantId("");
    setFieldError("");
  };

  return (
    <div className="panel">
      <div className="page-bar">
        <h1>Карточка товара</h1>
        <button type="button" className="btn" onClick={onBack}>← Назад</button>
      </div>
      
      <h2>{product.manufacturer_name} | {product.name}</h2>
      <p>{product.description}</p>
      <p><strong>Категория:</strong> {product.category_name}</p>
      <p><strong>Состав:</strong> {product.composition}</p>
      <p><strong>Цена:</strong> {product.discountedPrice} ₽</p>

      <hr style={{ margin: "20px 0" }} />

      <h3>Оформление заказа</h3>
      <div style={{ marginBottom: "15px" }}>
        <label><strong>Выберите вариант:</strong></label>
        <select 
          className="input" 
          value={selectedVariantId} 
          onChange={(e) => setSelectedVariantId(e.target.value)}
          style={{ display: "block", marginTop: "5px" }}
        >
          <option value="">-- Выберите --</option>
          {product.variants.map(v => (
            <option key={v.id} value={v.id} disabled={v.quantity === 0}>
              {v.size} (Остаток: {v.quantity})
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label><strong>Количество:</strong></label>
        <input
          type="text"
          className="input"
          value={quantity}
          onChange={handleQuantityChange}
          placeholder="Введите количество"
          style={{ display: "block", marginTop: "5px" }}
        />
        {fieldError && <span className="field-error" style={{ color: "red" }}>{fieldError}</span>}
      </div>

      <button type="button" className="btn btn-primary" onClick={handleAdd}>
        Добавить в заказ
      </button>

      {draftLocal.length > 0 && (
        <div style={{ marginTop: "20px", borderTop: "1px solid #ccc", paddingTop: "15px" }}>
          <h4>Текущий заказ:</h4>
          <ul>
            {draftLocal.map((item, idx) => (
              <li key={idx}>{item.product_name} — {item.size}, {item.quantity} шт.</li>
            ))}
          </ul>
          <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
            <button type="button" className="btn btn-primary" onClick={onConfirmOrder}>
              Подтвердить заказ
            </button>
            <button type="button" className="btn" onClick={() => { setDraftLocal([]); onCancelOrder(); }}>
              Отказаться
            </button>
          </div>
        </div>
      )}
    </div>
  );
}