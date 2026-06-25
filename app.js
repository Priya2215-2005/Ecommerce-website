// =============================================
//  ShopNow E-Commerce App - Full Source Code
// =============================================

// ===== DATA STORE =====
const DB = {
  users: [
    { id: 1, name: 'Admin User', email: 'admin@demo.com', password: 'admin123', role: 'admin' },
    { id: 2, name: 'John Doe',   email: 'user@demo.com',  password: 'user123',  role: 'user' }
  ],
  products: [
    { id: 1,  name: 'iPhone 15 Pro',       category: 'Electronics', price: 999.99,  stock: 25,  description: 'Latest iPhone with A17 Pro chip, titanium design, and advanced camera system.',  emoji: '📱', featured: true  },
    { id: 2,  name: 'MacBook Air M3',       category: 'Electronics', price: 1299.00, stock: 12,  description: 'Incredibly thin and light laptop powered by the Apple M3 chip.',                emoji: '💻', featured: true  },
    { id: 3,  name: 'Sony WH-1000XM5',     category: 'Electronics', price: 349.99,  stock: 40,  description: 'Industry-leading noise cancelling wireless headphones.',                        emoji: '🎧', featured: true  },
    { id: 4,  name: 'Samsung 4K Monitor',  category: 'Electronics', price: 549.99,  stock: 18,  description: '27" 4K UHD monitor with HDR support and 144Hz refresh rate.',                  emoji: '🖥️', featured: false },
    { id: 5,  name: 'Mechanical Keyboard', category: 'Electronics', price: 129.99,  stock: 55,  description: 'RGB mechanical keyboard with Cherry MX switches for ultimate typing feel.',     emoji: '⌨️', featured: false },
    { id: 6,  name: 'Classic Denim Jacket',category: 'Clothing',    price: 79.99,   stock: 30,  description: 'Timeless denim jacket in classic blue wash. Perfect for any casual outfit.',   emoji: '🧥', featured: true  },
    { id: 7,  name: 'Running Sneakers',    category: 'Clothing',    price: 119.99,  stock: 45,  description: 'Lightweight performance sneakers with advanced cushioning technology.',         emoji: '👟', featured: false },
    { id: 8,  name: 'Merino Wool Sweater', category: 'Clothing',    price: 89.99,   stock: 22,  description: 'Soft 100% merino wool sweater. Naturally temperature-regulating.',             emoji: '🧣', featured: false },
    { id: 9,  name: 'Clean Code',          category: 'Books',       price: 35.99,   stock: 60,  description: 'A handbook of agile software craftsmanship by Robert C. Martin.',              emoji: '📖', featured: false },
    { id: 10, name: 'The Pragmatic Programmer', category: 'Books',  price: 42.00,   stock: 38,  description: 'From Journeyman to Master. Essential reading for software developers.',        emoji: '📚', featured: false },
    { id: 11, name: 'Coffee Maker',        category: 'Home',        price: 89.99,   stock: 20,  description: 'Programmable 12-cup coffee maker with built-in grinder and timer.',            emoji: '☕', featured: true  },
    { id: 12, name: 'Air Purifier',        category: 'Home',        price: 199.99,  stock: 14,  description: 'True HEPA air purifier covering up to 500 sq ft. Ultra-quiet operation.',     emoji: '💨', featured: false }
  ],
  orders: [],
  nextOrderId: 1001,
  nextUserId: 3,
  nextProductId: 13
};

// ===== STATE =====
let currentUser = null;
let cart = [];

// ===== INIT =====
window.onload = () => {
  renderFeatured();
  renderProducts();
  updateCartBadge();
};

// ===== NAVIGATION =====
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');

  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => {
    if (l.getAttribute('onclick') && l.getAttribute('onclick').includes(`'${page}'`)) {
      l.classList.add('active');
    }
  });

  if (page === 'cart')     renderCart();
  if (page === 'checkout') renderCheckoutSummary();
  if (page === 'orders')   renderOrders();
  if (page === 'admin')    renderAdmin();
}

// ===== MODAL =====
function showModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ===== TOAST =====
function showToast(msg, duration = 2500) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

