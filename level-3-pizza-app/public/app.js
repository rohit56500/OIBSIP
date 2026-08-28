/**
 * PizzaNow — Frontend Interactive Application Engine
 * Handles Custom Pizza Builder (4-steps), Cart, Razorpay Test Checkout,
 * Real-Time Order Status Tracking, and JWT Authentication.
 */

// ─── Global State ─────────────────────────────────────────────────────────────
const state = {
  user: JSON.parse(localStorage.getItem('pizzanow_user')) || null,
  token: localStorage.getItem('pizzanow_token') || null,
  inventory: { bases: [], sauces: [], cheeses: [], vegetables: [] },
  signaturePizzas: [],
  builder: {
    base: null,
    sauce: null,
    cheese: null,
    veggies: []
  },
  currentStep: 1,
  cart: JSON.parse(localStorage.getItem('pizzanow_cart')) || [],
  activeOrder: null,
  pollingInterval: null
};

// ─── DOM References ───────────────────────────────────────────────────────────
const dom = {
  signatureGrid: document.getElementById('signature-pizzas-grid'),
  cartCountBadge: document.getElementById('cart-count-badge'),
  userNavArea: document.getElementById('user-nav-area'),
  // Builder DOM
  stepItems: document.querySelectorAll('.step-item'),
  stepPanels: document.querySelectorAll('.builder-step-panel'),
  optionsBases: document.getElementById('options-bases'),
  optionsSauces: document.getElementById('options-sauces'),
  optionsCheeses: document.getElementById('options-cheeses'),
  optionsVeggies: document.getElementById('options-veggies'),
  specBase: document.getElementById('spec-base'),
  specSauce: document.getElementById('spec-sauce'),
  specCheese: document.getElementById('spec-cheese'),
  specVeggies: document.getElementById('spec-veggies'),
  builderTotalAmount: document.getElementById('builder-total-amount'),
  btnAddCustomToCart: document.getElementById('btn-add-custom-to-cart'),
  // Cart & Checkout
  cartModal: document.getElementById('cart-modal'),
  cartItemsList: document.getElementById('cart-items-list'),
  subtotalAmount: document.getElementById('subtotal-amount'),
  taxAmount: document.getElementById('tax-amount'),
  deliveryAmount: document.getElementById('delivery-amount'),
  grandTotalAmount: document.getElementById('grand-total-amount'),
  deliveryAddressInput: document.getElementById('delivery-address-input'),
  btnRazorpayCheckout: document.getElementById('btn-razorpay-checkout'),
  // Order Tracking
  trackingSection: document.getElementById('order-tracking-section'),
  trackingOrderId: document.getElementById('tracking-order-id'),
  trackingCustomerName: document.getElementById('tracking-customer-name'),
  trackingEstimatedTime: document.getElementById('tracking-estimated-time'),
  trackingStepReceived: document.getElementById('step-received'),
  trackingStepKitchen: document.getElementById('step-kitchen'),
  trackingStepDelivery: document.getElementById('step-delivery'),
  trackingStepDelivered: document.getElementById('step-delivered'),
  trackingItemsSummary: document.getElementById('tracking-items-summary'),
  // Auth Modals
  authModal: document.getElementById('auth-modal'),
  loginTabBtn: document.getElementById('login-tab-btn'),
  registerTabBtn: document.getElementById('register-tab-btn'),
  forgotTabBtn: document.getElementById('forgot-tab-btn'),
  loginForm: document.getElementById('login-form'),
  registerForm: document.getElementById('register-form'),
  forgotForm: document.getElementById('forgot-form'),
  authAlert: document.getElementById('auth-alert')
};

// ─── 1. INITIALIZATION ────────────────────────────────────────────────────────
async function initApp() {
  renderAuthNav();
  updateCartBadge();
  await loadInventory();
  initBuilderDefaults();
  renderBuilder();

  // Check if there is an active order stored
  const savedOrderId = localStorage.getItem('pizzanow_active_order_id');
  if (savedOrderId && state.token) {
    pollOrderStatus(savedOrderId);
  }
}

