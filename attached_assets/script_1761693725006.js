// Global state
let selectedBundleData = null;
let orderFormData = null;
const APP_VERSION = '12.0';

// Data plans - UPDATED: Removed Airtel 1GB and 2GB
const dataPlans = [
    { id: 1, capacity: '1GB', price: 500, validity: 30, network: 'MTN' },
    { id: 2, capacity: '2GB', price: 1000, validity: 30, network: 'MTN', popular: true },
    { id: 3, capacity: '5GB', price: 2000, validity: 30, network: 'MTN' },
    { id: 4, capacity: '10GB', price: 4000, validity: 30, network: 'MTN', bestValue: true },
    { id: 5, capacity: '5GB', price: 2000, validity: 30, network: 'Airtel' },
    { id: 6, capacity: '10GB', price: 4000, validity: 30, network: 'Airtel', bestValue: true },
];

// Loading screen
window.addEventListener('load', function() {
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.classList.add('hidden');
        showNotification('Welcome to SAUKI DATA v12.0! 🎉', 'Enhanced mobile experience with instant confirmation', 'success');
    }, 2000);
    
    loadProducts();
});

// Load products
function loadProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = dataPlans.map((plan, index) => `
        <div class="product-card ${plan.popular ? 'popular' : ''} ${plan.bestValue ? 'best-value' : ''}" 
             onclick="selectBundle(${plan.id}, '${plan.capacity}', ${plan.price}, '${plan.network}', ${plan.validity})"
             style="animation-delay: ${index * 0.1}s"
             data-testid="card-product-${plan.id}">
            ${plan.popular ? '<div class="badge-popular">Most Popular</div>' : ''}
            ${plan.bestValue ? '<div class="badge-popular">Best Value</div>' : ''}
            <div class="card-header">
                <div class="network-badge">${plan.network}</div>
                <h3 class="bundle-size">${plan.capacity}</h3>
                <p class="bundle-price">₦${plan.price.toLocaleString()}</p>
                <p class="bundle-validity">${plan.validity} days</p>
            </div>
            <div class="card-content">
                ${getFeatures(plan.capacity)}
            </div>
            <button class="btn-outline" data-testid="button-select-${plan.id}">Select Plan →</button>
        </div>
    `).join('');
}

function getFeatures(capacity) {
    const features = {
        '1GB': ['✓ Perfect for light browsing', '✓ Social media', '✓ Email & messaging'],
        '2GB': ['✓ Ideal for daily use', '✓ Video streaming', '✓ Music downloads'],
        '5GB': ['✓ Heavy browsing', '✓ HD video streaming', '✓ Large downloads'],
        '10GB': ['✓ Unlimited browsing', '✓ 4K streaming', '✓ Work from home ready']
    };
    return (features[capacity] || []).map(f => `<div class="feature">${f}</div>`).join('');
}

// Smooth scroll to top
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Notification system
function showNotification(title, message, type = 'info') {
    const toast = document.getElementById('notification-toast');
    const titleEl = toast.querySelector('.notification-title');
    const messageEl = toast.querySelector('.notification-message');
    const iconEl = toast.querySelector('.notification-icon');
    
    titleEl.textContent = title;
    messageEl.textContent = message;
    toast.className = 'notification-toast ' + type;
    
    if (type === 'success') iconEl.textContent = '✓';
    else if (type === 'info') iconEl.textContent = 'ℹ️';
    else if (type === 'warning') iconEl.textContent = '⚠️';
    
    toast.classList.add('show');
    setTimeout(() => closeNotification(), 4000);
}

function closeNotification() {
    document.getElementById('notification-toast').classList.remove('show');
}

// Help function
function showHelp() {
    showNotification('Need Help? 💬', 'Contact us on WhatsApp for instant support!', 'info');
    setTimeout(() => {
        window.open('https://wa.me/2348164135836?text=Hi, I need help with SAUKI DATA', '_blank');
    }, 1500);
}

