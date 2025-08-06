document.addEventListener("DOMContentLoaded", function () {
  // --- DATA STORAGE using localStorage for persistence ---
  let stores = JSON.parse(localStorage.getItem("stores")) || [];
  let products = JSON.parse(localStorage.getItem("products")) || [];
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  let payments = JSON.parse(localStorage.getItem("payments")) || [];

  // --- DOM ELEMENTS ---
  const sidebarLinks = document.querySelectorAll(".sidebar-link");
  const pageContents = document.querySelectorAll(".page-content");

  // Edit Modals
  const editStoreModal = document.getElementById("edit-store-modal");
  const editStoreForm = document.getElementById("edit-store-form");
  const cancelEditStoreBtn = document.getElementById("cancel-edit-store");
  const editProductModal = document.getElementById("edit-product-modal");
  const editProductForm = document.getElementById("edit-product-form");
  const cancelEditProductBtn = document.getElementById("cancel-edit-product");

  // --- CART STATE ---
  let cart = [];

  // --- DATA PERSISTENCE ---
  const saveData = () => {
    localStorage.setItem("stores", JSON.stringify(stores));
    localStorage.setItem("products", JSON.stringify(products));
    localStorage.setItem("orders", JSON.stringify(orders));
    localStorage.setItem("payments", JSON.stringify(payments));
  };

  // --- PAGE TEMPLATES ---
  const templates = {
    dashboard: () => `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Dashboard</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div id="dashboard-stores-card" data-target="store" class="dashboard-card bg-white p-6 rounded-xl shadow-md flex items-center justify-between"><div><p class="text-sm font-medium text-gray-500">Total Stores</p><p id="dashboard-total-stores" class="text-3xl font-bold text-gray-800">0</p></div><div class="bg-blue-100 p-3 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg></div></div>
                <div id="dashboard-products-card" data-target="product" class="dashboard-card bg-white p-6 rounded-xl shadow-md flex items-center justify-between"><div><p class="text-sm font-medium text-gray-500">Total Products</p><p id="dashboard-total-products" class="text-3xl font-bold text-gray-800">0</p></div><div class="bg-green-100 p-3 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7l8 4" /></svg></div></div>
                <div id="dashboard-orders-card" data-target="order" class="dashboard-card bg-white p-6 rounded-xl shadow-md flex items-center justify-between"><div><p class="text-sm font-medium text-gray-500">Today's Orders</p><p id="dashboard-todays-orders" class="text-3xl font-bold text-gray-800">0</p></div><div class="bg-yellow-100 p-3 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg></div></div>
            </div>`,
    store: () => `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Store Management</h2>
            <div class="bg-white p-6 rounded-xl shadow-md"><h3 class="text-xl font-semibold mb-4">Add New Store</h3><form id="add-store-form" class="space-y-4"><input type="text" name="storeName" placeholder="Store Name" class="w-full p-3 border border-gray-300 rounded-lg" required><div class="grid grid-cols-1 md:grid-cols-3 gap-4"><input type="number" step="0.01" name="transport" placeholder="Transportation Charge (₹)" class="w-full p-3 border border-gray-300 rounded-lg" required><input type="number" step="0.01" name="storeCommission" placeholder="Store Commission (%)" class="w-full p-3 border border-gray-300 rounded-lg" required><input type="number" step="0.01" name="thirdPartyCommission" placeholder="3rd Party Commission (%)" class="w-full p-3 border border-gray-300 rounded-lg" required></div><textarea name="details" placeholder="Basic Details" rows="2" class="w-full p-3 border border-gray-300 rounded-lg"></textarea><button type="submit" class="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold">Add Store</button></form></div>
            <h3 class="text-2xl font-bold text-gray-800 mt-8 mb-4">All Stores</h3><div class="bg-white rounded-xl shadow-md overflow-x-auto"><table class="w-full text-left"><thead class="bg-gray-50"><tr><th class="p-4 font-semibold text-sm">#</th><th class="p-4 font-semibold text-sm">Name</th><th class="p-4 font-semibold text-sm">Transport (₹)</th><th class="p-4 font-semibold text-sm">Store Comm (%)</th><th class="p-4 font-semibold text-sm">3rd Party Comm (%)</th><th class="p-4 font-semibold text-sm">Details</th><th class="p-4 font-semibold text-sm">Actions</th></tr></thead><tbody id="stores-table-body" class="divide-y divide-gray-200"></tbody></table></div>`,
    product: () => `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Product Management</h2>
            <div class="bg-white p-6 rounded-xl shadow-md"><h3 class="text-xl font-semibold mb-4">Add New Product</h3><form id="add-product-form" class="space-y-4"><input type="text" name="productName" placeholder="Product Name" class="w-full p-3 border border-gray-300 rounded-lg" required><input type="number" step="0.01" name="price" placeholder="Price" class="w-full p-3 border border-gray-300 rounded-lg" required><button type="submit" class="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold">Add Product</button></form></div>
            <h3 class="text-2xl font-bold text-gray-800 mt-8 mb-4">All Products</h3><div class="bg-white rounded-xl shadow-md overflow-x-auto"><table class="w-full text-left"><thead class="bg-gray-50"><tr><th class="p-4 font-semibold text-sm">#</th><th class="p-4 font-semibold text-sm">Name</th><th class="p-4 font-semibold text-sm">Price ₹</th><th class="p-4 font-semibold text-sm">Actions</th></tr></thead><tbody id="products-table-body" class="divide-y divide-gray-200"></tbody></table></div>`,
    order: () => `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Order Management</h2>
            <div class="bg-white p-6 rounded-xl shadow-md"><h3 class="text-xl font-semibold mb-4">Place a New Order</h3><form id="place-order-form" class="space-y-4"><select id="order-store-select" class="w-full p-3 border border-gray-300 rounded-lg" required><option value="">Select Store</option></select><input type="text" name="customerName" placeholder="Customer Name" class="w-full p-3 border border-gray-300 rounded-lg" required></form></div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8"><div><h3 class="text-2xl font-bold text-gray-800 mb-4">Products</h3><div id="order-product-list" class="bg-white p-4 rounded-xl shadow-md space-y-3 max-h-96 overflow-y-auto"></div></div><div><h3 class="text-2xl font-bold text-gray-800 mb-4 flex items-center"><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>Cart</h3><div id="cart-items" class="bg-white p-4 rounded-xl shadow-md space-y-2 min-h-[100px]"></div><div class="bg-white p-4 rounded-xl shadow-md mt-4 text-right"><p class="font-bold text-lg">Total: <span id="cart-total">₹0.00</span></p><button id="place-order-btn" class="mt-4 w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold">Place Order</button></div></div></div>
            <div class="mt-8"><div class="flex justify-between items-center mb-4"><h3 class="text-2xl font-bold text-gray-800">Today's Orders</h3><button id="download-orders-btn" class="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd" /></svg>Download Summary</button></div><div class="bg-white rounded-xl shadow-md overflow-x-auto"><table class="w-full text-left"><thead class="bg-gray-50"><tr><th class="p-4 font-semibold text-sm">Date</th><th class="p-4 font-semibold text-sm">Store</th><th class="p-4 font-semibold text-sm">Customer</th><th class="p-4 font-semibold text-sm">Items</th><th class="p-4 font-semibold text-sm">Commissions</th><th class="p-4 font-semibold text-sm">Order Total</th></tr></thead><tbody id="todays-orders-table-body" class="divide-y divide-gray-200"></tbody></table></div></div>`,
    payment: () => `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Payment Handling</h2>
            <div class="bg-white p-6 rounded-xl shadow-md"><h3 class="text-xl font-semibold mb-4">Record a Payment</h3><form id="add-payment-form" class="space-y-4"><select id="payment-store-select" class="w-full p-3 border border-gray-300 rounded-lg" required><option value="">Select Store</option></select><div id="store-due-info" class="p-3 bg-yellow-100 text-yellow-800 rounded-lg hidden"></div><input type="number" step="0.01" name="amount" placeholder="Amount Paid (₹)" class="w-full p-3 border border-gray-300 rounded-lg" required><textarea name="notes" placeholder="Payment Notes (e.g., transaction ID, method)" rows="2" class="w-full p-3 border border-gray-300 rounded-lg"></textarea><button type="submit" class="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold">Record Payment</button></form></div>
            <h3 class="text-2xl font-bold text-gray-800 mt-8 mb-4">Payment History</h3><div class="bg-white rounded-xl shadow-md overflow-x-auto"><table class="w-full text-left"><thead class="bg-gray-50"><tr><th class="p-4 font-semibold text-sm">Date</th><th class="p-4 font-semibold text-sm">Store</th><th class="p-4 font-semibold text-sm">Amount (₹)</th><th class="p-4 font-semibold text-sm">Notes</th><th class="p-4 font-semibold text-sm">Actions</th></tr></thead><tbody id="payments-table-body" class="divide-y divide-gray-200"></tbody></table></div>`,
    billing: () => `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Billing</h2>
            <div class="bg-white p-6 rounded-xl shadow-md"><h3 class="text-xl font-semibold mb-4">Generate Bill for a Store</h3><div class="flex items-center space-x-4"><select id="billing-store-select" class="w-full md:w-1/3 p-3 border border-gray-300 rounded-lg"><option value="">Select a Store</option></select><button id="print-bill-btn" class="bg-gray-700 text-white px-4 py-3 rounded-lg font-semibold flex items-center"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v6a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clip-rule="evenodd" /></svg>Print Bill</button></div></div>
            <div id="bill-output" class="mt-8 bg-white p-8 rounded-xl shadow-md hidden"></div>`,
  };

  // --- NAVIGATION & PAGE RENDERING ---
  const renderPage = (pageName) => {
    const contentDiv = document.getElementById(`content-${pageName}`);
    if (!contentDiv) return;

    contentDiv.innerHTML = templates[pageName]();

    // Re-bind event listeners for the new content
    switch (pageName) {
      case "dashboard":
        bindDashboardListeners();
        break;
      case "store":
        bindStoreListeners();
        renderStores();
        break;
      case "product":
        bindProductListeners();
        renderProducts();
        break;
      case "order":
        bindOrderListeners();
        renderTodaysOrders();
        break;
      case "payment":
        bindPaymentListeners();
        renderPaymentsPage();
        break;
      case "billing":
        bindBillingListeners();
        renderBillingPage();
        break;
    }
  };

  const navigateTo = (targetId) =>
    document.getElementById(`nav-${targetId}`).click();

  sidebarLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const pageName = link.id.split("-")[1];
      sidebarLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
      pageContents.forEach((content) => {
        content.id === `content-${pageName}`
          ? content.classList.remove("hidden")
          : content.classList.add("hidden");
      });
      renderPage(pageName);
    });
  });

  // --- EVENT LISTENER BINDING ---
  function bindDashboardListeners() {
    document.querySelectorAll(".dashboard-card").forEach((card) => {
      card.addEventListener("click", () => navigateTo(card.dataset.target));
    });
    updateDashboard();
  }

  function bindStoreListeners() {
    document
      .getElementById("add-store-form")
      .addEventListener("submit", handleAddStore);
  }

  function bindProductListeners() {
    document
      .getElementById("add-product-form")
      .addEventListener("submit", handleAddProduct);
  }

  function bindOrderListeners() {
    document
      .getElementById("place-order-btn")
      .addEventListener("click", handlePlaceOrder);
    document
      .getElementById("download-orders-btn")
      .addEventListener("click", handleDownloadExcel);
    renderStoreOptionsForOrder();
    renderProductsForOrder();
  }

  function bindPaymentListeners() {
    document
      .getElementById("add-payment-form")
      .addEventListener("submit", handleAddPayment);
    document
      .getElementById("payment-store-select")
      .addEventListener("change", handlePaymentStoreSelect);
  }

  function bindBillingListeners() {
    document
      .getElementById("billing-store-select")
      .addEventListener("change", (e) => generateBillForStore(e.target.value));
    document
      .getElementById("print-bill-btn")
      .addEventListener("click", () => window.print());
  }

  // --- RENDER FUNCTIONS ---
  const updateDashboard = () => {
    const totalStoresEl = document.getElementById("dashboard-total-stores");
    const totalProductsEl = document.getElementById("dashboard-total-products");
    const todaysOrdersEl = document.getElementById("dashboard-todays-orders");
    if (!totalStoresEl) return;

    totalStoresEl.textContent = stores.length;
    totalProductsEl.textContent = products.length;
    const today = new Date().toISOString().slice(0, 10);
    todaysOrdersEl.textContent = orders.filter((o) =>
      o.date.startsWith(today)
    ).length;
  };

  const renderStores = () => {
    const storesTableBody = document.getElementById("stores-table-body");
    if (!storesTableBody) return;
    storesTableBody.innerHTML = "";
    if (stores.length === 0) {
      storesTableBody.innerHTML = `<tr><td colspan="7" class="text-center p-4 text-gray-500">No stores added yet.</td></tr>`;
    } else {
      stores.forEach((store, index) => {
        storesTableBody.innerHTML += `
                    <tr class="hover:bg-gray-50">
                        <td class="p-4">${index + 1}</td>
                        <td class="p-4 font-medium">${store.storeName}</td>
                        <td class="p-4">₹${store.transport}</td>
                        <td class="p-4">${store.storeCommission}%</td>
                        <td class="p-4">${store.thirdPartyCommission}%</td>
                        <td class="p-4">${store.details}</td>
                        <td class="p-4 space-x-2"><button class="text-blue-600 hover:text-blue-800 font-semibold" onclick="openEditStoreModal(${index})">Edit</button><button class="text-red-500 hover:text-red-700 font-semibold" onclick="removeStore(${index})">Delete</button></td>
                    </tr>`;
      });
    }
  };

  const renderProducts = () => {
    const productsTableBody = document.getElementById("products-table-body");
    if (!productsTableBody) return;
    productsTableBody.innerHTML = "";
    if (products.length === 0) {
      productsTableBody.innerHTML = `<tr><td colspan="4" class="text-center p-4 text-gray-500">No products added yet.</td></tr>`;
    } else {
      products.forEach((product, index) => {
        productsTableBody.innerHTML += `
                    <tr class="hover:bg-gray-50">
                        <td class="p-4">${index + 1}</td>
                        <td class="p-4 font-medium">${product.productName}</td>
                        <td class="p-4">₹${product.price}</td>
                        <td class="p-4 space-x-2"><button class="text-blue-600 hover:text-blue-800 font-semibold" onclick="openEditProductModal(${index})">Edit</button><button class="text-red-500 hover:text-red-700 font-semibold" onclick="removeProduct(${index})">Delete</button></td>
                    </tr>`;
      });
    }
  };

  const renderStoreOptionsForOrder = () => {
    const orderStoreSelect = document.getElementById("order-store-select");
    if (!orderStoreSelect) return;
    orderStoreSelect.innerHTML =
      "<option value=''>Select Store</option>" +
      stores
        .map(
          (store) =>
            `<option value="${store.storeName}">${store.storeName}</option>`
        )
        .join("");
  };

  const renderProductsForOrder = () => {
    const orderProductList = document.getElementById("order-product-list");
    if (!orderProductList) return;
    orderProductList.innerHTML = products.length
      ? products
          .map(
            (product, index) => `
            <div class="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                <div><p class="font-semibold">${product.productName}</p><p class="text-sm text-gray-600">₹${product.price}</p></div>
                <button class="bg-indigo-500 text-white px-3 py-1 rounded-md text-sm font-semibold" onclick="addToCart(${index})">Add</button>
            </div>`
          )
          .join("")
      : `<p class="text-gray-500 p-4">Add products to see them here.</p>`;
  };

  const renderCart = () => {
    const cartItemsContainer = document.getElementById("cart-items");
    const cartTotalEl = document.getElementById("cart-total");
    if (!cartItemsContainer) return;
    cartItemsContainer.innerHTML = cart.length
      ? cart
          .map(
            (item, index) => `
            <div class="flex justify-between items-center">
                <div><span class="font-medium">${item.productName}</span> x ${
              item.quantity
            }</div>
                <div class="flex items-center space-x-2"><span>₹${(
                  item.price * item.quantity
                ).toFixed(
                  2
                )}</span><button class="text-red-500 text-xs font-bold" onclick="removeFromCart(${index})">X</button></div>
            </div>`
          )
          .join("")
      : `<p class="text-gray-500 p-4">No items in cart</p>`;
    cartTotalEl.textContent = `₹${cart
      .reduce((sum, item) => sum + item.price * item.quantity, 0)
      .toFixed(2)}`;
  };

  const renderTodaysOrders = () => {
    const todaysOrdersTableBody = document.getElementById(
      "todays-orders-table-body"
    );
    if (!todaysOrdersTableBody) return;
    const today = new Date().toISOString().slice(0, 10);
    const todaysOrders = orders.filter((o) => o.date.startsWith(today));
    todaysOrdersTableBody.innerHTML = todaysOrders.length
      ? todaysOrders
          .map(
            (order) => `
            <tr class="hover:bg-gray-50">
                <td class="p-4">${new Date(order.date).toLocaleString()}</td>
                <td class="p-4 font-medium">${order.storeName}</td>
                <td class="p-4">${order.customerName}</td>
                <td class="p-4 text-sm">${order.items
                  .map(
                    (item) =>
                      `<div>${item.productName} x ${item.quantity}</div>`
                  )
                  .join("")}</td>
                <td class="p-4 text-sm">Store: ${
                  order.storeCommission
                }%<br>3rd Party: ${order.thirdPartyCommission}%</td>
                <td class="p-4 font-semibold">₹${order.total.toFixed(2)}</td>
            </tr>`
          )
          .join("")
      : `<tr><td colspan="6" class="text-center p-4 text-gray-500">No orders placed today.</td></tr>`;
  };

  const renderPaymentsPage = () => {
    const paymentStoreSelect = document.getElementById("payment-store-select");
    if (!paymentStoreSelect) return;
    paymentStoreSelect.innerHTML =
      "<option value=''>Select Store</option>" +
      stores
        .map(
          (store) =>
            `<option value="${store.storeName}">${store.storeName}</option>`
        )
        .join("");
    renderPaymentHistory();
  };

  const renderPaymentHistory = () => {
    const paymentsTableBody = document.getElementById("payments-table-body");
    if (!paymentsTableBody) return;
    paymentsTableBody.innerHTML = payments.length
      ? payments
          .map(
            (payment, index) => `
            <tr class="hover:bg-gray-50">
                <td class="p-4">${new Date(payment.date).toLocaleString()}</td>
                <td class="p-4 font-medium">${payment.storeName}</td>
                <td class="p-4 font-semibold">₹${payment.amount.toFixed(2)}</td>
                <td class="p-4">${payment.notes}</td>
                <td class="p-4"><button class="text-red-500 hover:text-red-700 font-semibold" onclick="removePayment(${index})">Delete</button></td>
            </tr>`
          )
          .join("")
      : `<tr><td colspan="5" class="text-center p-4 text-gray-500">No payments recorded yet.</td></tr>`;
  };

  const renderBillingPage = () => {
    const billingStoreSelect = document.getElementById("billing-store-select");
    if (!billingStoreSelect) return;
    billingStoreSelect.innerHTML =
      "<option value=''>Select a Store</option>" +
      stores
        .map(
          (store) =>
            `<option value="${store.storeName}">${store.storeName}</option>`
        )
        .join("");
    document.getElementById("bill-output").classList.add("hidden");
  };

  // --- HANDLER FUNCTIONS ---
  function handleAddStore(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    stores.push({
      storeName: formData.get("storeName"),
      transport: parseFloat(formData.get("transport")) || 0,
      storeCommission: parseFloat(formData.get("storeCommission")) || 0,
      thirdPartyCommission:
        parseFloat(formData.get("thirdPartyCommission")) || 0,
      details: formData.get("details"),
    });
    saveData();
    renderStores();
    updateDashboard();
    e.target.reset();
  }

  function handleAddProduct(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    products.push({
      productName: formData.get("productName"),
      price: parseFloat(formData.get("price")).toFixed(2),
    });
    saveData();
    renderProducts();
    updateDashboard();
    e.target.reset();
  }

  function handlePlaceOrder() {
    const storeName = document.getElementById("order-store-select").value;
    const customerName = document.querySelector(
      '#place-order-form [name="customerName"]'
    ).value;
    const store = stores.find((s) => s.storeName === storeName);

    if (!store || !customerName || cart.length === 0) {
      alert(
        "Please select a store, enter a customer name, and add items to the cart."
      );
      return;
    }

    const itemsTotal = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    orders.push({
      date: new Date().toISOString(),
      storeName,
      customerName,
      items: cart,
      itemsTotal,
      transportCharge: store.transport || 0,
      storeCommission: store.storeCommission || 0,
      thirdPartyCommission: store.thirdPartyCommission || 0,
      total: itemsTotal + (store.transport || 0),
    });

    saveData();
    alert("Order placed successfully!");
    cart = [];
    renderCart();
    document.getElementById("place-order-form").reset();
    renderTodaysOrders();
    updateDashboard();
  }

  function handleAddPayment(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const storeName = document.getElementById("payment-store-select").value;
    const amount = parseFloat(formData.get("amount"));

    if (!storeName || !amount) {
      alert("Please select a store and enter a valid amount.");
      return;
    }

    payments.push({
      date: new Date().toISOString(),
      storeName,
      amount,
      notes: formData.get("notes"),
    });

    saveData();
    alert("Payment recorded!");
    renderPaymentHistory();
    e.target.reset();
    document.getElementById("store-due-info").classList.add("hidden");
  }

  function handlePaymentStoreSelect(e) {
    const storeName = e.target.value;
    const storeDueInfo = document.getElementById("store-due-info");
    if (!storeName) {
      storeDueInfo.classList.add("hidden");
      return;
    }
    const due = calculateDue(storeName);
    storeDueInfo.textContent = `Current Due for ${storeName}: ₹${due.toFixed(
      2
    )}`;
    storeDueInfo.classList.remove("hidden");
  }

  function handleDownloadExcel() {
    const today = new Date().toISOString().slice(0, 10);
    const todaysOrders = orders.filter((o) => o.date.startsWith(today));
    if (todaysOrders.length === 0) {
      alert("No orders to export for today.");
      return;
    }

    const summary = {};
    todaysOrders.forEach((order) => {
      if (!summary[order.storeName]) {
        summary[order.storeName] = {
          itemsTotal: 0,
          transport: 0,
          storeComm: 0,
          thirdPartyComm: 0,
          grandTotal: 0,
        };
      }
      const store = stores.find((s) => s.storeName === order.storeName);
      const storeCommAmount = order.itemsTotal * (store.storeCommission / 100);
      const thirdPartyCommAmount =
        order.itemsTotal * (store.thirdPartyCommission / 100);

      summary[order.storeName].itemsTotal += order.itemsTotal;
      summary[order.storeName].transport += order.transportCharge;
      summary[order.storeName].storeComm += storeCommAmount;
      summary[order.storeName].thirdPartyComm += thirdPartyCommAmount;
      summary[order.storeName].grandTotal +=
        order.total + storeCommAmount + thirdPartyCommAmount;
    });

    const worksheetData = Object.keys(summary).map((storeName) => ({
      Store: storeName,
      "Items Subtotal": summary[storeName].itemsTotal.toFixed(2),
      "Transport Charges": summary[storeName].transport.toFixed(2),
      "Store Commission Total": summary[storeName].storeComm.toFixed(2),
      "3rd Party Commission Total":
        summary[storeName].thirdPartyComm.toFixed(2),
      "Grand Total": summary[storeName].grandTotal.toFixed(2),
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Today's Order Summary");
    XLSX.writeFile(workbook, `Order_Summary_${today}.xlsx`);
  }

  // --- MODAL & EDIT LOGIC ---
  window.openEditStoreModal = (index) => {
    const store = stores[index];
    document.getElementById("edit-store-index").value = index;
    document.getElementById("edit-storeName").value = store.storeName;
    document.getElementById("edit-transport").value = store.transport;
    document.getElementById("edit-storeCommission").value =
      store.storeCommission;
    document.getElementById("edit-thirdPartyCommission").value =
      store.thirdPartyCommission;
    document.getElementById("edit-details").value = store.details;
    editStoreModal.classList.remove("hidden");
  };

  window.openEditProductModal = (index) => {
    const product = products[index];
    document.getElementById("edit-product-index").value = index;
    document.getElementById("edit-productName").value = product.productName;
    document.getElementById("edit-price").value = product.price;
    editProductModal.classList.remove("hidden");
  };

  editStoreForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const index = document.getElementById("edit-store-index").value;
    stores[index] = {
      storeName: document.getElementById("edit-storeName").value,
      transport:
        parseFloat(document.getElementById("edit-transport").value) || 0,
      storeCommission:
        parseFloat(document.getElementById("edit-storeCommission").value) || 0,
      thirdPartyCommission:
        parseFloat(
          document.getElementById("edit-thirdPartyCommission").value
        ) || 0,
      details: document.getElementById("edit-details").value,
    };
    saveData();
    renderStores();
    editStoreModal.classList.add("hidden");
  });

  editProductForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const index = document.getElementById("edit-product-index").value;
    products[index] = {
      productName: document.getElementById("edit-productName").value,
      price: parseFloat(document.getElementById("edit-price").value).toFixed(2),
    };
    saveData();
    renderProducts();
    editProductModal.classList.add("hidden");
  });

  cancelEditStoreBtn.addEventListener("click", () =>
    editStoreModal.classList.add("hidden")
  );
  cancelEditProductBtn.addEventListener("click", () =>
    editProductModal.classList.add("hidden")
  );

  // --- BILLING & DUE CALCULATION ---
  const calculateDue = (storeName) => {
    const store = stores.find((s) => s.storeName === storeName);
    if (!store) return 0;

    const totalBilled = orders
      .filter((o) => o.storeName === storeName)
      .reduce((sum, order) => {
        const storeComm = order.itemsTotal * (order.storeCommission / 100);
        const thirdPartyComm =
          order.itemsTotal * (order.thirdPartyCommission / 100);
        return sum + order.total + storeComm + thirdPartyComm;
      }, 0);

    const totalPaid = payments
      .filter((p) => p.storeName === storeName)
      .reduce((sum, p) => sum + p.amount, 0);
    return totalBilled - totalPaid;
  };

  const generateBillForStore = (storeName) => {
    const billOutput = document.getElementById("bill-output");
    if (!storeName) {
      billOutput.classList.add("hidden");
      return;
    }
    const store = stores.find((s) => s.storeName === storeName);
    const storeOrders = orders.filter((o) => o.storeName === storeName);
    const storePayments = payments.filter((p) => p.storeName === storeName);
    billOutput.classList.remove("hidden");

    const itemsSubtotal = storeOrders.reduce(
      (sum, order) => sum + order.itemsTotal,
      0
    );
    const totalTransport = storeOrders.reduce(
      (sum, order) => sum + order.transportCharge,
      0
    );
    const totalStoreComm = storeOrders.reduce(
      (sum, order) => sum + order.itemsTotal * (order.storeCommission / 100),
      0
    );
    const totalThirdPartyComm = storeOrders.reduce(
      (sum, order) =>
        sum + order.itemsTotal * (order.thirdPartyCommission / 100),
      0
    );
    const totalCharges =
      itemsSubtotal + totalTransport + totalStoreComm + totalThirdPartyComm;
    const totalPaid = storePayments.reduce((sum, p) => sum + p.amount, 0);
    const currentDue = totalCharges - totalPaid;

    billOutput.innerHTML = `
            <h3 class="text-2xl font-bold mb-2">Bill for: ${storeName}</h3>
            <p class="text-sm mb-4">Generated on: ${new Date().toLocaleString()}</p>
            <div class="space-y-4">${
              storeOrders
                .map(
                  (order) =>
                    `<div class="border-b pb-2"><p><strong>Order:</strong> ${new Date(
                      order.date
                    ).toLocaleString()} | <strong>Customer:</strong> ${
                      order.customerName
                    }</p><table class="w-full mt-2 text-sm"><tbody>${order.items
                      .map(
                        (item) =>
                          `<tr><td class="py-1 px-2">${item.productName} (x${
                            item.quantity
                          })</td><td class="py-1 px-2 text-right">₹${(
                            item.quantity * item.price
                          ).toFixed(2)}</td></tr>`
                      )
                      .join("")}</tbody></table></div>`
                )
                .join("") || "<p>No orders for this store yet.</p>"
            }</div>
            <div class="mt-6 pt-4 border-t-2 border-gray-300 space-y-2 text-right">
                <p><strong>Items Subtotal:</strong> ₹${itemsSubtotal.toFixed(
                  2
                )}</p>
                <p><strong>Total Transport:</strong> ₹${totalTransport.toFixed(
                  2
                )}</p>
                <p><strong>Total Store Commission:</strong> ₹${totalStoreComm.toFixed(
                  2
                )}</p>
                <p><strong>Total 3rd Party Commission:</strong> ₹${totalThirdPartyComm.toFixed(
                  2
                )}</p>
                <p class="font-bold text-lg">Total Charges: ₹${totalCharges.toFixed(
                  2
                )}</p>
                <p class="text-green-600"><strong>Total Paid:</strong> ₹${totalPaid.toFixed(
                  2
                )}</p>
                <p class="font-bold text-xl bg-red-100 p-2 rounded-lg inline-block">Final Due Amount: ₹${currentDue.toFixed(
                  2
                )}</p>
            </div>`;
  };

  // --- GLOBAL FUNCTIONS for inline onclick handlers ---
  window.removeStore = (index) => {
    if (
      confirm(
        `Are you sure you want to delete ${stores[index].storeName}? This will not delete associated orders or payments.`
      )
    ) {
      stores.splice(index, 1);
      saveData();
      renderStores();
      updateDashboard();
    }
  };

  window.removeProduct = (index) => {
    if (
      confirm(`Are you sure you want to delete ${products[index].productName}?`)
    ) {
      products.splice(index, 1);
      saveData();
      renderProducts();
      updateDashboard();
    }
  };

  window.removePayment = (index) => {
    if (
      confirm(
        `Are you sure you want to delete this payment? This will affect the store's due amount.`
      )
    ) {
      payments.splice(index, 1);
      saveData();
      renderPaymentHistory();
    }
  };

  window.addToCart = (productIndex) => {
    const product = products[productIndex];
    const existingCartItem = cart.find(
      (item) => item.productName === product.productName
    );
    if (existingCartItem) existingCartItem.quantity++;
    else cart.push({ ...product, quantity: 1 });
    renderCart();
  };

  window.removeFromCart = (cartIndex) => {
    cart.splice(cartIndex, 1);
    renderCart();
  };

  // --- INITIAL RENDER ---
  const init = () => {
    renderPage("dashboard");
  };

  init();
});
