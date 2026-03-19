const API_URL = 'http://localhost:3000/api';

const locations = {
    "القاهرة": ["مدينة نصر", "مصر الجديدة", "المعادي", "التجمع الخامس", "شبرا", "حلوان", "المقطم", "الرحاب", "الشروق", "الزمالك", "وسط البلد"],
    "الجيزة": ["الدقي", "المهندسين", "الهرم", "فيصل", "6 أكتوبر", "الشيخ زايد", "العجوزة", "إمبابة", "البدرشين", "الصف"],
    "الإسكندرية": ["سموحة", "سيدي جابر", "ميامي", "المنتزه", "العجمي", "برج العرب", "محرم بك", "سيدي بشر", "المندرة", "لوران"],
    "الشرقية": ["الزقازيق", "العاشر من رمضان", "منيا القمح", "بلبيس", "فاقوس", "الحسينية", "أبو كبير", "ديرب نجم", "كفر صقر"],
    "الدقهلية": ["المنصورة", "طلخا", "ميت غمر", "السنبلاوين", "دكرنس", "بلقاس", "شربين", "أجا", "المنزلة"],
    "الغربية": ["طنطا", "المحلة الكبرى", "كفر الزيات", "زفتى", "بسيون", "سمنود", "قطور", "السنطة"],
    "القليوبية": ["بنها", "شبرا الخيمة", "قليوب", "العبور", "شبين القناطر", "الخانكة", "قها", "طوخ", "القناطر الخيرية"],
    "البحيرة": ["دمنهور", "كفر الدوار", "إيتاي البارود", "أبو حمص", "رشيد", "كوم حمادة", "شبراخيت", "الدلنجات", "المحمودية"],
    "المنوفية": ["شبين الكوم", "منوف", "السادات", "أشمون", "الباجور", "قويسنا", "تلا", "الشهداء"],
    "كفر الشيخ": ["كفر الشيخ", "دسوق", "فوة", "مطوبس", "بيلا", "قلين", "الرياض", "بلطيم", "سيدي سالم"],
    "دمياط": ["دمياط", "رأس البر", "دمياط الجديدة", "فارسكور", "الزرقا", "كفر سعد"],
    "بورسعيد": ["حي الشرق", "حي العرب", "حي المناخ", "حي الضواحي", "حي الزهور", "بورفؤاد"],
    "الإسماعيلية": ["الإسماعيلية", "فايد", "القنطرة شرق", "القنطرة غرب", "القصاصين", "التل الكبير"],
    "السويس": ["حي السويس", "حي الأربعين", "حي عتاقة", "حي الجناين", "حي فيصل"],
    "البحر الأحمر": ["الغردقة", "سفاجا", "القصير", "رأس غارب", "مرسى علم", "حلايب وشلاتين"],
    "مطروح": ["مرسى مطروح", "الحمام", "العلمين", "الضبعة", "النجيلة", "سيدي براني", "السلوم", "سيوة"],
    "شمال سيناء": ["العريش", "بئر العبد", "الشيخ زويد", "رفح", "الحسنة", "نخل"],
    "جنوب سيناء": ["شرم الشيخ", "دهب", "نويبع", "طابا", "طور سيناء", "سانت كاترين", "أبو رديس", "أبو زنيمة"],
    "الفيوم": ["الفيوم", "طامية", "سنورس", "إطسا", "أبشواي", "يوسف الصديق"],
    "بني سويف": ["بني سويف", "الواسطى", "ناصر", "ببا", "الفشن", "سمسطا", "إهناسيا"],
    "المنيا": ["المنيا", "مغاغة", "بني مزار", "مطاي", "سمالوط", "أبو قرقاص", "ملوي", "دير مواس", "العدوة"],
    "أسيوط": ["أسيوط", "ديروط", "القوصية", "أبنوب", "منفلوط", "أبو تيج", "الغنايم", "البداري", "صدفا", "ساحل سليم"],
    "سوهاج": ["سوهاج", "أخميم", "البلينا", "المراغة", "المنشأة", "دار السلام", "جرجا", "جهينة", "ساقلتة", "طما", "طهطا"],
    "قنا": ["قنا", "نجع حمادي", "دشنا", "فرشوط", "أبو تشت", "الوقف", "قفط", "قوص", "نقادة"],
    "الأقصر": ["الأقصر", "إسنا", "أرمنت", "القرنة", "البياضية", "الطود", "الزينية"],
    "أسوان": ["أسوان", "إدفو", "كوم أمبو", "دراو", "نصر النوبة"],
    "الوادي الجديد": ["الخارجة", "الداخلة", "الفرافرة", "باريس", "بلاط"]
};

