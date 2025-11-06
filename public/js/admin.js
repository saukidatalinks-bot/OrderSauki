const API_ROOT = "/api";
const TOKEN_KEY = "saukiAdminToken";

const loginSection = document.querySelector("[data-section='login']");
const dashboardSection = document.querySelector("[data-section='dashboard']");
const loginForm = document.getElementById("adminLoginForm");
const loginAlert = document.getElementById("loginAlert");
const adminAlert = document.getElementById("adminAlert");
const paymentForm = document.getElementById("paymentForm");
const productForm = document.getElementById("productForm");
const productIdInput = document.getElementById("productId");
const productNetworkInput = document.getElementById("productNetwork");
const productNameInput = document.getElementById("productName");
const productPriceInput = document.getElementById("productPrice");
const productValidityInput = document.getElementById("productValidity");
const productEnabledInput = document.getElementById("productEnabled");
const productFormTitle = document.getElementById("productFormTitle");
const resetProductFormBtn = document.getElementById("resetProductForm");
const paymentBankInput = document.getElementById("paymentBank");
const paymentAccountNameInput = document.getElementById("paymentAccountName");
const paymentAccountNumberInput = document.getElementById("paymentAccountNumber");
const productTableContainer = document.getElementById("productTableContainer");
const productCountTag = document.getElementById("productCount");
const orderTableContainer = document.getElementById("orderTableContainer");
const orderCountTag = document.getElementById("orderCount");
const adminUsersContainer = document.getElementById("adminUsersContainer");
const adminUserCountTag = document.getElementById("adminUserCount");
const adminUserForm = document.getElementById("adminUserForm");
const logoutButton = document.getElementById("logoutButton");
const refreshDashboardButton = document.getElementById("refreshDashboard");
const adminWelcome = document.getElementById("adminWelcome");

let authToken = localStorage.getItem(TOKEN_KEY) || null;
let cachedProducts = [];
let cachedOrders = [];
let cachedAdmins = [];

function showAlert(target, type, message) {
  if (!target) return;
  target.className = `alert alert-${type} show`;
  target.textContent = message;
  if (type === "success") {
    setTimeout(() => {
      target.className = "alert";
      target.textContent = "";
    }, 4000);
  }
}

function clearAlert(target) {
  if (!target) return;
  target.className = "alert";
  target.textContent = "";
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(Number(value || 0));
}

function requireToken() {
  if (!authToken) {
    throw new Error("Admin session not found");
  }
}

