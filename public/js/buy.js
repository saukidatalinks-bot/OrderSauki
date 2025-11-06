const API_BASE = "/api";
const WHATSAPP_NUMBER = "2348164135836";

const alertBox = document.getElementById("buyAlert");
const productsGrid = document.getElementById("productsGrid");
const productsEmpty = document.getElementById("productsEmpty");
const stepCatalog = document.querySelector("[data-step='catalog']");
const stepPayment = document.querySelector("[data-step='payment']");
const stepOrder = document.querySelector("[data-step='order']");

const orderForm = document.getElementById("orderForm");
const nameInput = document.getElementById("customerName");
const phoneInput = document.getElementById("customerPhone");
const productInput = document.getElementById("selectedProduct");
const priceInput = document.getElementById("selectedPrice");
const notesInput = document.getElementById("additionalNotes");

const paymentElements = {
  productName: document.querySelector("[data-payment='product-name']"),
  productPrice: document.querySelector("[data-payment='product-price']"),
  bank: document.querySelector("[data-payment='bank']"),
  accountName: document.querySelector("[data-payment='account-name']"),
  accountNumber: document.querySelector("[data-payment='account-number']"),
};

const copyAccountButton = document.querySelector("[data-action='copy-account']");
const confirmPaymentButton = document.querySelector("[data-action='confirm-payment']");
const backToPaymentButton = document.querySelector("[data-action='back-to-payment']");

let selectedProduct = null;
let paymentConfig = null;

function setAlert(type, message) {
  if (!alertBox) return;
  alertBox.className = `alert alert-${type} show`;
  alertBox.textContent = message;
  if (type === "success") {
    setTimeout(() => {
      alertBox.className = "alert";
      alertBox.textContent = "";
    }, 4500);
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

async function fetchJSON(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const errorMessage = errorBody.message || "Request failed";
    throw new Error(errorMessage);
  }

  return response.json();
}

function toggleStep(stepName) {
  const steps = {
    catalog: stepCatalog,
    payment: stepPayment,
    order: stepOrder,
  };

  Object.entries(steps).forEach(([key, element]) => {
    if (!element) return;
    if (key === stepName) {
      element.classList.remove("hidden");
    } else {
      element.classList.add("hidden");
    }
  });
}

function renderProducts(products) {
  if (!productsGrid) return;

  productsGrid.innerHTML = "";

  if (!products || products.length === 0) {
    productsEmpty.hidden = false;
    productsEmpty.textContent = "No data bundles are available right now. Please check back soon.";
    return;
  }

  productsEmpty.hidden = true;

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="network">${product.network || ""}</div>
      <h4>${product.name}</h4>
      <div class="price">${formatCurrency(product.price)}</div>
      <p class="muted">${product.validity || "1 Month"} validity</p>
      <button class="btn btn-primary" type="button">Buy now</button>
    `;

    const button = card.querySelector("button");
    button.addEventListener("click", () => {
      selectedProduct = product;
      updatePaymentDetails();
      toggleStep("payment");
      setAlert("success", `${product.name} selected. Follow the payment steps to continue.`);
    });

    productsGrid.appendChild(card);
  });
}

function updatePaymentDetails() {
  if (!selectedProduct) return;
  if (paymentElements.productName) {
    paymentElements.productName.textContent = selectedProduct.name;
  }
  if (paymentElements.productPrice) {
    paymentElements.productPrice.textContent = formatCurrency(selectedProduct.price);
  }
  if (paymentElements.bank) {
    paymentElements.bank.textContent = paymentConfig?.bank || "Opay";
  }
  if (paymentElements.accountName) {
    paymentElements.accountName.textContent = paymentConfig?.accountName || "Abdullahi Adam Usman";
  }
  if (paymentElements.accountNumber) {
    paymentElements.accountNumber.textContent = paymentConfig?.accountNumber || "8164135836";
  }

  if (productInput) {
    productInput.value = selectedProduct.name;
  }
  if (priceInput) {
    priceInput.value = selectedProduct.price;
  }
}

async function initialisePage() {
  try {
    productsEmpty.hidden = false;
    productsEmpty.textContent = "Loading the latest data bundles...";
    const [products, payment] = await Promise.all([
      fetchJSON("/products"),
      fetchJSON("/payment"),
    ]);

    paymentConfig = payment;
    renderProducts(products);
  } catch (error) {
    console.error(error);
    setAlert("danger", error.message || "Unable to load bundles. Please refresh the page.");
    if (productsEmpty) {
      productsEmpty.hidden = false;
      productsEmpty.textContent = "We could not load bundles. Refresh or contact support.";
    }
  }
}

async function submitOrderCard(event) {
  event.preventDefault();

  if (!selectedProduct) {
    setAlert("danger", "Please select a data plan before submitting the order card.");
    toggleStep("catalog");
    return;
  }

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const notes = notesInput.value.trim();

  if (!name) {
    setAlert("danger", "Kindly enter the name that appears on your payment receipt.");
    nameInput.focus();
    return;
  }

  const phonePattern = /^0[789]\d{9}$/;
  if (!phonePattern.test(phone)) {
    setAlert("danger", "Enter a valid Nigerian 11-digit number starting with 07, 08, or 09.");
    phoneInput.focus();
    return;
  }

  try {
    const response = await fetchJSON("/orders", {
      method: "POST",
      body: JSON.stringify({
        name,
        phoneNumber: phone,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        price: selectedProduct.price,
      }),
    });

    setAlert("success", "Order card submitted. Redirecting you to WhatsApp...");

    const messageLines = [
      "Sauki Data Links - New Order",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Bundle: ${selectedProduct.name} (${formatCurrency(selectedProduct.price)})`,
      `Payment Reference: ${response?.order?.reference || "Pending"}`,
    ];

    if (notes) {
      messageLines.push(`Notes: ${notes}`);
    }

    messageLines.push("Please confirm payment and activate the data bundle. Thank you.");

    const whatsappMessage = encodeURIComponent(messageLines.join("\n"));
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

    setTimeout(() => {
      window.location.href = whatsappUrl;
    }, 800);
  } catch (error) {
    console.error(error);
    setAlert("danger", error.message || "We could not record your order. Please try again or contact support.");
  }
}

if (copyAccountButton) {
  copyAccountButton.addEventListener("click", async () => {
    const accountNumber = paymentElements.accountNumber?.textContent?.trim();
    if (!accountNumber) return;

    try {
      await navigator.clipboard.writeText(accountNumber);
      setAlert("success", "Account number copied. Proceed to your banking app to transfer.");
    } catch (error) {
      console.error(error);
      setAlert("danger", "Unable to copy automatically. Please copy the number manually.");
    }
  });
}

if (confirmPaymentButton) {
  confirmPaymentButton.addEventListener("click", () => {
    if (!selectedProduct) {
      setAlert("danger", "Select a plan to continue.");
      return;
    }
    toggleStep("order");
    setTimeout(() => {
      nameInput?.focus();
    }, 150);
  });
}

if (backToPaymentButton) {
  backToPaymentButton.addEventListener("click", () => {
    toggleStep("payment");
  });
}

if (orderForm) {
  orderForm.addEventListener("submit", submitOrderCard);
}

toggleStep("catalog");
initialisePage();