// ─── 2. LOAD INVENTORY & MENU ─────────────────────────────────────────────────
async function loadInventory() {
  try {
    const res = await fetch('/api/inventory');
    const data = await res.json();
    if (data.success) {
      state.inventory = data.inventory;
      state.signaturePizzas = data.signaturePizzas;
      renderSignaturePizzas();
      renderBuilderOptions();
    }
  } catch (err) {
    console.error('Error fetching inventory:', err);
  }
}

// ─── 3. RENDER SIGNATURE PIZZAS ───────────────────────────────────────────────
function renderSignaturePizzas() {
  if (!dom.signatureGrid) return;
  dom.signatureGrid.innerHTML = state.signaturePizzas.map(pizza => `
    <article class="pizza-card">
      <span class="pizza-badge">${pizza.badge}</span>
      <div class="pizza-icon-large">${pizza.image}</div>
      <h3 class="pizza-name">${pizza.name}</h3>
      <p class="pizza-desc">${pizza.description}</p>
      <div class="pizza-ingredients-pills">
        <span class="ing-pill">🌾 ${pizza.base}</span>
        <span class="ing-pill">🍅 ${pizza.sauce}</span>
        <span class="ing-pill">🧀 ${pizza.cheese}</span>
        ${pizza.veggies.map(v => `<span class="ing-pill">🥦 ${v}</span>`).join('')}
      </div>
      <div class="pizza-card-footer">
        <div class="pizza-price">₹${pizza.price}</div>
        <button class="btn-primary" onclick="addSignatureToCart('${pizza.id}')">
          <span>+ Add to Cart</span>
        </button>
      </div>
    </article>
  `).join('');
}

// ─── 4. CUSTOM PIZZA BUILDER LOGIC ────────────────────────────────────────────
function initBuilderDefaults() {
  if (state.inventory.bases.length && !state.builder.base) {
    const availableBase = state.inventory.bases.find(b => b.stock > 0) || state.inventory.bases[0];
    state.builder.base = availableBase;
  }
  if (state.inventory.sauces.length && !state.builder.sauce) {
    const availableSauce = state.inventory.sauces.find(s => s.stock > 0) || state.inventory.sauces[0];
    state.builder.sauce = availableSauce;
  }
  if (state.inventory.cheeses.length && !state.builder.cheese) {
    const availableCheese = state.inventory.cheeses.find(c => c.stock > 0) || state.inventory.cheeses[0];
    state.builder.cheese = availableCheese;
  }
  if (state.inventory.vegetables.length && !state.builder.veggies.length) {
    state.builder.veggies = [state.inventory.vegetables[0], state.inventory.vegetables[1]];
  }
}