async function apiRequest(endpoint, options = {}) {
  const config = {
    method: options.method || (options.body ? "POST" : "GET"),
    headers: {
      ...(options.skipJson ? {} : { "Content-Type": "application/json" }),
    },
  };

  if (options.body) {
    config.body = options.skipJson ? options.body : JSON.stringify(options.body);
  }

  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_ROOT}${endpoint}`, config);

  if (response.status === 401) {
    handleUnauthorized();
    throw new Error("Your session has expired. Please log in again.");
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = errorBody.message || "Request failed";
    throw new Error(message);
  }

  if (response.status === 204) {
    return {};
  }

  return response.json();
}

function switchToDashboard() {
  if (loginSection) loginSection.classList.add("hidden");
  if (dashboardSection) dashboardSection.classList.remove("hidden");
}

function switchToLogin() {
  if (dashboardSection) dashboardSection.classList.add("hidden");
  if (loginSection) loginSection.classList.remove("hidden");
}

function handleUnauthorized() {
  authToken = null;
  localStorage.removeItem(TOKEN_KEY);
  switchToLogin();
}

async function performLogin(event) {
  event.preventDefault();
  clearAlert(loginAlert);

  const formData = new FormData(loginForm);
  const username = (formData.get("username") || "").trim();
  const password = formData.get("password") || "";

  if (!username || !password) {
    showAlert(loginAlert, "danger", "Enter both username and password.");
    return;
  }

  try {
    const data = await apiRequest("/login", {
      body: { username, password },
    });

    authToken = data.token;
    localStorage.setItem(TOKEN_KEY, authToken);
    if (adminWelcome) {
      adminWelcome.textContent = `Welcome back, ${data?.user?.username || "Administrator"}.`;
    }
    switchToDashboard();
    await loadDashboard();
  } catch (error) {
    showAlert(loginAlert, "danger", error.message || "Login failed. Try again.");
  }
}

async function loadDashboard() {
  requireToken();
  clearAlert(adminAlert);

  try {
    const [products, payment, orders, admins] = await Promise.all([
      apiRequest("/products?includeDisabled=true"),
      apiRequest("/admin/config"),
      apiRequest("/admin/orders"),
      apiRequest("/admin/users"),
    ]);

    cachedProducts = products || [];
    cachedOrders = orders || [];
    cachedAdmins = admins || [];

    renderPayment(payment);
    renderProducts(cachedProducts);
    renderOrders(cachedOrders);
    renderAdminUsers(cachedAdmins);
  } catch (error) {
    console.error(error);
    showAlert(adminAlert, "danger", error.message || "Unable to load dashboard data.");
  }
}

function renderPayment(payment) {
  if (!paymentForm) return;
  paymentBankInput.value = payment?.bank || "";
  paymentAccountNameInput.value = payment?.accountName || "";
  paymentAccountNumberInput.value = payment?.accountNumber || "";
}

function renderProducts(products) {
  if (!productTableContainer) return;

  if (!products || products.length === 0) {
    productTableContainer.innerHTML = '<div class="empty-state">No plans available. Create a new plan to get started.</div>';
    if (productCountTag) productCountTag.textContent = "0 plans";
    return;
  }

  if (productCountTag) {
    productCountTag.textContent = `${products.length} ${products.length === 1 ? "plan" : "plans"}`;
  }

  const rows = products
    .map(
      (product) => `
        <tr data-product-id="${product.id}">
          <td>${product.network || ""}</td>
          <td>${product.name || ""}</td>
          <td>${formatCurrency(product.price)}</td>
          <td>${product.validity || "1 Month"}</td>
          <td>
            <label class="toggle-switch">
              <input type="checkbox" ${product.enabled !== false ? "checked" : ""} data-action="toggle-product" />
              <span class="toggle-slider"></span>
            </label>
          </td>
          <td class="actions-row">
            <button class="btn-text" type="button" data-action="edit-product">Edit</button>
            <button class="btn-text" type="button" data-action="delete-product">Delete</button>
          </td>
        </tr>
      `,
    )
    .join("");

  productTableContainer.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Network</th>
          <th>Plan</th>
          <th>Price</th>
          <th>Validity</th>
          <th>Visible</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  productTableContainer.querySelectorAll("[data-action='toggle-product']").forEach((toggle) => {
    toggle.addEventListener("change", async (event) => {
      const row = event.target.closest("tr");
      const productId = row?.dataset.productId;
      if (!productId) return;
      try {
        await apiRequest("/admin/update", {
          body: { id: productId, updates: { enabled: event.target.checked } },
        });
        showAlert(adminAlert, "success", "Product visibility updated.");
      } catch (error) {
        event.target.checked = !event.target.checked;
        showAlert(adminAlert, "danger", error.message || "Unable to update product.");
      }
    });
  });

  productTableContainer.querySelectorAll("[data-action='edit-product']").forEach((button) => {
    button.addEventListener("click", (event) => {
      const row = event.target.closest("tr");
      const productId = row?.dataset.productId;
      const product = cachedProducts.find((item) => item.id === productId);
      if (!product) return;
      populateProductForm(product);
    });
  });

  productTableContainer.querySelectorAll("[data-action='delete-product']").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const row = event.target.closest("tr");
      const productId = row?.dataset.productId;
      const product = cachedProducts.find((item) => item.id === productId);
      if (!productId || !product) return;

      const confirmDelete = window.confirm(`Delete ${product.name}?`);
      if (!confirmDelete) return;

      try {
        await apiRequest("/admin/remove", {
          body: { id: productId },
        });
        showAlert(adminAlert, "success", "Product removed.");
        cachedProducts = cachedProducts.filter((item) => item.id !== productId);
        renderProducts(cachedProducts);
        resetProductForm();
      } catch (error) {
        showAlert(adminAlert, "danger", error.message || "Unable to delete product.");
      }
    });
  });
}

function renderOrders(orders) {
  if (!orderTableContainer) return;

  if (!orders || orders.length === 0) {
    orderTableContainer.innerHTML = '<div class="empty-state">No orders logged yet.</div>';
    if (orderCountTag) orderCountTag.textContent = "0 orders";
    return;
  }

  if (orderCountTag) {
    orderCountTag.textContent = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;
  }

  const rows = orders
    .map(
      (order) => `
        <tr>
          <td>${order.reference || order.id}</td>
          <td>${order.name}</td>
          <td>${order.phoneNumber}</td>
          <td>${order.productName}</td>
          <td>${formatCurrency(order.price)}</td>
          <td><span class="status-tag">${order.status || "pending"}</span></td>
          <td>${new Date(order.createdAt).toLocaleString()}</td>
        </tr>
      `,
    )
    .join("");

  orderTableContainer.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Reference</th>
          <th>Name</th>
          <th>Phone</th>
          <th>Plan</th>
          <th>Amount</th>
          <th>Status</th>
          <th>Created</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderAdminUsers(users) {
  if (!adminUsersContainer) return;

  if (!users || users.length === 0) {
    adminUsersContainer.innerHTML = '<div class="empty-state">No additional admins yet.</div>';
    if (adminUserCountTag) adminUserCountTag.textContent = "0 admins";
    return;
  }

  if (adminUserCountTag) {
    adminUserCountTag.textContent = `${users.length} ${users.length === 1 ? "admin" : "admins"}`;
  }

  const rows = users
    .map(
      (user) => `
        <tr data-admin-id="${user.id}">
          <td>${user.username}</td>
          <td>${new Date(user.createdAt).toLocaleDateString()}</td>
          <td>
            <button class="btn-text" type="button" data-action="delete-admin">Remove</button>
          </td>
        </tr>
      `,
    )
    .join("");

  adminUsersContainer.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Username</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  adminUsersContainer.querySelectorAll("[data-action='delete-admin']").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const row = event.target.closest("tr");
      const adminId = row?.dataset.adminId;
      if (!adminId) return;

      const confirmDelete = window.confirm("Remove this administrator?");
      if (!confirmDelete) return;

      try {
        await apiRequest(`/admin/users/${adminId}`, { method: "DELETE" });
        cachedAdmins = cachedAdmins.filter((user) => user.id !== adminId);
        renderAdminUsers(cachedAdmins);
        showAlert(adminAlert, "success", "Administrator removed.");
      } catch (error) {
        showAlert(adminAlert, "danger", error.message || "Unable to remove administrator.");
      }
    });
  });
}

function resetProductForm() {
  if (!productForm) return;
  productForm.reset();
  productIdInput.value = "";
  productEnabledInput.checked = true;
  if (productFormTitle) {
    productFormTitle.textContent = "Create new plan";
  }
}

function populateProductForm(product) {
  productIdInput.value = product.id;
  productNetworkInput.value = product.network || "";
  productNameInput.value = product.name || "";
  productPriceInput.value = product.price || "";
  productValidityInput.value = product.validity || "";
  productEnabledInput.checked = product.enabled !== false;
  if (productFormTitle) {
    productFormTitle.textContent = `Update plan • ${product.name}`;
  }
}

async function handlePaymentSubmit(event) {
  event.preventDefault();
  try {
    await apiRequest("/admin/config", {
      body: {
        bank: paymentBankInput.value.trim(),
        accountName: paymentAccountNameInput.value.trim(),
        accountNumber: paymentAccountNumberInput.value.trim(),
      },
    });
    showAlert(adminAlert, "success", "Payment details updated successfully.");
  } catch (error) {
    showAlert(adminAlert, "danger", error.message || "Unable to update payment settings.");
  }
}

async function handleProductSubmit(event) {
  event.preventDefault();

  const payload = {
    network: productNetworkInput.value.trim(),
    name: productNameInput.value.trim(),
    price: Number(productPriceInput.value),
    validity: productValidityInput.value.trim(),
    enabled: productEnabledInput.checked,
  };

  if (!payload.network || !payload.name || Number.isNaN(payload.price) || !payload.validity) {
    showAlert(adminAlert, "danger", "Fill out all product fields before saving.");
    return;
  }

  try {
    if (productIdInput.value) {
      const id = productIdInput.value;
      await apiRequest("/admin/update", {
        body: { id, updates: payload },
      });
      cachedProducts = cachedProducts.map((product) => (product.id === id ? { ...product, ...payload, id } : product));
      showAlert(adminAlert, "success", "Product updated successfully.");
    } else {
      const response = await apiRequest("/admin/add", {
        body: payload,
      });
      cachedProducts.push(response.product);
      showAlert(adminAlert, "success", "New product created successfully.");
    }

    renderProducts(cachedProducts);
    resetProductForm();
  } catch (error) {
    showAlert(adminAlert, "danger", error.message || "Unable to save product.");
  }
}

async function handleAdminUserSubmit(event) {
  event.preventDefault();
  const formData = new FormData(adminUserForm);
  const username = (formData.get("username") || "").trim();
  const password = formData.get("password") || "";

  if (!username || !password) {
    showAlert(adminAlert, "danger", "Provide both username and password for the new admin account.");
    return;
  }

  try {
    const result = await apiRequest("/admin/users", {
      body: { username, password },
    });
    cachedAdmins.push(result.user);
    renderAdminUsers(cachedAdmins);
    adminUserForm.reset();
    showAlert(adminAlert, "success", "Administrator added successfully.");
  } catch (error) {
    showAlert(adminAlert, "danger", error.message || "Unable to create administrator.");
  }
}

async function handleLogout() {
  if (!authToken) {
    switchToLogin();
    return;
  }

  try {
    await apiRequest("/logout", { body: {} });
  } catch (error) {
    console.warn("Logout error", error);
  }

  authToken = null;
  localStorage.removeItem(TOKEN_KEY);
  switchToLogin();
  showAlert(loginAlert, "success", "You have been logged out.");
}

function registerEventListeners() {
  if (loginForm) loginForm.addEventListener("submit", performLogin);
  if (paymentForm) paymentForm.addEventListener("submit", handlePaymentSubmit);
  if (productForm) productForm.addEventListener("submit", handleProductSubmit);
  if (resetProductFormBtn) resetProductFormBtn.addEventListener("click", resetProductForm);
  if (adminUserForm) adminUserForm.addEventListener("submit", handleAdminUserSubmit);
  if (logoutButton) logoutButton.addEventListener("click", handleLogout);
  if (refreshDashboardButton) refreshDashboardButton.addEventListener("click", loadDashboard);
}

async function bootstrap() {
  registerEventListeners();

  if (authToken) {
    try {
      switchToDashboard();
      await loadDashboard();
    } catch (error) {
      console.error(error);
      handleUnauthorized();
      showAlert(loginAlert, "danger", "Session expired. Please log in again.");
    }
  } else {
    switchToLogin();
  }
}

bootstrap();

