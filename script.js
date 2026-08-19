// ==========================================
// 🛒 1. إدارة السلة (Cart Logic)
// ==========================================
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
    toggleCart(true); // فتح السلة عند إضافة منتج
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
        cartBody.innerHTML = `<p class="empty-cart-msg" style="text-align:center; padding:2rem; color:#7a6354;">السلة فارغة حالياً</p>`;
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

// ==========================================
// 🔐 2. التحقق من التسجيل وفتح نموذج الشراء
// ==========================================
function handleCheckout() {
    if (cart.length === 0) {
        alert('سلة التسوق فارغة حالياً!');
        return;
    }

    const savedUser = localStorage.getItem('maskan_user');

    // 🔴 لو مش مسجل دخول -> إظهار المودال وتنبيه المستخدم
    if (!savedUser) {
        alert('يجب تسجيل الدخول أولاً لإتمام عملية الشراء!');
        toggleCart(false); // إغلاق السلة
        const loginModal = document.getElementById('loginModal');
        if (loginModal) {
            loginModal.classList.add('active');
            showLoginView();
        }
        return;
    }

    // 🟢 لو مسجل دخول -> فتح شاشة إدخال بيانات التوصيل
    openCheckoutModal();
}

// فتح مودال الشحن وحساب الإجمالي
function openCheckoutModal() {
    toggleCart(false);
    const checkoutModal = document.getElementById('checkoutModal');
    if (!checkoutModal) return;

    const checkoutItemsList = document.getElementById('checkoutItemsList');
    const checkoutTotalPrice = document.getElementById('checkoutTotalPrice');
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    if (checkoutItemsList) {
        checkoutItemsList.innerHTML = cart.map(item => `
            <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:0.95rem; color:#5a4335;">
                <span>${item.name} (x${item.qty})</span>
                <strong>$${(item.price * item.qty).toFixed(2)}</strong>
            </div>
        `).join('');
    }

    if (checkoutTotalPrice) {
        checkoutTotalPrice.textContent = `$${totalPrice.toFixed(2)}`;
    }

    checkoutModal.classList.add('active');
}

// ==========================================
// 📦 3. إرسال الطلب وحفظ البيانات للداشبورد
// ==========================================
function submitOrder(e) {
    e.preventDefault();

    const fullName = document.getElementById('shipFullName').value.trim();
    const address = document.getElementById('shipAddress').value.trim();
    const phone = document.getElementById('shipPhone').value.trim();
    const altPhone = document.getElementById('shipAltPhone').value.trim();
    const notes = document.getElementById('shipNotes').value.trim();

    // التحقق المزدوج من البيانات المطلوبة
    if (!fullName || !address || !phone || !altPhone) {
        alert('يرجى إكمال جميع الحقول المطلوبة (ما عدا الملاحظات فهي اختيارية)!');
        return;
    }

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    // تكوين أوبجيكت الطلب الفعلي
    const newInvoice = {
        id: 'MSK-' + Math.floor(100000 + Math.random() * 900000),
        customerName: fullName,
        userAccount: localStorage.getItem('maskan_user') || 'زائر',
        address: address,
        phone: phone,
        altPhone: altPhone,
        notes: notes || 'لا توجد ملاحظات',
        items: [...cart],
        total: totalPrice,
        date: new Date().toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    };

    // حفظ الفاتورة في LocalStorage
    let invoices = JSON.parse(localStorage.getItem('maskan_invoices')) || [];
    invoices.push(newInvoice);
    localStorage.setItem('maskan_invoices', JSON.stringify(invoices));

    // تفريغ السلة وتفريغ الفورم وإغلاق المودال
    cart = [];
    saveCart();

    document.getElementById('checkoutForm').reset();
    document.getElementById('checkoutModal').classList.remove('active');

    alert(`شكراً لك يا ${fullName}!\nتم تأكيد طلبك بنجاح برقم فاتورة: ${newInvoice.id}`);
}

