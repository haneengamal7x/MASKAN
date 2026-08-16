// إدارة السلة (Cart Logic)
let cart = JSON.parse(localStorage.getItem('maskan_cart')) || [];

function saveCart() {
    localStorage.setItem('maskan_cart', JSON.stringify(cart));
    updateCartUI();
}

function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price: parseFloat(price), qty: 1 });
    }
    saveCart();
    toggleCart(true); // فتح السلة تلقائياً عند الإضافة
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
}

function updateQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
}

function updateCartUI() {
    const cartCountBtns = document.querySelectorAll('.cart-count');
    const cartTotalItems = document.getElementById('cartTotalItems');
    const cartBody = document.querySelector('.cart-body');
    const totalPriceEl = document.querySelector('.total-price');

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    cartCountBtns.forEach(el => el.textContent = totalQty);
    if (cartTotalItems) cartTotalItems.textContent = totalQty;
    if (totalPriceEl) totalPriceEl.textContent = `$${totalPrice.toFixed(2)}`;

    if (!cartBody) return;

    if (cart.length === 0) {
        cartBody.innerHTML = `<p class="empty-cart-msg">السلة فارغة حالياً</p>`;
    } else {
        cartBody.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>$${(item.price * item.qty).toFixed(2)}</p>
                </div>
                <div class="cart-item-actions">
                    <button onclick="updateQty(${index}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button onclick="updateQty(${index}, 1)">+</button>
                    <i class='bx bx-trash remove-item-btn' onclick="removeFromCart(${index})"></i>
                </div>
            </div>
        `).join('');
    }
}

// عناصر واجهة المستخدم والتنقل
const openLogin = document.getElementById('openLogin');
const closeLogin = document.getElementById('closeLogin');
const loginModal = document.getElementById('loginModal');

const openCart = document.getElementById('openCart');
const closeCart = document.getElementById('closeCart');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');

const loginView = document.getElementById('loginView');
const registerView = document.getElementById('registerView');
const goToRegister = document.getElementById('goToRegister');
const goToLogin = document.getElementById('goToLogin');

const toggleCart = (show) => {
    if (cartDrawer && cartOverlay) {
        cartDrawer.classList.toggle('active', show);
        cartOverlay.classList.toggle('active', show);
    }
};

if(openCart) openCart.addEventListener('click', () => toggleCart(true));
if(closeCart) closeCart.addEventListener('click', () => toggleCart(false));
if(cartOverlay) cartOverlay.addEventListener('click', () => toggleCart(false));

if(openLogin) {
    openLogin.addEventListener('click', () => {
        loginModal.classList.add('active');
        showLoginView();
    });
}
if(closeLogin) closeLogin.addEventListener('click', () => loginModal.classList.remove('active'));

function showRegisterView() {
    loginView.style.display = 'none';
    registerView.style.display = 'block';
}

function showLoginView() {
    registerView.style.display = 'none';
    loginView.style.display = 'block';
}

if(goToRegister) goToRegister.addEventListener('click', (e) => { e.preventDefault(); showRegisterView(); });
if(goToLogin) goToLogin.addEventListener('click', (e) => { e.preventDefault(); showLoginView(); });

function handleAuthSuccess(userName) {
    localStorage.setItem('maskan_user', userName);
    location.reload();
}

function logout() {
    localStorage.removeItem('maskan_user');
    location.reload();
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();

    const savedUser = localStorage.getItem('maskan_user');
    const loginBtnContainer = document.getElementById('openLogin');

    if (savedUser && loginBtnContainer) {
        loginBtnContainer.outerHTML = `
            <div class="user-logged-in">
                <span class="user-name"><i class='bx bx-user-check'></i> أهلاً، ${savedUser}</span>
                <button class="logout-btn" onclick="logout()" title="تسجيل الخروج"><i class='bx bx-log-out'></i></button>
            </div>
        `;
    }

    // ربط أزرار إضافة المنتجات للسلة (الأيقونة الجديدة)
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            if (card) {
                const name = card.querySelector('h3').innerText;
                const priceStr = card.querySelector('.price').innerText.replace('$', '');
                addToCart(name, priceStr);
            }
        });
    });
});

const loginForm = document.getElementById('loginForm');
if(loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        handleAuthSuccess(email.split('@')[0]);
    });
}

const registerForm = document.getElementById('registerForm');
if(registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fullName = document.getElementById('regName').value;
        handleAuthSuccess(fullName);
    });
}