// ===== AUTH =====
function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;
  const err   = document.getElementById('loginError');

  const user = DB.users.find(u => u.email === email && u.password === pass);
  if (!user) {
    err.textContent = 'Invalid email or password.';
    err.style.display = 'block';
    return;
  }

  currentUser = user;
  err.style.display = 'none';
  closeModal('loginModal');
  updateAuthUI();
  showToast(`Welcome back, ${user.name}! 👋`);
  renderProducts();
  renderFeatured();
}

function register() {
  const name  = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass  = document.getElementById('regPassword').value;
  const err   = document.getElementById('regError');

  if (!name || !email || !pass) {
    err.textContent = 'Please fill in all fields.';
    err.style.display = 'block';
    return;
  }
  if (pass.length < 6) {
    err.textContent = 'Password must be at least 6 characters.';
    err.style.display = 'block';
    return;
  }
  if (DB.users.find(u => u.email === email)) {
    err.textContent = 'Email already registered.';
    err.style.display = 'block';
    return;
  }

  const newUser = { id: DB.nextUserId++, name, email, password: pass, role: 'user' };
  DB.users.push(newUser);
  currentUser = newUser;
  err.style.display = 'none';
  closeModal('registerModal');
  updateAuthUI();
  showToast(`Account created! Welcome, ${name}! 🎉`);
}

function logout() {
  currentUser = null;
  updateAuthUI();
  showPage('home');
  showToast('Logged out successfully.');
}

function updateAuthUI() {
  const authArea = document.getElementById('authArea');
  const userArea = document.getElementById('userArea');
  const ordersLink = document.getElementById('ordersLink');
  const adminLink  = document.getElementById('adminLink');
  const greeting   = document.getElementById('userGreeting');

  if (currentUser) {
    authArea.style.display = 'none';
    userArea.style.display = 'flex';
    userArea.style.alignItems = 'center';
    userArea.style.gap = '8px';
    greeting.textContent = `Hi, ${currentUser.name.split(' ')[0]}`;
    ordersLink.style.display = '';
    adminLink.style.display = currentUser.role === 'admin' ? '' : 'none';
  } else {
    authArea.style.display = 'flex';
    authArea.style.gap = '8px';
    userArea.style.display = 'none';
    ordersLink.style.display = 'none';
    adminLink.style.display = 'none';
  }
}

// ===== PRODUCTS =====
function renderFeatured() {
  const grid = document.getElementById('featuredGrid');
  const featured = DB.products.filter(p => p.featured).slice(0, 4);
  grid.innerHTML = featured.map(p => productCard(p)).join('');
}

function renderProducts(list) {
  const grid = document.getElementById('productsGrid');
  const products = list || DB.products;
  if (products.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:#6b7280">No products found.</div>`;
    return;
  }
  grid.innerHTML = products.map(p => productCard(p)).join('');
}

function productCard(p) {
  const stockLabel = p.stock === 0
    ? `<span class="stock-out">Out of Stock</span>`
    : p.stock < 5
    ? `<span class="stock-low">Only ${p.stock} left!</span>`
    : `<span class="product-stock">${p.stock} in stock</span>`;

  const btnDisabled = p.stock === 0 ? 'disabled' : '';

  return `
    <div class="product-card" onclick="openProduct(${p.id})">
      <span class="product-emoji">${p.emoji}</span>
      <div class="product-category">${p.category}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-desc">${p.description}</div>
      <div class="product-footer">
        <span class="product-price">$${p.price.toFixed(2)}</span>
        ${stockLabel}
      </div>
      <button class="add-to-cart-btn" ${btnDisabled} onclick="event.stopPropagation(); addToCart(${p.id})">
        ${p.stock === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
      </button>
    </div>`;
}

function filterProducts() {
  const search   = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('categoryFilter').value;
  const sort     = document.getElementById('sortFilter').value;

  let list = DB.products.filter(p => {
    const matchSearch   = p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search);
    const matchCategory = !category || p.category === category;
    return matchSearch && matchCategory;
  });

  if (sort === 'price-asc')  list.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (sort === 'name')       list.sort((a, b) => a.name.localeCompare(b.name));

  renderProducts(list);
}

function filterCategory(cat) {
  showPage('products');
  document.getElementById('categoryFilter').value = cat;
  filterProducts();
}