// ==========================================
// 🔐 4. إدارة الحسابات (مع التحقق من وجود الحساب)
// ==========================================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const emailInput = document.getElementById('loginEmail').value.trim();
        const passwordInput = document.getElementById('loginPassword') ? document.getElementById('loginPassword').value : '';

        // جلب قائمة المستخدمين المسجلين سابقاً
        const registeredUsers = JSON.parse(localStorage.getItem('maskan_registered_users')) || [];

        // البحث عن المستخدم بالإيميل والباسورد
        const userFound = registeredUsers.find(user => user.email === emailInput && user.password === passwordInput);

        if (userFound) {
            alert(`أهلاً بعودتك يا ${userFound.name}!`);
            handleAuthSuccess(userFound.name);
        } else {
            alert('عفواً، هذا الحساب غير موجود أو كلمة المرور خاطئة! برجاء إنشاء حساب جديد أولاً.');
            showRegisterView();
        }
    });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const fullName = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail') ? document.getElementById('regEmail').value.trim() : '';
        const password = document.getElementById('regPassword') ? document.getElementById('regPassword').value : '';

        if (!fullName || !email || !password) {
            alert('برجاء ملء جميع البيانات لإتمام إنشاء الحساب!');
            return;
        }

        let registeredUsers = JSON.parse(localStorage.getItem('maskan_registered_users')) || [];

        // التأكد إن الإيميل غير مكرر
        const isEmailTaken = registeredUsers.some(user => user.email === email);

        if (isEmailTaken) {
            alert('هذا البريد الإلكتروني مسجل بالفعل! يمكنك تسجيل الدخول مباشرة.');
            showLoginView();
            return;
        }

        // حفظ الحساب الجديد
        const newUser = {
            name: fullName,
            email: email,
            password: password
        };

        registeredUsers.push(newUser);
        localStorage.setItem('maskan_registered_users', JSON.stringify(registeredUsers));

        alert('تم إنشاء الحساب بنجاح!');
        handleAuthSuccess(fullName);
    });
}

// ==========================================
// 🎨 5. التفاعل مع عناصر الواجهة (UI Events)
// ==========================================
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

if (openCart) openCart.addEventListener('click', () => toggleCart(true));
if (closeCart) closeCart.addEventListener('click', () => toggleCart(false));
if (cartOverlay) cartOverlay.addEventListener('click', () => toggleCart(false));

if (openLogin) {
    openLogin.addEventListener('click', () => {
        if (loginModal) {
            loginModal.classList.add('active');
            showLoginView();
        }
    });
}
if (closeLogin && loginModal) closeLogin.addEventListener('click', () => loginModal.classList.remove('active'));

function showRegisterView() {
    if (loginView && registerView) {
        loginView.style.display = 'none';
        registerView.style.display = 'block';
    }
}

function showLoginView() {
    if (loginView && registerView) {
        registerView.style.display = 'none';
        loginView.style.display = 'block';
    }
}

if (goToRegister) goToRegister.addEventListener('click', (e) => { e.preventDefault(); showRegisterView(); });
if (goToLogin) goToLogin.addEventListener('click', (e) => { e.preventDefault(); showLoginView(); });

function handleAuthSuccess(userName) {
    localStorage.setItem('maskan_user', userName);
    if (loginModal) loginModal.classList.remove('active');

    // لو عنده عناصر في السلة -> نقله فوراً لصفحة استكمال بيانات الشحن
    if (cart.length > 0) {
        openCheckoutModal();
    } else {
        location.reload();
    }
}

function logout() {
    localStorage.removeItem('maskan_user');
    location.reload();
}

// عند تحميل الصفحة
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

    // ربط كافة أزرار إضافة للمنتجات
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

    // ربط زر إتمام الشراء بالسلة
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }

    // ربط فورم إرسال بيانات الطلب
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', submitOrder);
    }

    // إغلاق مودال الشحن
    const closeCheckout = document.getElementById('closeCheckout');
    if (closeCheckout) {
        closeCheckout.addEventListener('click', () => {
            document.getElementById('checkoutModal').classList.remove('active');
        });
    }
});