function renderBuilderOptions() {
  // Render Bases (Step 1)
  if (dom.optionsBases) {
    dom.optionsBases.innerHTML = state.inventory.bases.map(b => `
      <div class="option-card ${state.builder.base?.id === b.id ? 'selected' : ''} ${b.stock <= 0 ? 'out-of-stock' : ''}"
           onclick="selectBuilderItem('base', '${b.id}')">
        <div>
          <div class="option-name">${b.name}</div>
          <div class="option-stock-indicator ${b.stock <= b.threshold ? 'low' : ''}">
            ${b.stock > 0 ? `● ${b.stock} left in stock` : 'Out of stock'}
          </div>
        </div>
        <div class="option-price">+ ₹${b.price}</div>
      </div>
    `).join('');
  }

  // Render Sauces (Step 2)
  if (dom.optionsSauces) {
    dom.optionsSauces.innerHTML = state.inventory.sauces.map(s => `
      <div class="option-card ${state.builder.sauce?.id === s.id ? 'selected' : ''} ${s.stock <= 0 ? 'out-of-stock' : ''}"
           onclick="selectBuilderItem('sauce', '${s.id}')">
        <div>
          <div class="option-name">${s.name}</div>
          <div class="option-stock-indicator ${s.stock <= s.threshold ? 'low' : ''}">
            ${s.stock > 0 ? `● ${s.stock} in stock` : 'Out of stock'}
          </div>
        </div>
        <div class="option-price">+ ₹${s.price}</div>
      </div>
    `).join('');
  }

  // Render Cheeses (Step 3)
  if (dom.optionsCheeses) {
    dom.optionsCheeses.innerHTML = state.inventory.cheeses.map(c => `
      <div class="option-card ${state.builder.cheese?.id === c.id ? 'selected' : ''} ${c.stock <= 0 ? 'out-of-stock' : ''}"
           onclick="selectBuilderItem('cheese', '${c.id}')">
        <div>
          <div class="option-name">${c.name}</div>
          <div class="option-stock-indicator ${c.stock <= c.threshold ? 'low' : ''}">
            ${c.stock > 0 ? `● ${c.stock} in stock` : 'Out of stock'}
          </div>
        </div>
        <div class="option-price">+ ₹${c.price}</div>
      </div>
    `).join('');
  }

  // Render Vegetables (Step 4 - Multi-select)
  if (dom.optionsVeggies) {
    dom.optionsVeggies.innerHTML = state.inventory.vegetables.map(v => {
      const isSelected = state.builder.veggies.some(item => item.id === v.id);
      return `
        <div class="option-card ${isSelected ? 'selected' : ''} ${v.stock <= 0 ? 'out-of-stock' : ''}"
             onclick="toggleBuilderVeggie('${v.id}')">
          <div>
            <div class="option-name">${v.name}</div>
            <div class="option-stock-indicator ${v.stock <= v.threshold ? 'low' : ''}">
              ${v.stock > 0 ? `● ${v.stock} in stock` : 'Out of stock'}
            </div>
          </div>
          <div class="option-price">+ ₹${v.price}</div>
        </div>
      `;
    }).join('');
  }
}

function selectBuilderItem(category, itemId) {
  const item = state.inventory[category === 'base' ? 'bases' : category === 'sauce' ? 'sauces' : 'cheeses'].find(i => i.id === itemId);
  if (item && item.stock > 0) {
    state.builder[category] = item;
    renderBuilder();
  }
}

function toggleBuilderVeggie(veggieId) {
  const v = state.inventory.vegetables.find(i => i.id === veggieId);
  if (!v || v.stock <= 0) return;

  const existsIndex = state.builder.veggies.findIndex(item => item.id === veggieId);
  if (existsIndex > -1) {
    state.builder.veggies.splice(existsIndex, 1);
  } else {
    state.builder.veggies.push(v);
  }
  renderBuilder();
}

function calculateBuilderTotal() {
  const basePrice = state.builder.base?.price || 0;
  const saucePrice = state.builder.sauce?.price || 0;
  const cheesePrice = state.builder.cheese?.price || 0;
  const veggiesPrice = state.builder.veggies.reduce((acc, curr) => acc + curr.price, 0);
  return basePrice + saucePrice + cheesePrice + veggiesPrice;
}

function renderBuilder() {
  renderBuilderOptions();

  // Update Summary specs
  if (dom.specBase) dom.specBase.textContent = state.builder.base?.name || 'Not chosen';
  if (dom.specSauce) dom.specSauce.textContent = state.builder.sauce?.name || 'Not chosen';
  if (dom.specCheese) dom.specCheese.textContent = state.builder.cheese?.name || 'Not chosen';
  if (dom.specVeggies) {
    dom.specVeggies.textContent = state.builder.veggies.length > 0
      ? state.builder.veggies.map(v => v.name).join(', ')
      : 'None selected';
  }

  const total = calculateBuilderTotal();
  if (dom.builderTotalAmount) dom.builderTotalAmount.textContent = `₹${total}`;
}