function openProduct(id) {
  const p = DB.products.find(p => p.id === id);
  if (!p) return;

  document.getElementById('productModalContent').innerHTML = `
    <div class="product-detail">
      <div class="product-detail-emoji">${p.emoji}</div>
      <div class="product-detail-info">
        <div class="product-category">${p.category}</div>
        <h2>${p.name}</h2>
        <div class="product-detail-price">$${p.price.toFixed(2)}</div>
        <p class="product-detail-desc">${p.description}</p>
        <p class="product-detail-meta">
          ${p.stock === 0 ? '❌ Out of Stock' : `✅ ${p.stock} in stock`}
        </p>
        <button class="btn btn-primary btn-full btn-lg"
          ${p.stock === 0 ? 'disabled' : ''}
          onclick="addToCart(${p.id}); closeModal('productModal')">
          ${p.stock === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
        </button>
      </div>
    </div>`;
  showModal('productModal');
}

// ===== CART =====
function addToCart(productId) {
  const product = DB.products.find(p => p.id === productId);
  if (!product || product.stock === 0) return;

  const existing = cart.find(i => i.productId === productId);
  if (existing) {
    if (existing.qty >= product.stock) {
      showToast(`Only ${product.stock} in stock!`);
      return;
    }
    existing.qty++;
  } else {
    cart.push({ productId, qty: 1 });
  }

  updateCartBadge();
  showToast(`${product.emoji} ${product.name} added to cart!`);
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.productId !== productId);
  updateCartBadge();
  renderCart();
}

function updateQty(productId, delta) {
  const item    = cart.find(i => i.productId === productId);
  const product = DB.products.find(p => p.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty > product.stock) item.qty = product.stock;
  if (item.qty <= 0) return removeFromCart(productId);
  renderCart();
}

function updateCartBadge() {
  const total = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById('cartBadge').textContent = total;
}

