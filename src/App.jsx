import { useEffect, useState } from "react";
import rawMockData from "./data/mockData.json";
import Header from "./components/Header";
import NoticeBanner from "./components/NoticeBanner";
import LoginPage from "./components/LoginPage";
import CatalogPage from "./pages/CatalogPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import OrdersPage from "./pages/OrdersPage";

const ACTIVE_VARIANT = "variantA";
const STORAGE_KEY = `pr_de_state_${ACTIVE_VARIANT}`;

const initialDataset = rawMockData[ACTIVE_VARIANT];
const COMPANY_NAME = initialDataset.companyName;

const PAGE_TITLES = {
  catalog: `${COMPANY_NAME} — ${initialDataset.catalogTitle}`,
  detail: `${COMPANY_NAME} — Карточка товара`,
  login: `${COMPANY_NAME} — Авторизация`,
  orders: `${COMPANY_NAME} — Управление заказами`,
};

function getSaved() {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? JSON.parse(s) : { products: initialDataset.products, orders: initialDataset.orders };
  } catch (e) {
    return { products: initialDataset.products, orders: initialDataset.orders };
  }
}

export default function App() {
  const [state] = useState(getSaved);
  const [products, setProducts] = useState(state.products);
  const [orders, setOrders] = useState(state.orders);
  
  const users = initialDataset.users;
  const categories = initialDataset.categories;

  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState("catalog");
  const [prevScreen, setPrevScreen] = useState("catalog");
  const [selectedProductId, setSelectedProductId] = useState(null);
  
  const [draftItems, setDraftItems] = useState([]);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    document.title = PAGE_TITLES[screen] || COMPANY_NAME;
  }, [screen]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ products, orders }));
  }, [products, orders]);

  const handleLogout = () => {
    setUser(null);
    setDraftItems([]);
    setScreen("catalog");
  };

  const handleLogin = (loginInput) => {
    const found = users.find((item) => item.login === loginInput);
    if (!found) {
      setNotice({ type: "error", title: "Ошибка", message: "Пользователь не найден." });
      return;
    }
    setUser(found);
    setScreen("catalog");
    setNotice({ type: "info", title: "Вход выполнен", message: `Привет, ${found.full_name}.` });
  };

  const handleSelectProduct = (id) => {
    setSelectedProductId(id);
    setPrevScreen(screen);
    setScreen("detail");
  };

  const handleConfirmOrder = () => {
    if (!user || draftItems.length === 0) return;

    let maxId = 0;
    orders.forEach(o => { if (o.id > maxId) maxId = o.id; });
    const nextId = maxId + 1;

    const newOrder = {
      id: nextId,
      user_id: user.id,
      client_full_name: user.full_name,
      order_date: new Date().toISOString().slice(0, 10),
      items: draftItems.map((it, i) => ({ ...it, id: Date.now() + i }))
    };

    setOrders([newOrder, ...orders]);
    
    const updatedProds = products.map(p => {
      return {
        ...p,
        variants: p.variants.map(v => {
          const dItem = draftItems.find(d => d.variant_id === v.id);
          if (dItem) return { ...v, quantity: v.quantity - dItem.quantity };
          return v;
        })
      };
    });
    setProducts(updatedProds);
    setDraftItems([]);
    setScreen("catalog");
    setNotice({ type: "info", title: "Успех", message: `Заказ №${newOrder.id} оформлен.` });
  };

  const handleDeleteOrder = (orderId) => {
    const oDel = orders.find(o => o.id === orderId);
    if (!oDel) return;

    const updatedProds = products.map(p => {
      return {
        ...p,
        variants: p.variants.map(v => {
          const oItem = oDel.items.find(it => it.variant_id === v.id);
          if (oItem) return { ...v, quantity: v.quantity + oItem.quantity };
          return v;
        })
      };
    });
    
    setProducts(updatedProds);
    setOrders(orders.filter(o => o.id !== orderId));
  };

  const handleDeleteItem = (orderId, itemId) => {
    const order = orders.find(o => o.id === orderId);
    const itemToRemove = order.items.find(i => i.id === itemId);

    const updatedProds = products.map(p => {
      return {
        ...p,
        variants: p.variants.map(v => {
          if (v.id === itemToRemove.variant_id) {
            return { ...v, quantity: v.quantity + itemToRemove.quantity };
          }
          return v;
        })
      };
    });
    
    setProducts(updatedProds);
    setOrders(orders.map(o => {
      if (o.id === orderId) {
        return { ...o, items: o.items.filter(i => i.id !== itemId) };
      }
      return o;
    }));
  };

  const selectedProduct = products.find(p => p.id === selectedProductId);

  return (
    <div>
      <Header companyName={COMPANY_NAME} user={user} onNavigate={(s) => { setPrevScreen(screen); setScreen(s); }} onLogout={handleLogout} />
      
      <main className="container">
        <NoticeBanner notice={notice} onClose={() => setNotice(null)} />

        {screen === "login" && (
          <LoginPage users={users} onLogin={handleLogin} onBack={() => setScreen("catalog")} />
        )}

        {screen === "catalog" && (
          <CatalogPage 
            products={products} 
            categories={categories} 
            orders={orders} 
            user={user} 
            onSelectProduct={handleSelectProduct} 
            catalogTitle={initialDataset.catalogTitle} 
          />
        )}

        {screen === "detail" && (
          <ProductDetailPage 
            product={selectedProduct} 
            user={user} 
            onBack={() => setScreen(prevScreen)}
            onAddToDraft={(item) => setDraftItems([...draftItems, item])}
            onConfirmOrder={handleConfirmOrder}
            onCancelOrder={() => { setDraftItems([]); setScreen("catalog"); }}
          />
        )}

        {screen === "orders" && user && (user.role_code === "manager" || user.role_code === "admin") && (
          <OrdersPage 
            orders={orders} 
            user={user} 
            onBack={() => setScreen("catalog")} 
            onDeleteOrder={handleDeleteOrder}
            onDeleteItem={handleDeleteItem}
            onUpdateDate={(id, d) => {
              setOrders(orders.map(o => o.id === id ? { ...o, order_date: d } : o));
            }}
          />
        )}
      </main>
    </div>
  );
}