function setBuilderStep(step) {
  state.currentStep = step;
  dom.stepItems.forEach(item => {
    const s = parseInt(item.dataset.step);
    item.classList.toggle('active', s === step);
    item.classList.toggle('completed', s < step);
  });
  dom.stepPanels.forEach(panel => {
    const s = parseInt(panel.dataset.step);
    panel.classList.toggle('active', s === step);
  });
}

// ─── 5. CART & CHECKOUT ───────────────────────────────────────────────────────
function addSignatureToCart(pizzaId) {
  const pizza = state.signaturePizzas.find(p => p.id === pizzaId);
  if (!pizza) return;

  state.cart.push({
    id: 'cart_' + Date.now() + Math.random().toString(36).substr(2, 4),
    name: pizza.name,
    type: 'signature',
    base: pizza.base,
    sauce: pizza.sauce,
    cheese: pizza.cheese,
    veggies: pizza.veggies,
    price: pizza.price,
    quantity: 1
  });

  saveCart();
  updateCartBadge();
  openCartModal();
}

function addCustomPizzaToCart() {
  if (!state.builder.base || !state.builder.sauce || !state.builder.cheese) {
    alert('Please choose a Base, Sauce, and Cheese before adding to cart!');
    return;
  }

  const price = calculateBuilderTotal();
  state.cart.push({
    id: 'cart_' + Date.now() + Math.random().toString(36).substr(2, 4),
    name: `Custom Artisan Pizza (${state.builder.base.name})`,
    type: 'custom',
    base: state.builder.base.name,
    sauce: state.builder.sauce.name,
    cheese: state.builder.cheese.name,
    veggies: state.builder.veggies.map(v => v.name),
    price,
    quantity: 1
  });

  saveCart();
  updateCartBadge();
  openCartModal();
}