function getCartTotal() {
  return cart.reduce((sum, i) => {
    const p = DB.products.find(pr => pr.id === i.productId);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const summary   = document.getElementById('cartSummary');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Add some products to get started!</p>
        <button class="btn btn-primary" style="margin-top:16px" onclick="showPage('products')">Browse Products</button>
      </div>`;
    summary.innerHTML = '';
    return;
  }

  container.innerHTML = cart.map(item => {
    const p = DB.products.find(pr => pr.id === item.productId);
    if (!p) return '';
    return `
      <div class="cart-item">
        <span class="cart-item-emoji">${p.emoji}</span>
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-price">$${p.price.toFixed(2)} each</div>
        </div>
        <div class="qty-control">
          <button class="qty-btn" onclick="updateQty(${p.id}, -1)">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${p.id}, +1)">+</button>
        </div>
        <span class="cart-item-total">$${(p.price * item.qty).toFixed(2)}</span>
        <button class="remove-btn" onclick="removeFromCart(${p.id})">🗑️</button>
      </div>`;
  }).join('');

  const subtotal  = getCartTotal();
  const shipping  = subtotal > 100 ? 0 : 9.99;
  const tax       = subtotal * 0.08;
  const total     = subtotal + shipping + tax;

  summary.innerHTML = `
    <h3>Order Summary</h3>
    <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span></div>
    <div class="summary-row"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
    <div class="summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
    <button class="btn btn-primary btn-full" style="margin-top:16px" onclick="proceedToCheckout()">
      Proceed to Checkout →
    </button>
    <button class="btn btn-outline btn-full" style="margin-top:8px" onclick="showPage('products')">
      Continue Shopping
    </button>`;
}

function proceedToCheckout() {
  if (!currentUser) {
    showToast('Please login to checkout.');
    showModal('loginModal');
    return;
  }
  // Pre-fill checkout with user info
  document.getElementById('shippingName').value  = currentUser.name;
  document.getElementById('shippingEmail').value = currentUser.email;
  showPage('checkout');
}

function renderCheckoutSummary() {
  const div = document.getElementById('checkoutSummary');
  const subtotal = getCartTotal();
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax      = subtotal * 0.08;
  const total    = subtotal + shipping + tax;

  div.innerHTML = `
    <h3 style="font-size:1rem;font-weight:700;margin-bottom:16px">Order Summary</h3>
    ${cart.map(item => {
      const p = DB.products.find(pr => pr.id === item.productId);
      if (!p) return '';
      return `<div class="summary-row"><span>${p.emoji} ${p.name} × ${item.qty}</span><span>$${(p.price * item.qty).toFixed(2)}</span></div>`;
    }).join('')}
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:12px 0"/>
    <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span></div>
    <div class="summary-row"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
    <div class="summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>`;
}

// ===== ORDERS =====
function placeOrder() {
  if (!currentUser) return;

  const name    = document.getElementById('shippingName').value.trim();
  const email   = document.getElementById('shippingEmail').value.trim();
  const address = document.getElementById('shippingAddress').value.trim();
  const city    = document.getElementById('shippingCity').value.trim();
  const zip     = document.getElementById('shippingZip').value.trim();
  const card    = document.getElementById('cardNumber').value.trim();
  const expiry  = document.getElementById('cardExpiry').value.trim();
  const cvv     = document.getElementById('cardCvv').value.trim();

  if (!name || !email || !address || !city || !zip || !card || !expiry || !cvv) {
    showToast('⚠️ Please fill in all fields.');
    return;
  }

  const subtotal = getCartTotal();
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax      = subtotal * 0.08;
  const total    = subtotal + shipping + tax;

  // Reduce stock
  cart.forEach(item => {
    const p = DB.products.find(pr => pr.id === item.productId);
    if (p) p.stock = Math.max(0, p.stock - item.qty);
  });

  const order = {
    id:        'ORD-' + DB.nextOrderId++,
    userId:    currentUser.id,
    customer:  name,
    email:     email,
    items:     [...cart.map(i => ({ ...i }))],
    subtotal,
    shipping,
    tax,
    total,
    address:   `${address}, ${city} ${zip}`,
    status:    'pending',
    date:      new Date().toISOString(),
    statusHistory: [
      { status: 'pending', timestamp: new Date().toISOString() }
    ]
  };

  DB.orders.push(order);

  // Clear cart
  cart = [];
  updateCartBadge();

  // Clear form
  ['shippingName','shippingEmail','shippingAddress','shippingCity','shippingZip','cardNumber','cardExpiry','cardCvv']
    .forEach(id => document.getElementById(id).value = '');

  document.getElementById('successOrderId').textContent = `Order ID: ${order.id}`;
  showPage('success');
  showToast('🎉 Order placed successfully!');
}

function renderOrders() {
  const container = document.getElementById('ordersList');
  if (!currentUser) {
    container.innerHTML = `<p style="color:#6b7280;text-align:center;padding:40px">Please login to view orders.</p>`;
    return;
  }

  const myOrders = DB.orders
    .filter(o => o.userId === currentUser.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (myOrders.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:60px;color:#6b7280">
        <div style="font-size:3rem;margin-bottom:12px">📦</div>
        <h3>No orders yet</h3>
        <p>Place your first order and it will appear here.</p>
        <button class="btn btn-primary" style="margin-top:16px" onclick="showPage('products')">Start Shopping</button>
      </div>`;
    return;
  }

  container.innerHTML = myOrders.map(o => {
    const itemsText = o.items.map(i => {
      const p = DB.products.find(pr => pr.id === i.productId);
      return p ? `${p.emoji} ${p.name} × ${i.qty}` : '';
    }).join(', ');

    return `
      <div class="order-card">
        <div class="order-header">
          <div>
            <div class="order-id">${o.id}</div>
            <div class="order-date">${new Date(o.date).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric', hour:'2-digit', minute:'2-digit' })}</div>
          </div>
          <span class="status-badge status-${o.status}">${capitalize(o.status)}</span>
        </div>
        <div class="order-items-summary">${itemsText}</div>
        <div class="order-total">Total: $${o.total.toFixed(2)} · Shipped to: ${o.address}</div>
      </div>`;
  }).join('');
}

// ===== ADMIN =====
function renderAdmin() {
  if (!currentUser || currentUser.role !== 'admin') {
    showPage('home');
    return;
  }

  const revenue = DB.orders.reduce((s, o) => s + o.total, 0);
  document.getElementById('adminStats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Products</div><div class="stat-value">${DB.products.length}</div></div>
    <div class="stat-card"><div class="stat-label">Total Orders</div><div class="stat-value">${DB.orders.length}</div></div>
    <div class="stat-card"><div class="stat-label">Revenue</div><div class="stat-value">$${revenue.toFixed(0)}</div></div>
    <div class="stat-card"><div class="stat-label">Customers</div><div class="stat-value">${DB.users.filter(u => u.role === 'user').length}</div></div>`;

  renderAdminProducts();
  renderAdminOrders();
}

function renderAdminProducts() {
  const tbody = document.getElementById('adminProductsTable');
  tbody.innerHTML = DB.products.map(p => `
    <tr>
      <td>${p.id}</td>
      <td>${p.emoji} ${p.name}</td>
      <td>${p.category}</td>
      <td>$${p.price.toFixed(2)}</td>
      <td>${p.stock}</td>
      <td>
        <div class="table-actions">
          <button class="btn btn-sm btn-outline" onclick="editProduct(${p.id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})">Delete</button>
        </div>
      </td>
    </tr>`).join('');
}

function renderAdminOrders() {
  const tbody = document.getElementById('adminOrdersTable');
  tbody.innerHTML = DB.orders.map(o => `
    <tr>
      <td>${o.id}</td>
      <td>${o.customer}</td>
      <td>${o.items.length} item(s)</td>
      <td>$${o.total.toFixed(2)}</td>
      <td><span class="status-badge status-${o.status}">${capitalize(o.status)}</span></td>
      <td>
        <select class="filter-select" style="padding:4px 8px;font-size:0.8rem" onchange="updateOrderStatus('${o.id}', this.value)">
          <option value="pending"    ${o.status==='pending'?'selected':''}>Pending</option>
          <option value="processing" ${o.status==='processing'?'selected':''}>Processing</option>
          <option value="shipped"    ${o.status==='shipped'?'selected':''}>Shipped</option>
          <option value="delivered"  ${o.status==='delivered'?'selected':''}>Delivered</option>
          <option value="cancelled"  ${o.status==='cancelled'?'selected':''}>Cancelled</option>
        </select>
      </td>
    </tr>`).join('');
}

function switchAdminTab(tab) {
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', (i === 0 && tab === 'products') || (i === 1 && tab === 'orders'));
  });
  document.getElementById('adminProductsPanel').style.display = tab === 'products' ? '' : 'none';
  document.getElementById('adminOrdersPanel').style.display   = tab === 'orders'   ? '' : 'none';
}

function editProduct(id) {
  const p = DB.products.find(p => p.id === id);
  if (!p) return;
  document.getElementById('addProductTitle').textContent = 'Edit Product';
  document.getElementById('editProductId').value   = id;
  document.getElementById('prodName').value        = p.name;
  document.getElementById('prodCategory').value    = p.category;
  document.getElementById('prodPrice').value       = p.price;
  document.getElementById('prodStock').value       = p.stock;
  document.getElementById('prodDescription').value = p.description;
  document.getElementById('prodEmoji').value       = p.emoji;
  showModal('addProductModal');
}

function saveProduct() {
  const name        = document.getElementById('prodName').value.trim();
  const category    = document.getElementById('prodCategory').value;
  const price       = parseFloat(document.getElementById('prodPrice').value);
  const stock       = parseInt(document.getElementById('prodStock').value);
  const description = document.getElementById('prodDescription').value.trim();
  const emoji       = document.getElementById('prodEmoji').value.trim() || '📦';
  const editId      = document.getElementById('editProductId').value;

  if (!name || isNaN(price) || isNaN(stock)) {
    showToast('Please fill in all required fields.');
    return;
  }

  if (editId) {
    const p = DB.products.find(p => p.id === parseInt(editId));
    if (p) { p.name = name; p.category = category; p.price = price; p.stock = stock; p.description = description; p.emoji = emoji; }
  } else {
    DB.products.push({ id: DB.nextProductId++, name, category, price, stock, description, emoji, featured: false });
  }

  closeModal('addProductModal');
  // Reset form
  document.getElementById('addProductTitle').textContent = 'Add Product';
  document.getElementById('editProductId').value = '';
  ['prodName','prodPrice','prodStock','prodDescription','prodEmoji'].forEach(id => document.getElementById(id).value = '');

  renderAdmin();
  renderProducts();
  renderFeatured();
  showToast('Product saved successfully! ✅');
}

function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  DB.products = DB.products.filter(p => p.id !== id);
  renderAdmin();
  renderProducts();
  showToast('Product deleted.');
}

function updateOrderStatus(orderId, status) {
  const order = DB.orders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date().toISOString() });
    showToast(`Order ${orderId} marked as ${status}.`);
    renderAdminOrders();
  }
}

// ===== UTILS =====
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}