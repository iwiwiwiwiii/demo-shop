import { useState } from "react";

export default function OrdersPage({ orders, users, onBack, user, onDeleteOrder, onDeleteItem, onUpdateDate }) {
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  return (
    <div className="panel">
      <div className="page-bar">
        <h1>Управление заказами ({user.role_name})</h1>
        <button type="button" className="btn" onClick={onBack}>← Назад</button>
      </div>

      <div className="orders-list">
        {orders.map(order => {
          const total = order.items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
          return (
            <div key={order.id} className="order-card" style={{ border: "1px solid #ccc", padding: "15px", marginBottom: "15px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h3>Заказ №{order.id}</h3>
                  <p>Дата: {user.role_code === "admin" ? (
                    <input 
                      type="date" 
                      value={order.order_date} 
                      onChange={(e) => onUpdateDate(order.id, e.target.value)} 
                    />
                  ) : order.order_date}</p>
                  <p>Клиент: {order.client_full_name}</p>
                  <p><strong>Сумма: {total} ₽</strong></p>
                </div>
                <div>
                  <button 
                    className="btn" 
                    onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                  >
                    {expandedOrderId === order.id ? "Скрыть состав" : "Состав"}
                  </button>
                  <button className="btn btn-danger" onClick={() => onDeleteOrder(order.id)} style={{ marginLeft: "10px" }}>
                    Удалить заказ
                  </button>
                </div>
              </div>

              {expandedOrderId === order.id && (
                <div style={{ marginTop: "15px", borderTop: "1px solid #eee", paddingTop: "10px" }}>
                  <h4>Состав заказа:</h4>
                  <ul>
                    {order.items.map(item => (
                      <li key={item.id} style={{ marginBottom: "10px" }}>
                        {item.manufacturer_name} | {item.product_name} — {item.size}, {item.quantity} шт. по {item.unit_price} ₽
                        {user.role_code === "admin" && (
                          <button 
                            className="btn btn-danger" 
                            style={{ marginLeft: "15px", padding: "2px 8px", fontSize: "12px" }}
                            onClick={() => onDeleteItem(order.id, item.id)}
                          >
                            Удалить позицию
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
        {orders.length === 0 && <p>Заказов пока нет.</p>}
      </div>
    </div>
  );
}