function removeCartItem(cartItemId) {
  state.cart = state.cart.filter(i => i.id !== cartItemId);
  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function saveCart() {
  localStorage.setItem('pizzanow_cart', JSON.stringify(state.cart));
}

function updateCartBadge() {
  if (dom.cartCountBadge) {
    dom.cartCountBadge.textContent = state.cart.length;
  }
}

function openCartModal() {
  renderCartDrawer();
  dom.cartModal.classList.add('open');
}

function closeCartModal() {
  dom.cartModal.classList.remove('open');
}

function renderCartDrawer() {
  if (!dom.cartItemsList) return;

  if (state.cart.length === 0) {
    dom.cartItemsList.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: #94a3b8;">
        <p style="font-size: 2.5rem; margin-bottom: 0.5rem;">🛒</p>
        <p>Your cart is empty! Add signature or custom pizzas.</p>
      </div>
    `;
    dom.subtotalAmount.textContent = '₹0';
    dom.taxAmount.textContent = '₹0';
    dom.grandTotalAmount.textContent = '₹0';
    dom.btnRazorpayCheckout.disabled = true;
    return;
  }

  dom.btnRazorpayCheckout.disabled = false;
  dom.cartItemsList.innerHTML = state.cart.map(item => `
    <div class="cart-item-row">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>${item.base} • ${item.cheese} ${item.veggies?.length ? '• ' + item.veggies.join(', ') : ''}</p>
      </div>
      <div class="cart-item-price-col">
        <strong style="color: #f43f5e;">₹${item.price}</strong>
        <button class="btn-remove-item" onclick="removeCartItem('${item.id}')" title="Remove">✕</button>
      </div>
    </div>
  `).join('');

  const subtotal = state.cart.reduce((acc, curr) => acc + curr.price, 0);
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const delivery = 40;
  const total = Math.round((subtotal + tax + delivery) * 100) / 100;

  dom.subtotalAmount.textContent = `₹${subtotal}`;
  dom.taxAmount.textContent = `₹${tax}`;
  dom.deliveryAmount.textContent = `₹${delivery}`;
  dom.grandTotalAmount.textContent = `₹${total}`;
}

// ─── 6. RAZORPAY TEST MODE CHECKOUT ───────────────────────────────────────────
async function proceedToRazorpayCheckout() {
  if (!state.token) {
    openAuthModal('login');
    showAuthAlert('error', 'Please log in or register before checking out.');
    return;
  }

  const address = dom.deliveryAddressInput.value.trim();
  if (!address) {
    dom.deliveryAddressInput.focus();
    alert('Please provide your Delivery Address before placing the order.');
    return;
  }

  dom.btnRazorpayCheckout.disabled = true;
  dom.btnRazorpayCheckout.innerHTML = 'Connecting Gateway… 💳';

  try {
    // 1. Create Razorpay Order on Backend
    const createRes = await fetch('/api/orders/create-razorpay-order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.token}`
      },
      body: JSON.stringify({
        items: state.cart,
        deliveryAddress: address
      })
    });

    const createData = await createRes.json();
    if (!createData.success) {
      alert('Order Error: ' + createData.message);
      dom.btnRazorpayCheckout.disabled = false;
      dom.btnRazorpayCheckout.textContent = 'Pay with Razorpay (Test Mode)';
      return;
    }

    // 2. Open Razorpay Checkout (Simulated Test Modal with one-click success)
    simulateRazorpayPaymentModal(createData.order, async (paymentResult) => {
      // 3. Verify Payment & Place Order (decrements stock)
      const placeRes = await fetch('/api/orders/verify-and-place', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${state.token}`
        },
        body: JSON.stringify({
          razorpayOrderId: createData.order.id,
          razorpayPaymentId: paymentResult.paymentId,
          items: state.cart,
          deliveryAddress: address
        })
      });

      const placeData = await placeRes.json();
      if (placeData.success) {
        // Clear Cart
        state.cart = [];
        saveCart();
        updateCartBadge();
        closeCartModal();
        dom.btnRazorpayCheckout.disabled = false;
        dom.btnRazorpayCheckout.textContent = 'Pay with Razorpay (Test Mode)';

        // Start Live Tracking for this order
        localStorage.setItem('pizzanow_active_order_id', placeData.order.id);
        pollOrderStatus(placeData.order.id);

        // Reload inventory to show decremented stock counts in builder
        await loadInventory();

        // Scroll to tracking section
        dom.trackingSection.scrollIntoView({ behavior: 'smooth' });
      } else {
        alert('Order placement failed: ' + placeData.message);
        dom.btnRazorpayCheckout.disabled = false;
        dom.btnRazorpayCheckout.textContent = 'Pay with Razorpay (Test Mode)';
      }
    });

  } catch (err) {
    console.error('Checkout error:', err);
    alert('Payment checkout error. Please try again.');
    dom.btnRazorpayCheckout.disabled = false;
    dom.btnRazorpayCheckout.textContent = 'Pay with Razorpay (Test Mode)';
  }
}

// Simulated Razorpay Gateway Interface
function simulateRazorpayPaymentModal(orderData, onSuccess) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay open';
  modal.style.zIndex = '9999';
  modal.innerHTML = `
    <div class="modal-content" style="max-width: 440px; border-top: 4px solid #0284c7;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.25rem;">
        <div style="font-weight:900; font-size:1.25rem; color:#38bdf8;">Razorpay <span style="font-size:0.75rem; background:#0369a1; color:white; padding:2px 6px; border-radius:4px;">TEST MODE</span></div>
        <div style="font-weight:700; font-size:1.2rem; color:white;">₹${orderData.summary.totalAmount}</div>
      </div>
      <p style="font-size:0.85rem; color:#94a3b8; margin-bottom:1.5rem;">
        Complete payment for Order <code>${orderData.id}</code> using Razorpay Test Sandbox.
      </p>
      <div style="background:#1e293b; padding:12px; border-radius:8px; font-size:0.8rem; margin-bottom:1.5rem;">
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>Merchant:</span> <strong>PizzaNow Kitchens</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>Payment Method:</span> <strong>UPI / Netbanking / Card</strong></div>
      </div>
      <div style="display:flex; gap:10px;">
        <button id="rzp-btn-success" class="btn-primary" style="flex:1; justify-content:center; background:#10b981;">
          ✓ Simulate Success (Pay ₹${orderData.summary.totalAmount})
        </button>
        <button id="rzp-btn-cancel" class="btn-secondary" style="padding:0.6rem 1rem;">
          Cancel
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('#rzp-btn-success').addEventListener('click', () => {
    modal.remove();
    onSuccess({
      orderId: orderData.id,
      paymentId: 'pay_rzp_test_' + Math.random().toString(36).substr(2, 9)
    });
  });

  modal.querySelector('#rzp-btn-cancel').addEventListener('click', () => {
    modal.remove();
    dom.btnRazorpayCheckout.disabled = false;
    dom.btnRazorpayCheckout.textContent = 'Pay with Razorpay (Test Mode)';
  });
}

// ─── 7. REAL-TIME ORDER TRACKING (POLLING & LIVE PROGRESS) ────────────────────
function pollOrderStatus(orderId) {
  if (state.pollingInterval) clearInterval(state.pollingInterval);

  // Immediate first fetch
  fetchOrderStatus(orderId);

  // Poll every 3 seconds for real-time kitchen and delivery updates
  state.pollingInterval = setInterval(() => {
    fetchOrderStatus(orderId);
  }, 3000);
}

async function fetchOrderStatus(orderId) {
  if (!state.token) return;
  try {
    const res = await fetch(`/api/orders/${orderId}`, {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();
    if (data.success && data.order) {
      renderLiveTracker(data.order);
    }
  } catch (e) {
    console.error('Polling error:', e);
  }
}

function renderLiveTracker(order) {
  if (!dom.trackingSection) return;
  dom.trackingSection.style.display = 'block';

  dom.trackingOrderId.textContent = `#${order.id}`;
  dom.trackingCustomerName.textContent = order.customerName;

  // Render items in tracking
  dom.trackingItemsSummary.innerHTML = order.items.map(i => `
    <div style="font-size:0.85rem; color:#cbd5e1; margin-bottom:4px;">
      • <strong>${i.name}</strong> (${i.base || ''}) x ${i.quantity || 1}
    </div>
  `).join('');

  // Status mapping:
  // 1: Order Received
  // 2: In Kitchen
  // 3: Sent to Delivery
  // 4: Delivered
  const statusLevels = {
    'Order Received': 1,
    'In Kitchen': 2,
    'Sent to Delivery': 3,
    'Delivered': 4
  };

  const currentLevel = statusLevels[order.status] || 1;

  // Step 1: Received
  dom.trackingStepReceived.classList.toggle('completed', currentLevel > 1);
  dom.trackingStepReceived.classList.toggle('active', currentLevel === 1);

  // Step 2: In Kitchen
  dom.trackingStepKitchen.classList.toggle('completed', currentLevel > 2);
  dom.trackingStepKitchen.classList.toggle('active', currentLevel === 2);

  // Step 3: Sent to Delivery
  dom.trackingStepDelivery.classList.toggle('completed', currentLevel > 3);
  dom.trackingStepDelivery.classList.toggle('active', currentLevel === 3);

  // Step 4: Delivered
  dom.trackingStepDelivered.classList.toggle('completed', currentLevel === 4);
  dom.trackingStepDelivered.classList.toggle('active', currentLevel === 4);

  // Estimated delivery
  if (currentLevel === 4) {
    dom.trackingEstimatedTime.textContent = 'Delivered! Enjoy your meal 🍕';
    dom.trackingEstimatedTime.style.color = '#10b981';
  } else if (currentLevel === 3) {
    dom.trackingEstimatedTime.textContent = 'Rider is on the way • Est. 10 mins 🛵';
    dom.trackingEstimatedTime.style.color = '#38bdf8';
  } else if (currentLevel === 2) {
    dom.trackingEstimatedTime.textContent = 'Baking fresh in woodfire oven • Est. 20 mins 👨‍🍳';
    dom.trackingEstimatedTime.style.color = '#f59e0b';
  } else {
    dom.trackingEstimatedTime.textContent = 'Order confirmed & sent to kitchen • Est. 30 mins ⏳';
    dom.trackingEstimatedTime.style.color = '#f43f5e';
  }
}

// ─── 8. AUTHENTICATION & USER MANAGEMENT ──────────────────────────────────────
function renderAuthNav() {
  if (!dom.userNavArea) return;
  if (state.user && state.token) {
    dom.userNavArea.innerHTML = `
      <div class="user-profile-badge">
        <span>👤</span>
        <strong>${state.user.name}</strong>
      </div>
      <button class="btn-secondary" onclick="logoutUser()" style="padding:0.4rem 0.8rem; font-size:0.8rem;">Log Out</button>
    `;
  } else {
    dom.userNavArea.innerHTML = `
      <button class="btn-secondary" onclick="openAuthModal('login')">Log In</button>
      <button class="btn-primary" onclick="openAuthModal('register')">Register</button>
    `;
  }
}

function openAuthModal(tab = 'login') {
  dom.authModal.classList.add('open');
  switchAuthTab(tab);
}

function closeAuthModal() {
  dom.authModal.classList.remove('open');
  hideAuthAlert();
}

function switchAuthTab(tab) {
  dom.loginTabBtn.classList.toggle('active', tab === 'login');
  dom.registerTabBtn.classList.toggle('active', tab === 'register');
  dom.forgotTabBtn.classList.toggle('active', tab === 'forgot');

  dom.loginForm.style.display = tab === 'login' ? 'block' : 'none';
  dom.registerForm.style.display = tab === 'register' ? 'block' : 'none';
  dom.forgotForm.style.display = tab === 'forgot' ? 'block' : 'none';
  hideAuthAlert();
}

function showAuthAlert(type, message) {
  dom.authAlert.className = `form-alert ${type}`;
  dom.authAlert.textContent = message;
}

function hideAuthAlert() {
  dom.authAlert.className = 'form-alert';
  dom.authAlert.textContent = '';
}

// Form Handlers
dom.loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success) {
      state.user = data.user;
      state.token = data.token;
      localStorage.setItem('pizzanow_user', JSON.stringify(data.user));
      localStorage.setItem('pizzanow_token', data.token);
      renderAuthNav();
      closeAuthModal();
    } else {
      showAuthAlert('error', data.message);
    }
  } catch (err) {
    showAuthAlert('error', 'Login server error. Please try again.');
  }
});