// Navigation functions
function goToProducts() {
    hideAllScreens();
    document.getElementById('products-screen').classList.add('active');
    scrollToTop();
    showNotification('Choose Your Plan', 'Select the perfect data bundle for you', 'info');
}

function goToPayment() {
    hideAllScreens();
    document.getElementById('payment-screen').classList.add('active');
    scrollToTop();
    showNotification('Payment Guide', 'Follow the steps to complete your purchase', 'info');
}

function proceedToForm() {
    hideAllScreens();
    document.getElementById('form-screen').classList.add('active');
    scrollToTop();
    showNotification('Almost Done!', 'Fill in your details to receive your data', 'success');
}

function goToWelcome() {
    hideAllScreens();
    document.getElementById('welcome-screen').classList.add('active');
    scrollToTop();
}

function goBackToForm() {
    hideAllScreens();
    document.getElementById('form-screen').classList.add('active');
    scrollToTop();
    
    // Restore form data if available
    if (orderFormData) {
        document.getElementById('customerName').value = orderFormData.customerName;
        document.getElementById('phoneNumber').value = orderFormData.phoneNumber;
    }
}

function hideAllScreens() {
    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
}

// Bundle selection
function selectBundle(id, capacity, price, network, validity) {
    selectedBundleData = { id, capacity, price, network, validity };
    
    // Update payment screen
    document.getElementById('paymentPlanDetails').innerHTML = `
        <div class="plan-name">${network} ${capacity}</div>
        <div class="plan-amount">₦${price.toLocaleString()}</div>
    `;
    document.getElementById('paymentAmount').textContent = `₦${price.toLocaleString()}`;
    
    // Update form
    document.getElementById('selectedBundle').textContent = `${network} ${capacity} - ₦${price.toLocaleString()}`;
    
    showNotification(`${capacity} Selected! 🎯`, `Total: ₦${price.toLocaleString()}`, 'success');
    setTimeout(() => goToPayment(), 800);
}

// Copy account number
function copyAccountNumber() {
    const accountNumber = '8164135836';
    const copyBtn = document.querySelector('.copy-btn');
    const copyIcon = document.getElementById('copyIcon');
    const copyText = document.getElementById('copyText');
    
    // Modern clipboard API with fallback
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(accountNumber).then(() => {
            handleCopySuccess(copyBtn, copyIcon, copyText);
        }).catch(() => {
            fallbackCopy(accountNumber, copyBtn, copyIcon, copyText);
        });
    } else {
        fallbackCopy(accountNumber, copyBtn, copyIcon, copyText);
    }
}

function handleCopySuccess(copyBtn, copyIcon, copyText) {
    copyBtn.classList.add('copied');
    copyIcon.textContent = '✓';
    copyText.textContent = 'Copied!';
    showNotification('Account Number Copied! 📋', 'You can now paste it in your banking app', 'success');
    
    setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyIcon.textContent = '📋';
        copyText.textContent = 'Copy';
    }, 2000);
}

function fallbackCopy(text, copyBtn, copyIcon, copyText) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
        document.execCommand('copy');
        handleCopySuccess(copyBtn, copyIcon, copyText);
    } catch (err) {
        showNotification('Copy Failed', 'Please copy manually: 8164135836', 'warning');
    }
    
    document.body.removeChild(textArea);
}

// Form submission - NEW: Goes to confirmation screen instead of success
function submitOrder(event) {
    event.preventDefault();
    
    if (!selectedBundleData) {
        showNotification('Oops!', 'Please select a data bundle first', 'warning');
        goToProducts();
        return;
    }
    
    const customerName = document.getElementById('customerName').value.trim();
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    
    if (phoneNumber.length !== 11 || !/^[0-9]+$/.test(phoneNumber)) {
        showNotification('Invalid Phone Number', 'Please enter a valid 11-digit phone number', 'warning');
        return;
    }
    
    // Store order data - network comes from selected bundle
    orderFormData = {
        customerName,
        phoneNumber,
        network: selectedBundleData.network,
        planCapacity: selectedBundleData.capacity,
        amount: selectedBundleData.price
    };
    
    // Show confirmation screen
    displayConfirmationScreen();
}