const app = {
    state: {
        products: [],
        orders: [],
        cart: JSON.parse(localStorage.getItem('hz_cart') || '[]'),
        ads: {
            banner: { img: '', link: '', clicks: 0 },
            sidebar: { img: '', link: '', clicks: 0 },
            popup: { img: '', link: '', clicks: 0 },
            profitPerClick: 5
        },
        isAdminLoggedIn: sessionStorage.getItem('hz_admin') === 'true',
        isAdsLoggedIn: sessionStorage.getItem('hz_ads_auth') === 'true',
        hasSeenPopup: sessionStorage.getItem('hz_popup_seen') === 'true',
        currentAdminTab: 'tab-orders',
        autoRefreshInterval: null
    },

    async init() {
        this.setupTheme();
        this.initLocations();
        this.updateCartcount();
        
        try {
            await this.fetchProducts();
            await this.fetchAds();
        } catch(e) {
            console.error("Backend not reachable. Ensure server.js is running.");
        }

        // Standard navigation
        this.navigate('home');
        if (!this.state.hasSeenPopup && this.state.ads && this.state.ads.popup && this.state.ads.popup.img) {
            setTimeout(() => this.showAdModal(), 2000);
        }
        
        // Admin Live Auto-Refresh Logic
        if (this.state.isAdminLoggedIn) {
            this.autoRefreshInterval = setInterval(() => {
                if(this.state.currentAdminTab === 'tab-orders') {
                    this.fetchAdminOrders(); // Fetch implicitly
                }
            }, 10000);
        }
    },

    async apiCall(endpoint, method = 'GET', body = null) {
        const headers = { 'Content-Type': 'application/json' };
        
        const config = { method, headers };
        if (body) config.body = JSON.stringify(body);
        
        const res = await fetch(API_URL + endpoint, config);
        if (!res.ok) throw new Error(await res.text());
        return await res.json();
    },

    navigate(viewId) {
        document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
        if (viewId === 'admin-login') {
            if (this.state.isAdminLoggedIn) {
                viewId = 'admin-dashboard';
                this.refreshAdminDashboard();
            }
        }
        const viewEl = document.getElementById(`view-${viewId}`);
        if(viewEl) viewEl.classList.add('active');
        window.location.hash = viewId;
        if(viewId === 'products') {
            this.fetchProducts();
        }
    },

    setupTheme() {
        const toggleBtn = document.getElementById('theme-toggle');
        const root = document.documentElement;
        const savedTheme = localStorage.getItem('hz_theme') || 'light';
        root.setAttribute('data-theme', savedTheme);
        this.updateThemeIcons(savedTheme);

        toggleBtn.addEventListener('click', () => {
            const currentTheme = root.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            root.setAttribute('data-theme', newTheme);
            localStorage.setItem('hz_theme', newTheme);
            this.updateThemeIcons(newTheme);
        });
    },

    updateThemeIcons(theme) {
        if (theme === 'dark') {
            document.getElementById('moon-icon').style.display = 'none';
            document.getElementById('sun-icon').style.display = 'block';
        } else {
            document.getElementById('moon-icon').style.display = 'block';
            document.getElementById('sun-icon').style.display = 'none';
        }
    },

    initLocations() {
        const govSelect = document.getElementById('order-gov');
        if(!govSelect) return;
        govSelect.innerHTML = '<option value="">اختر المحافظة...</option>';
        Object.keys(locations).forEach(gov => {
            govSelect.innerHTML += `<option value="${gov}">${gov}</option>`;
        });
    },

    updateCities() {
        const gov = document.getElementById('order-gov').value;
        const citySelect = document.getElementById('order-city');
        citySelect.innerHTML = '<option value="">اختر المركز/المدينة...</option>';
        if (gov && locations[gov]) {
            locations[gov].forEach(city => {
                citySelect.innerHTML += `<option value="${city}">${city}</option>`;
            });
        }
    },

    // --- Products (Storefront) ---
    async fetchProducts() {
        try {
            this.state.products = await this.apiCall('/products');
            this.renderStorefrontProducts();
        } catch(e) {}
    },

    renderStorefrontProducts() {
        const grid = document.getElementById('products-grid');
        if(!grid) return;
        
        if(this.state.products.length === 0) {
            grid.innerHTML = '<p class="text-center" style="grid-column:1/-1;">لا توجد منتجات حالياً.</p>';
            return;
        }

        grid.innerHTML = this.state.products.map(p => {
            const outOfStock = p.stock <= 0;
            return `
            <div class="product-card">
                <img src="${p.img}" alt="${p.name}" class="product-img">
                <div class="product-info">
                    <h3 class="product-title">${p.name}</h3>
                    <div class="product-price">${p.price} ج.م</div>
                    <div class="product-stock ${outOfStock ? 'out-of-stock' : ''}">
                        ${outOfStock ? 'نفذت الكمية' : `متوفر: ${p.stock}`}
                    </div>
                    <button class="btn-primary full-width" 
                            onclick="app.addToCart(${p.id})" 
                            ${outOfStock ? 'disabled' : ''}>
                        إضافة للسلة
                    </button>
                </div>
            </div>
            `;
        }).join('');
    },

    // --- Shopping Cart ---
    toggleCart() {
        document.getElementById('cart-sidebar').classList.toggle('active');
        this.renderCart();
    },

    updateCartcount() {
        const count = this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
        document.getElementById('cart-count').textContent = count;
        localStorage.setItem('hz_cart', JSON.stringify(this.state.cart));
    },

    addToCart(productId) {
        const product = this.state.products.find(p => p.id === productId);
        if (!product || product.stock <= 0) return;

        const existingItem = this.state.cart.find(c => c.id === productId);
        if (existingItem) {
            if(existingItem.quantity < product.stock) {
                existingItem.quantity += 1;
            } else {
                alert('عذراً، لا يوجد كمية إضافية في المخزون.');
                return;
            }
        } else {
            this.state.cart.push({ ...product, quantity: 1 });
        }
        
        this.updateCartcount();
        document.getElementById('cart-sidebar').classList.add('active');
        this.renderCart();
    },

    removeFromCart(productId) {
        this.state.cart = this.state.cart.filter(c => c.id !== productId);
        this.updateCartcount();
        this.renderCart();
    },

    changeCartQuantity(productId, delta) {
        const item = this.state.cart.find(c => c.id === productId);
        if(!item) return;

        const product = this.state.products.find(p => p.id === productId);
        const newQ = item.quantity + delta;
        
        if (newQ <= 0) {
            this.removeFromCart(productId);
        } else if (product && newQ <= product.stock) {
            item.quantity = newQ;
            this.updateCartcount();
            this.renderCart();
        } else {
            alert('لقد وصلت للحد الأقصى للمخزون المتاح.');
        }
    },

    renderCart() {
        const container = document.getElementById('cart-items');
        if(!container) return;

        if (this.state.cart.length === 0) {
            container.innerHTML = '<p class="text-center text-muted mt-4">السلة فارغة</p>';
            document.getElementById('cart-total').textContent = '0';
            document.getElementById('btn-checkout-cart').disabled = true;
            return;
        }

        document.getElementById('btn-checkout-cart').disabled = false;
        let total = 0;

        container.innerHTML = this.state.cart.map(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            return `
            <div style="display:flex; gap:10px; margin-bottom:1rem; padding-bottom:1rem; border-bottom:1px solid var(--border-color);">
                <img src="${item.img}" style="width:60px; height:60px; object-fit:cover; border-radius:8px;">
                <div style="flex:1;">
                    <h4 style="margin:0; font-size:1rem;">${item.name}</h4>
                    <span style="color:var(--text-muted); font-size:0.9rem;">${item.price} ج.م</span>
                    <div style="display:flex; align-items:center; gap:10px; margin-top:0.5rem;">
                        <button style="padding:0.2rem 0.5rem;" onclick="app.changeCartQuantity(${item.id}, 1)">+</button>
                        <span>${item.quantity}</span>
                        <button style="padding:0.2rem 0.5rem;" onclick="app.changeCartQuantity(${item.id}, -1)">-</button>
                    </div>
                </div>
                <div style="text-align:left;">
                    <p style="margin:0; font-weight:bold; color:var(--primary-color);">${itemTotal} ج.م</p>
                    <button class="btn-danger btn-icon" style="padding:0.2rem 0.5rem; margin-top:0.5rem; background:#ef4444; color:#fff;" onclick="app.removeFromCart(${item.id})">х</button>
                </div>
            </div>
            `;
        }).join('');

        document.getElementById('cart-total').textContent = total;
    },

    openCheckoutFromCart() {
        if(this.state.cart.length === 0) return;
        document.getElementById('cart-sidebar').classList.remove('active');
        
        const count = this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
        const total = this.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        document.getElementById('checkout-items-count').textContent = count;
        document.getElementById('checkout-total-price').textContent = total;
        
        // Cache Fill logic
        const cache = JSON.parse(localStorage.getItem('hz_checkout_cache'));
        if (cache) {
            document.getElementById('order-name').value = cache.name || '';
            document.getElementById('order-phone').value = cache.phone || '';
            document.getElementById('order-gov').value = cache.gov || '';
            this.updateCities();
            setTimeout(() => { document.getElementById('order-city').value = cache.city || ''; }, 50);
            document.getElementById('order-address').value = cache.details || '';
        }

        document.getElementById('checkout-modal').classList.add('active');
    },

    closeCheckout() {
        document.getElementById('checkout-modal').classList.remove('active');
        document.getElementById('checkout-form').reset();
        document.getElementById('order-city').innerHTML = '<option value="">اختر المركز/المدينة أولاً</option>';
    },

    async submitCartOrder(e) {
        e.preventDefault();
        
        const gov = document.getElementById('order-gov').value;
        const city = document.getElementById('order-city').value;
        const details = document.getElementById('order-address').value;
        const fullAddress = `${gov} - ${city} - ${details}`;
        
        const name = document.getElementById('order-name').value;
        const phone = document.getElementById('order-phone').value;

        // Save Form for faster checkout next time
        localStorage.setItem('hz_checkout_cache', JSON.stringify({ name, phone, gov, city, details }));

        const total = this.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        const orderPayload = {
            cart_data: JSON.stringify(this.state.cart),
            total_price: total,
            customer_name: name,
            customer_phone: phone,
            customer_address: fullAddress
        };

        try {
            const btn = document.querySelector('#checkout-form button[type="submit"]');
            btn.textContent = 'جاري الإرسال...';
            btn.disabled = true;

            await this.apiCall('/orders', 'POST', orderPayload);
            
            // Success
            this.state.cart = [];
            this.updateCartcount();
            this.closeCheckout();
            document.getElementById('success-modal').classList.add('active');
            this.fetchProducts(); // Refresh stock
        } catch(err) {
            alert('حدث خطأ أثناء إرسال الطلب. يرجى التأكد من اتصال الخادم.');
        } finally {
            const btn = document.querySelector('#checkout-form button[type="submit"]');
            if(btn) {
                btn.textContent = 'تأكيد الطلب الآن';
                btn.disabled = false;
            }
        }
    },

    closeSuccessModal() {
        document.getElementById('success-modal').classList.remove('active');
        this.navigate('products');
    },

    // --- Ads Visuals ---
    async applyAds() {
        const { banner, sidebar } = this.state.ads;
        if (banner && banner.img) {
            document.getElementById('top-ad-banner').style.display = 'flex';
            document.getElementById('top-ad-image').src = banner.img;
            document.getElementById('top-ad-link').href = banner.link || '#';
        }
        if (sidebar && sidebar.img) {
            document.getElementById('sidebar-ad').style.display = 'flex';
            document.getElementById('sidebar-ad-image').src = sidebar.img;
            document.getElementById('sidebar-ad-link').href = sidebar.link || '#';
        }
    },

    showAdModal() {
        const { popup } = this.state.ads;
        if (!popup || !popup.img) return;
        document.getElementById('popup-ad-image').src = popup.img;
        document.getElementById('popup-ad-link').href = popup.link || '#';
        document.getElementById('popup-ad-modal').classList.add('active');
        sessionStorage.setItem('hz_popup_seen', 'true');
        this.state.hasSeenPopup = true;
    },

    closeAdModal() {
        document.getElementById('popup-ad-modal').classList.remove('active');
    },

    async trackAdClick(type) {
        if(this.state.ads && this.state.ads[type]) {
            this.state.ads[type].clicks += 1;
            try {
                await this.apiCall('/ads', 'POST', this.state.ads);
                if (this.state.isAdminLoggedIn && this.state.isAdsLoggedIn) {
                    this.updateAdStats();
                    this.updateAdminProfits();
                }
            } catch(e) {}
        }
    },

    // --- Admin Global ---
    loginAdmin() {
        const pass = document.getElementById('admin-passcode').value;
        if (pass === '01122') {
            this.state.isAdminLoggedIn = true;
            sessionStorage.setItem('hz_admin', 'true');
            window.location.reload();
        } else {
            document.getElementById('admin-error').style.display = 'block';
        }
    },

    logoutAdmin() {
        this.state.isAdminLoggedIn = false;
        this.state.isAdsLoggedIn = false;
        sessionStorage.removeItem('hz_admin');
        sessionStorage.removeItem('hz_ads_auth');
        window.location.reload();
    },

    switchAdminTab(tabId) {
        this.state.currentAdminTab = tabId;
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`button[onclick="app.switchAdminTab('${tabId}')"]`).classList.add('active');
        document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');

        if (tabId === 'tab-ads') {
            this.refreshAdsAuthView();
        } else if (tabId === 'tab-products') {
            this.fetchProducts(); // Auto refresh
        } else if (tabId === 'tab-orders') {
            this.fetchAdminOrders(); // Auto refresh
        }
    },

    refreshAdminDashboard() {
        this.switchAdminTab('tab-orders');
    },

    // --- Admin Orders Management ---
    async fetchProducts() {
        try {
            const res = await this.apiCall('/products');
            this.state.products = res;
            this.renderStorefrontProducts();
            this.renderAdminProducts();
            this.updateCartUI();
            
            // Check for stock depletion and alert admin
            const alertBox = document.getElementById('admin-out-of-stock-alert');
            if (alertBox) {
                const outOfStockItems = this.state.products.filter(p => p.stock <= 0);
                if (outOfStockItems.length > 0) {
                    alertBox.style.display = 'block';
                } else {
                    alertBox.style.display = 'none';
                }
            }
        } catch(error) {
            console.error(error);
        }
    },
    async fetchAdminOrders() {
        try {
            this.state.orders = await this.apiCall('/orders');
            this.renderOrdersTable();
            if(this.state.isAdsLoggedIn) this.updateAdminProfits();
        } catch(e) {}
    },

    renderOrdersTable() {
        const tbody = document.getElementById('orders-list');
        if(!tbody) return;
        
        if (this.state.orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">لا توجد طلبات حالياً</td></tr>';
            return;
        }

        tbody.innerHTML = this.state.orders.map((order, idx) => {
            let cartText = '';
            try {
                const cart = JSON.parse(order.cart_data);
                cartText = cart.map(i => `${i.quantity}x <span style="font-weight:bold;">${i.name}</span>`).join('<br>');
            } catch(e) { cartText = order.cart_data; }
            
            const actionButtons = order.status === 'pending' 
                ? `<button class="btn-primary" style="background:#10b981; padding:0.25rem 0.5rem; display:inline-block; margin-bottom:0.2rem;" title="تأكيد الشحن" onclick="app.adminShipOrder(${order.id})">✅ تم الشحن</button>
                   <button class="btn-danger btn-icon mt-2" style="background:#ef4444; padding: 0.25rem 0.5rem; display:inline-block; margin-top:0;" title="إلغاء الطلب" onclick="app.adminDeleteOrder(${order.id})">❌ إلغاء</button>`
                : `<span style="color:#10b981; font-weight:bold;">📦 تم التوصيل</span>`;

            return `
            <tr>
                <td>${this.state.orders.length - idx}</td>
                <td style="font-size:0.85rem;">${cartText}</td>
                <td>${order.customer_name}</td>
                <td dir="ltr">${order.customer_phone}</td>
                <td>${order.customer_address}</td>
                <td><span style="color:var(--primary-color); font-weight:bold;">${order.total_price} ج.م</span></td>
                <td dir="ltr">${order.date}</td>
                <td>${actionButtons}</td>
            </tr>
            `;
        }).join('');
    },

    async adminShipOrder(orderId) {
        if(confirm('هل أنت متأكد من تغيير حالة هذا الطلب إلى "تم التوصيل" وتخزينه كأرباح؟')) {
            try {
                await this.apiCall(`/orders/${orderId}/shipped`, 'PUT');
                this.fetchAdminOrders();
            } catch(e) { alert("حدث خطأ."); }
        }
    },

    async adminDeleteOrder(orderId) {
        if (confirm('هل أنت متأكد من إلغاء/مسح هذا الطلب؟')) {
            const pass = prompt('يرجى إدخال كلمة مرور الإلغاء لتأثير العملية:');
            if (pass === '01122') {
                try {
                    await this.apiCall(`/orders/${orderId}`, 'DELETE');
                    alert('تم مسح الطلب.');
                    this.fetchAdminOrders();
                } catch(e) { alert("حدث خطأ."); }
            } else if (pass !== null) {
                alert('كلمة المرور غير صحيحة!');
            }
        }
    },

    // --- Admin Products Management ---
    renderAdminProducts() {
        const tbody = document.getElementById('admin-products-list');
        if(!tbody) return;

        if (this.state.products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">لا يوجد منتجات</td></tr>';
            return;
        }

        tbody.innerHTML = this.state.products.map(p => `
            <tr>
                <td><img src="${p.img}" class="product-thumb" alt="${p.name}"></td>
                <td>${p.name}</td>
                <td>${p.price} ج.م</td>
                <td>${p.stock}</td>
                <td>
                    <button class="btn-primary btn-icon" style="background:#4f46e5; color:#fff; display:inline-block; margin-bottom:5px; padding:0.25rem 0.5rem;" onclick="app.openEditProductModal(${p.id})" title="تعديل">تعديل</button>
                    <button class="btn-danger btn-icon" style="background:#ef4444; color:#fff; display:inline-block; padding:0.25rem 0.5rem;" onclick="app.adminDeleteProduct(${p.id})" title="حذف">حذف</button>
                </td>
            </tr>
        `).join('');
    },

    async addProduct(e) {
        e.preventDefault();
        const fileInput = document.getElementById('new-product-img');
        const file = fileInput.files[0];
        
        if(!file) return alert('يجب اختيار صورة للمنتج');

        const addBtn = document.getElementById('btn-add-product');
        addBtn.textContent = 'جاري الرفع والتهيئة...';
        addBtn.disabled = true;

        try {
            const base64Img = await this.processImageFile(file);
            const newProd = {
                name: document.getElementById('new-product-name').value,
                price: parseInt(document.getElementById('new-product-price').value),
                stock: parseInt(document.getElementById('new-product-stock').value),
                img: base64Img
            };

            await this.apiCall('/products', 'POST', newProd);
            
            document.getElementById('add-product-form').reset();
            // Refresh explicitly after product add
            window.location.reload(); 
        } catch(err) {
            alert('حدث خطأ أثناء الاتصال بالخادم لرفع المنتج.');
        } finally {
            addBtn.textContent = 'إضافة المنتج';
            addBtn.disabled = false;
        }
    },

    async adminDeleteProduct(id) {
        if(confirm('هل أنت متأكد من مسح هذا المنتج؟')) {
            try {
                await this.apiCall(`/products/${id}`, 'DELETE');
                this.fetchProducts();
            } catch(e) {}
        }
    },

    openEditProductModal(id) {
        const p = this.state.products.find(x => x.id === id);
        if(!p) return;
        document.getElementById('edit-product-id').value = p.id;
        document.getElementById('edit-product-name').value = p.name;
        document.getElementById('edit-product-price').value = p.price;
        document.getElementById('edit-product-stock').value = p.stock;
        document.getElementById('edit-product-preview').src = p.img;
        document.getElementById('edit-product-preview').style.display = 'block';
        document.getElementById('edit-product-modal').classList.add('active');
    },

    closeEditProductModal() {
        document.getElementById('edit-product-modal').classList.remove('active');
        document.getElementById('edit-product-form').reset();
    },

    async submitEditProduct(e) {
        e.preventDefault();
        const id = document.getElementById('edit-product-id').value;
        const name = document.getElementById('edit-product-name').value;
        const price = parseInt(document.getElementById('edit-product-price').value);
        const stock = parseInt(document.getElementById('edit-product-stock').value);
        const fileInput = document.getElementById('edit-product-img');
        const file = fileInput.files[0];
        
        const btn = document.getElementById('btn-edit-product');
        btn.textContent = 'جاري الحفظ...';
        btn.disabled = true;

        let base64Img = document.getElementById('edit-product-preview').src;
        if(file) {
            base64Img = await this.processImageFile(file);
        }

        try {
            await this.apiCall(`/products/${id}`, 'PUT', { name, price, stock, img: base64Img });
            this.closeEditProductModal();
            this.fetchProducts();
        } catch(err) {
            alert('خطأ في التعديل.');
        } finally {
            btn.textContent = 'حفظ التعديلات';
            btn.disabled = false;
        }
    },

    // --- Admin Ads & Profit Management (0125 Protected) ---
    loginAds() {
        const pass = document.getElementById('ads-passcode').value;
        if (pass === '0125') {
            this.state.isAdsLoggedIn = true;
            sessionStorage.setItem('hz_ads_auth', 'true');
            document.getElementById('ads-passcode').value = '';
            document.getElementById('ads-error').style.display = 'none';
            this.refreshAdsAuthView();
        } else {
            document.getElementById('ads-error').style.display = 'block';
        }
    },

    refreshAdsAuthView() {
        if (this.state.isAdsLoggedIn) {
            document.getElementById('ads-auth-section').style.display = 'none';
            document.getElementById('ads-content-section').style.display = 'block';
            
            this.fetchAds().then(() => {
                const { banner, sidebar, popup } = this.state.ads;
                ['banner', 'sidebar', 'popup'].forEach(type => {
                    const previewEl = document.getElementById(`preview-${type}`);
                    if(this.state.ads[type]?.img) {
                        previewEl.src = this.state.ads[type].img;
                        previewEl.style.display = 'block';
                    }
                });

                document.getElementById('admin-banner-link').value = banner.link || '';
                document.getElementById('admin-sidebar-link').value = sidebar.link || '';
                document.getElementById('admin-popup-link').value = popup.link || '';
                
                this.updateAdStats();
            });
            
            this.fetchAdminOrders();
        } else {
            document.getElementById('ads-auth-section').style.display = 'block';
            document.getElementById('ads-content-section').style.display = 'none';
        }
    },

    updateAdStats() {
        if(!this.state.ads || !this.state.ads.banner) return;
        const { banner, sidebar, popup } = this.state.ads;
        document.getElementById('clicks-banner').textContent = banner.clicks;
        document.getElementById('clicks-sidebar').textContent = sidebar.clicks;
        document.getElementById('clicks-popup').textContent = popup.clicks;
    },

    updateAdminProfits() {
        if(!this.state.ads || !this.state.ads.banner) return;
        
        const validOrders = this.state.orders.filter(o => o.status === 'shipped');
        let dailyCod = 0;
        let monthlyCod = 0;
        let yearlyCod = 0;
        let totalCod = 0;

        const now = new Date();
        const dStr = now.toISOString().substring(0, 10);
        const mStr = now.toISOString().substring(0, 7);
        const yStr = now.toISOString().substring(0, 4);

        validOrders.forEach(o => {
            totalCod += o.total_price;
            try {
               const dateObj = new Date(o.date);
               if(!isNaN(dateObj)) {
                   const iso = dateObj.toISOString();
                   if (iso.startsWith(dStr)) dailyCod += o.total_price;
                   if (iso.startsWith(mStr)) monthlyCod += o.total_price;
                   if (iso.startsWith(yStr)) yearlyCod += o.total_price;
               }
            } catch(e) {}
        });

        const totalClicks = this.state.ads.banner.clicks + this.state.ads.sidebar.clicks + this.state.ads.popup.clicks;
        const totalAd = totalClicks * this.state.ads.profitPerClick;
        const totalProfit = totalCod + totalAd;

        const elDaily = document.getElementById('stat-daily-profit');
        if(elDaily) elDaily.textContent = dailyCod + ' ج.م';
        const elMonthly = document.getElementById('stat-monthly-profit');
        if(elMonthly) elMonthly.textContent = monthlyCod + ' ج.م';
        const elYearly = document.getElementById('stat-yearly-profit');
        if(elYearly) elYearly.textContent = yearlyCod + ' ج.م';

        document.getElementById('stat-cod-profit').textContent = totalCod + ' ج.م';
        document.getElementById('stat-ad-profit').textContent = totalAd + ' ج.م';
        document.getElementById('stat-total-profit').textContent = totalProfit + ' ج.م';
    },

    openTrackOrderModal() {
        document.getElementById('track-order-phone').value = '';
        document.getElementById('track-results').innerHTML = '';
        document.getElementById('track-order-modal').classList.add('active');
    },

    closeTrackOrderModal() {
        document.getElementById('track-order-modal').classList.remove('active');
    },

    async fetchGuestOrders() {
        const phone = document.getElementById('track-order-phone').value;
        if(!phone || phone.length < 5) return alert('يرجى إدخال رقم هاتف صحيح');
        
        const btn = document.getElementById('btn-track-order');
        btn.textContent = 'جاري البحث...';
        
        try {
            const res = await this.apiCall(`/orders/phone/${phone}`);
            const resultsDiv = document.getElementById('track-results');
            if(res.length === 0) {
                resultsDiv.innerHTML = '<p class="text-center text-muted">لا يوجد طلبات سارية حالياً بهذا الرقم.</p>';
            } else {
                resultsDiv.innerHTML = res.map(order => `
                    <div class="glass-panel" style="margin-top:1rem; border:1px solid var(--border-color); padding:1rem; background: var(--bg-color);">
                        <p><strong>تاريخ الطلب:</strong> <span dir="ltr">${new Date(order.date).toLocaleString('ar-EG')}</span></p>
                        <p><strong>إجمالي المبلغ:</strong> <span style="color:var(--primary-color); font-weight:bold;">${order.total_price} ج.م</span></p>
                        <button class="btn-danger full-width mt-2" onclick="app.guestCancelOrder(${order.id}, '${phone}')">إلغاء الطلب واسترجاع المنتجات</button>
                    </div>
                `).join('');
            }
        } catch(e) {
            alert('حدث خطأ');
        } finally {
            btn.textContent = 'بحث عن طلباتي';
        }
    },

    async guestCancelOrder(id, phone) {
        if(confirm('هل أنت متأكد من إلغاء هذا الطلب؟ (سيتم حذف الطلب وإرجاع المنتجات للمخزون بحالتها)')) {
            try {
                await this.apiCall(`/orders/cancel/${id}`, 'DELETE');
                alert('تم إلغاء الطلب بنجاح وتم إرجاع المنتجات للمخزون.');
                document.getElementById('track-order-phone').value = phone;
                this.fetchGuestOrders(); 
                this.fetchProducts();
            } catch(e) {
                alert('لا يمكن الإلغاء، قد يكون الطلب قد شُحن بالفعل أو محذوف!');
            }
        }
    },

    async saveAds() {
        const bannerFile = document.getElementById('admin-banner-img').files[0];
        const sidebarFile = document.getElementById('admin-sidebar-img').files[0];
        const popupFile = document.getElementById('admin-popup-img').files[0];

        if (bannerFile) this.state.ads.banner.img = await this.processImageFile(bannerFile);
        if (sidebarFile) this.state.ads.sidebar.img = await this.processImageFile(sidebarFile);
        if (popupFile) this.state.ads.popup.img = await this.processImageFile(popupFile);

        this.state.ads.banner.link = document.getElementById('admin-banner-link').value;
        this.state.ads.sidebar.link = document.getElementById('admin-sidebar-link').value;
        this.state.ads.popup.link = document.getElementById('admin-popup-link').value;

        try {
            await this.apiCall('/ads', 'POST', this.state.ads);
            const successMsg = document.getElementById('ad-save-success');
            successMsg.style.display = 'block';
            setTimeout(() => successMsg.style.display = 'none', 3000);
            this.applyAds();
        } catch(e) {
            alert("خطأ في حفظ الإعلانات.");
        }
    },

    // --- Media Processing ---
    async processImageFile(file) {
        return new Promise((resolve, reject) => {
            if (!file) return resolve(null);
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (e) => {
                const img = new Image();
                img.src = e.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 800;
                    const scaleSize = MAX_WIDTH / img.width;
                    const w = img.width > MAX_WIDTH ? MAX_WIDTH : img.width;
                    const h = img.width > MAX_WIDTH ? img.height * scaleSize : img.height;
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(canvas.toDataURL('image/jpeg', 0.8));
                };
                img.onerror = reject;
            };
            reader.onerror = reject;
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.init();
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.replace('#', '') || 'home';
        app.navigate(hash);
    });
});