dom.registerForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('reg-name').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (data.success) {
      showAuthAlert('success', 'Registration successful! Please check your email for the verification link (or use the link sent in test mode).');
      if (data.verificationToken) {
        setTimeout(() => {
          window.location.href = `/verify.html?token=${data.verificationToken}`;
        }, 2000);
      }
    } else {
      showAuthAlert('error', data.message);
    }
  } catch (err) {
    showAuthAlert('error', 'Registration error. Please try again.');
  }
});

dom.forgotForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('forgot-email').value;

  try {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    if (data.success) {
      showAuthAlert('success', data.message);
      if (data.resetToken) {
        setTimeout(() => {
          window.location.href = `/reset-password.html?token=${data.resetToken}`;
        }, 1500);
      }
    } else {
      showAuthAlert('error', data.message);
    }
  } catch (err) {
    showAuthAlert('error', 'Failed to request password reset.');
  }
});

function logoutUser() {
  state.user = null;
  state.token = null;
  localStorage.removeItem('pizzanow_user');
  localStorage.removeItem('pizzanow_token');
  localStorage.removeItem('pizzanow_active_order_id');
  if (state.pollingInterval) clearInterval(state.pollingInterval);
  if (dom.trackingSection) dom.trackingSection.style.display = 'none';
  renderAuthNav();
}

// ─── Initialize on DOM Ready ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', initApp);
