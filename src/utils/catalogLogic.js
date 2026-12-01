export function checkPrevMonth(productId, orders, today = new Date()) {
  const d = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const year = d.getFullYear();
  const month = d.getMonth();

  return orders.some((order) => {
    const oDate = new Date(order.order_date);
    if (oDate.getFullYear() !== year || oDate.getMonth() !== month) return false;
    return order.items.some((item) => item.product_id === productId);
  });
}

export function getProdInfo(product, categories, orders) {
  let stock = 0;
  product.variants.forEach(v => { stock += v.quantity; });
  
  const hasPrev = checkPrevMonth(product.id, orders);
  const disc = hasPrev ? 0 : 25;
  const finalPrice = Math.round(product.base_price * (1 - disc / 100));
  const cat = categories.find((c) => c.id === product.category_id);

  return {
    ...product,
    categoryName: cat ? cat.name : "Без категории",
    totalStock: stock,
    stockLabel: stock > 5 ? "много" : "мало",
    isLowStock: stock <= 3,
    discountPercent: disc,
    discountedPrice: finalPrice,
  };
}