const STORAGE_KEYS = {
  cart: "shopping_mall_cart",
  products: "shopping_mall_products",
  orders: "shopping_mall_orders",
  checkoutDraft: "shopping_mall_checkout_draft"
};

const ORDER_STATUS = {
  pending: "주문접수",
  confirmed: "확인완료",
  preparing: "준비중",
  completed: "완료",
  cancelled: "취소"
};

const PAYMENT_STATUS = {
  unpaid: "결제전",
  bank_transfer: "무통장입금",
  paid: "결제완료",
  cancelled: "결제취소"
};

const CATEGORY_LABELS = {
  consulting: "상담",
  package: "패키지",
  goods: "상품"
};

const sampleProducts = [
  {
    id: "sample-1",
    name: "기본 상담권",
    price: 99000,
    discountPrice: 79000,
    category: "consulting",
    description: "초기 상담과 맞춤 제안을 받을 수 있는 MVP 기본 상품입니다.",
    imageUrl: "",
    stock: 99,
    status: "active",
    createdAt: new Date("2026-05-14T09:00:00")
  },
  {
    id: "sample-2",
    name: "프리미엄 패키지",
    price: 290000,
    discountPrice: 0,
    category: "package",
    description: "상담, 일정 조율, 후속 안내까지 포함된 패키지 상품입니다.",
    imageUrl: "",
    stock: 30,
    status: "active",
    createdAt: new Date("2026-05-14T10:00:00")
  },
  {
    id: "sample-3",
    name: "샘플 굿즈",
    price: 39000,
    discountPrice: 0,
    category: "goods",
    description: "실물 상품 판매 흐름을 테스트하기 위한 샘플 상품입니다.",
    imageUrl: "",
    stock: 50,
    status: "active",
    createdAt: new Date("2026-05-14T11:00:00")
  }
];

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.warn(`${key} 값을 읽을 수 없습니다.`, error);
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (window.firebase && value instanceof firebase.firestore.Timestamp) return value.toDate();
  if (typeof value === "string") return new Date(value);
  if (value.seconds) return new Date(value.seconds * 1000);
  return new Date(value);
}

function formatDate(value) {
  const date = toDate(value);
  if (!date || Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function formatPrice(price) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0
  }).format(Number(price || 0));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getSalePrice(product) {
  return Number(product.discountPrice || 0) > 0 ? Number(product.discountPrice) : Number(product.price || 0);
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.classList.add("show"), 10);
  window.setTimeout(() => {
    toast.classList.remove("show");
    window.setTimeout(() => toast.remove(), 250);
  }, 2200);
}

const Cart = {
  getAll() {
    return readJson(STORAGE_KEYS.cart, []);
  },
  save(items) {
    writeJson(STORAGE_KEYS.cart, items);
    window.dispatchEvent(new Event("cart:changed"));
  },
  add(product, quantity = 1) {
    const items = this.getAll();
    const existing = items.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: getSalePrice(product),
        imageUrl: product.imageUrl || "",
        quantity
      });
    }
    this.save(items);
  },
  update(productId, quantity) {
    const nextItems = this.getAll()
      .map((item) => item.id === productId ? { ...item, quantity: Number(quantity) } : item)
      .filter((item) => item.quantity > 0);
    this.save(nextItems);
  },
  remove(productId) {
    this.save(this.getAll().filter((item) => item.id !== productId));
  },
  clear() {
    this.save([]);
  },
  count() {
    return this.getAll().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  },
  total() {
    return this.getAll().reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  }
};

async function getProducts(includeHidden = false) {
  if (db) {
    const snapshot = await db.collection("products").orderBy("createdAt", "desc").get();
    return snapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((product) => includeHidden || product.status === "active");
  }

  const saved = readJson(STORAGE_KEYS.products, null);
  const products = saved || sampleProducts;
  return products.filter((product) => includeHidden || product.status === "active");
}

async function saveProduct(product) {
  const now = new Date();
  const data = {
    name: product.name,
    price: Number(product.price || 0),
    discountPrice: Number(product.discountPrice || 0),
    category: product.category,
    description: product.description,
    imageUrl: product.imageUrl || "",
    stock: Number(product.stock || 0),
    status: product.status || "active",
    updatedAt: now
  };

  if (db) {
    if (product.id) {
      await db.collection("products").doc(product.id).update(data);
      return product.id;
    }
    const docRef = await db.collection("products").add({ ...data, createdAt: now });
    return docRef.id;
  }

  const products = readJson(STORAGE_KEYS.products, sampleProducts);
  if (product.id) {
    const index = products.findIndex((item) => item.id === product.id);
    products[index] = { ...products[index], ...data };
    writeJson(STORAGE_KEYS.products, products);
    return product.id;
  }

  const id = generateId("product");
  products.unshift({ id, ...data, createdAt: now });
  writeJson(STORAGE_KEYS.products, products);
  return id;
}

async function deleteProductById(productId) {
  if (db) {
    await db.collection("products").doc(productId).delete();
    return;
  }
  writeJson(STORAGE_KEYS.products, readJson(STORAGE_KEYS.products, sampleProducts).filter((product) => product.id !== productId));
}

async function createOrder(order) {
  const now = new Date();
  const orderId = generateId("order");
  const data = {
    orderId,
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    memo: order.memo || "",
    items: order.items,
    totalPrice: Number(order.totalPrice || 0),
    paymentStatus: "unpaid",
    orderStatus: "pending",
    createdAt: now,
    updatedAt: now
  };

  if (db) {
    const docRef = await db.collection("orders").add(data);
    return { id: docRef.id, ...data };
  }

  const orders = readJson(STORAGE_KEYS.orders, []);
  const saved = { id: orderId, ...data };
  orders.unshift(saved);
  writeJson(STORAGE_KEYS.orders, orders);
  return saved;
}

async function getOrders() {
  if (db) {
    const snapshot = await db.collection("orders").orderBy("createdAt", "desc").get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }
  return readJson(STORAGE_KEYS.orders, []);
}

async function getOrder(orderId) {
  if (db) {
    const doc = await db.collection("orders").doc(orderId).get();
    if (doc.exists) return { id: doc.id, ...doc.data() };
    const snapshot = await db.collection("orders").where("orderId", "==", orderId).limit(1).get();
    if (!snapshot.empty) {
      const first = snapshot.docs[0];
      return { id: first.id, ...first.data() };
    }
    return null;
  }
  return readJson(STORAGE_KEYS.orders, []).find((order) => order.id === orderId || order.orderId === orderId) || null;
}

async function updateOrderStatus(orderId, orderStatus) {
  if (db) {
    await db.collection("orders").doc(orderId).update({ orderStatus, updatedAt: new Date() });
    return;
  }
  const orders = readJson(STORAGE_KEYS.orders, []);
  const nextOrders = orders.map((order) => order.id === orderId ? { ...order, orderStatus, updatedAt: new Date() } : order);
  writeJson(STORAGE_KEYS.orders, nextOrders);
}

function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;
  const count = Cart.count();
  badge.textContent = count;
  badge.style.display = count > 0 ? "inline-flex" : "none";
}

window.addEventListener("cart:changed", updateCartBadge);