// NEW: Display confirmation screen with order details
function displayConfirmationScreen() {
    hideAllScreens();
    document.getElementById('confirmation-screen').classList.add('active');
    scrollToTop();
    
    // Display order details in confirmation card
    document.getElementById('confirmationOrderDetails').innerHTML = `
        <div class="order-detail-row">
            <span class="order-detail-label">Name on Receipt</span>
            <span class="order-detail-value" data-testid="text-confirm-name">${orderFormData.customerName}</span>
        </div>
        <div class="order-detail-row">
            <span class="order-detail-label">Phone Number</span>
            <span class="order-detail-value" data-testid="text-confirm-phone">${orderFormData.phoneNumber}</span>
        </div>
        <div class="order-detail-row">
            <span class="order-detail-label">Network Provider</span>
            <span class="order-detail-value" data-testid="text-confirm-network">${orderFormData.network}</span>
        </div>
        <div class="order-detail-row">
            <span class="order-detail-label">Data Plan</span>
            <span class="order-detail-value" data-testid="text-confirm-plan">${orderFormData.network} ${orderFormData.planCapacity}</span>
        </div>
    `;
    
    document.getElementById('confirmationTotalAmount').textContent = `₦${orderFormData.amount.toLocaleString()}`;
    
    showNotification('Review Your Order', 'Please confirm your details before submitting', 'info');
}

// NEW: Confirm and redirect to WhatsApp immediately (no countdown)
function confirmAndRedirect() {
    if (!orderFormData) {
        showNotification('Error', 'Order data not found', 'warning');
        return;
    }
    
    const message = `Hello Sauki Data Link, I'd like to buy data.

*My Order Details:*

*Name on Receipt:* ${orderFormData.customerName}
*Phone Number:* ${orderFormData.phoneNumber}
*Product:* ${orderFormData.planCapacity}
*Network:* ${orderFormData.network}
*Amount Paid:* ₦${orderFormData.amount.toLocaleString()}

Thank You.`;
    
    const whatsappUrl = `https://wa.me/2348164135836?text=${encodeURIComponent(message)}`;
    
    // IMMEDIATE redirect to WhatsApp - NO DELAY
    window.open(whatsappUrl, '_blank');
    
    // Show success notification
    showNotification('Order Confirmed! ✓', 'Redirected to WhatsApp successfully', 'success');
    
    // Clean up form data and return to home
    setTimeout(() => {
        document.getElementById('order-form').reset();
        selectedBundleData = null;
        orderFormData = null;
        goToWelcome();
    }, 1500);
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    goToWelcome();
    console.log(`%c✨ SAUKI DATA v${APP_VERSION} ✨`, 'background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; padding: 10px 20px; border-radius: 10px; font-size: 16px; font-weight: bold;');
    console.log('%cMobile-optimized with instant confirmation flow', 'color: #3b82f6; font-size: 12px;');
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'h' || e.key === 'H') {
        if (!e.target.matches('input, textarea, select')) showHelp();
    }
    if (e.key === 'Escape') closeNotification();
});

// Prevent zoom on input focus for mobile (optional enhancement)
document.addEventListener('touchstart', function() {}, { passive: true });

// Service Worker Registration (optional for PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}

// Handle network status
window.addEventListener('online', () => {
    showNotification('Back Online! 🌐', 'Internet connection restored', 'success');
});

window.addEventListener('offline', () => {
    showNotification('No Internet ⚠️', 'Please check your connection', 'warning');
});

// Performance optimization: Preload critical resources
function preloadResources() {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = 'https://wa.me';
    document.head.appendChild(link);
}

// Call preload on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', preloadResources);
} else {
    preloadResources();
}
