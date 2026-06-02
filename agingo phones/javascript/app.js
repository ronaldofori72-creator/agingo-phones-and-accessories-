/* ==========================================================================
   AGINGO PHONES & ACCESSORIES - APPLICATION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Systems
    initCartEngine();
    initContactRouter();
    initCatalogSearchAndFilter();
});

// Global Operations Configuration
const COMPANY_WHATSAPP_NODE = "233557719123";

/* ==========================================================================
   1. SHOPPING CART ENGINE (LOCALSTORAGE COMPATIBILITY)
   ========================================================================== */
// Maintain compatibility with both current & legacy keys so no user carts are wiped
let cart = JSON.parse(localStorage.getItem('agingo_cart_db')) || 
           JSON.parse(localStorage.getItem('ronix_cart_db')) || [];

function initCartEngine() {
    updateCartIconCounter();

    // Bind "Add to Cart" Actions across all catalog grids
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            if (!card) return;
            
            const product = {
                id: card.dataset.id,
                name: card.dataset.name,
                price: parseFloat(card.dataset.price),
                image: card.dataset.image || 'img/logo A.jpeg',
                spec: card.querySelector('.product-spec') ? card.querySelector('.product-spec').textContent : '',
                quantity: 1
            };
            addToCart(product);
        });
    });

    // If currently rendering in the Cart View workspace
    if (document.getElementById('cart-items-container')) {
        renderCartWorkspace();
        const checkoutBtn = document.getElementById('whatsapp-checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', processCorporateCheckout);
        }
    }
}

function addToCart(selectedProduct) {
    const matchingItemIndex = cart.findIndex(item => item.id === selectedProduct.id);

    if (matchingItemIndex > -1) {
        cart[matchingItemIndex].quantity += 1;
    } else {
        cart.push(selectedProduct);
    }

    synchronizeCartDatabase();
    
    // Trigger our custom premium Toast notification instead of standard browser alert!
    showPremiumToast(
        `<i class="fas fa-check-circle success-icon"></i>`,
        `Added to Cart`,
        `${selectedProduct.name} successfully linked.`
    );
}

function synchronizeCartDatabase() {
    localStorage.setItem('agingo_cart_db', JSON.stringify(cart));
    localStorage.setItem('ronix_cart_db', JSON.stringify(cart)); // Mirror for safety
    updateCartIconCounter();
}

function updateCartIconCounter() {
    const counterElement = document.getElementById('cart-count');
    if (counterElement) {
        const structuralSum = cart.reduce((total, item) => total + item.quantity, 0);
        counterElement.textContent = structuralSum;
    }
}

/* ==========================================================================
   2. DYNAMIC REALTIME CART CONTENT RENDERING
   ========================================================================== */
function renderCartWorkspace() {
    const displayContainer = document.getElementById('cart-items-container');
    const subtotalDisplay = document.getElementById('summary-subtotal');
    const totalDisplay = document.getElementById('summary-total');

    if (!displayContainer || !subtotalDisplay || !totalDisplay) return;

    if (cart.length === 0) {
        displayContainer.innerHTML = `
            <div class="empty-cart-message">
                <i class="fas fa-shopping-basket" style="font-size: 3.5rem; margin-bottom: 20px; color: var(--border-color); display: block;"></i>
                <p style="color: var(--text-secondary); font-size: 1.05rem;">Your shopping cart is currently empty.</p>
                <a href="shop.html" style="color: var(--accent-blue); display: inline-block; margin-top: 15px; font-weight: 700; text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.5px;">Browse Apple Catalog →</a>
            </div>`;
        subtotalDisplay.textContent = "GH₵0";
        totalDisplay.textContent = "GH₵0";
        return;
    }

    displayContainer.innerHTML = '';
    let financialAggregator = 0;

    cart.forEach(item => {
        const productTotalValue = item.price * item.quantity;
        financialAggregator += productTotalValue;

        const cartItemMarkup = document.createElement('div');
        cartItemMarkup.className = 'cart-item';
        cartItemMarkup.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p class="product-spec" style="font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 4px;">${item.spec || ''}</p>
                <p class="item-price">GH₵${item.price.toLocaleString()}</p>
            </div>
            <div class="quantity-controls">
                <button class="qty-btn minus" data-id="${item.id}">-</button>
                <span class="qty-display">${item.quantity}</span>
                <button class="qty-btn plus" data-id="${item.id}">+</button>
            </div>
            <button class="remove-item-btn" data-id="${item.id}"><i class="fas fa-trash-alt"></i></button>
        `;
        displayContainer.appendChild(cartItemMarkup);
    });

    subtotalDisplay.textContent = `GH₵${financialAggregator.toLocaleString()}`;
    totalDisplay.textContent = `GH₵${financialAggregator.toLocaleString()}`;

    bindInteractiveCartControls();
}

function bindInteractiveCartControls() {
    // Quantity Increment Modifiers
    document.querySelectorAll('.qty-btn.plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.target.dataset.id;
            const item = cart.find(i => i.id === targetId);
            if (item) item.quantity += 1;
            synchronizeCartDatabase();
            renderCartWorkspace();
        });
    });

    // Quantity Decrement Modifiers
    document.querySelectorAll('.qty-btn.minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.target.dataset.id;
            const item = cart.find(i => i.id === targetId);
            if (item && item.quantity > 1) {
                item.quantity -= 1;
            } else if (item && item.quantity === 1) {
                cart = cart.filter(i => i.id !== targetId);
            }
            synchronizeCartDatabase();
            renderCartWorkspace();
        });
    });

    // Total Line Item Eviction Targets
    document.querySelectorAll('.remove-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.currentTarget.dataset.id;
            cart = cart.filter(i => i.id !== targetId);
            synchronizeCartDatabase();
            renderCartWorkspace();
        });
    });
}

/* ==========================================================================
   3. SECURE CHECKOUT OUTBOUND ROUTING DATA PROCESSING
   ========================================================================== */
function processCorporateCheckout() {
    if (cart.length === 0) {
        showPremiumToast(`<i class="fas fa-exclamation-triangle" style="color: var(--accent-red)"></i>`, "Cart is Empty", "Please select items first.");
        return;
    }

    let trackingTextBuilder = `=========================\n`;
    trackingTextBuilder += ` *AGINGO PHONES ORDER* \n`;
    trackingTextBuilder += `=========================\n\n`;

    let billingGrandTotal = 0;

    cart.forEach((item, sequentialIndex) => {
        const itemAggregateCost = item.price * item.quantity;
        billingGrandTotal += itemAggregateCost;
        trackingTextBuilder += `${sequentialIndex + 1}. Device: *${item.name}*\n`;
        if (item.spec) {
            trackingTextBuilder += `   Specs: ${item.spec}\n`;
        }
        trackingTextBuilder += `   Quantity: ${item.quantity}\n`;
        trackingTextBuilder += `   Rate: GH₵${item.price.toLocaleString()}\n`;
        trackingTextBuilder += `   Subtotal: GH₵${itemAggregateCost.toLocaleString()}\n\n`;
    });

    trackingTextBuilder += `-------------------------\n`;
    trackingTextBuilder += `*Total Order Value:* *GH₵${billingGrandTotal.toLocaleString()}*\n`;
    trackingTextBuilder += `-------------------------\n\n`;
    trackingTextBuilder += `_Hello Agingo Phones, I would like to confirm the order above. Please arrange delivery and payment logistics._`;

    const encryptedPayload = encodeURIComponent(trackingTextBuilder);
    const routingURLNode = `https://wa.me/${COMPANY_WHATSAPP_NODE}?text=${encryptedPayload}`;

    // Clear cart upon checkout confirmation
    cart = [];
    synchronizeCartDatabase();
    
    // Render empty state
    renderCartWorkspace();

    window.open(routingURLNode, '_blank');
}

/* ==========================================================================
   4. DYNAMIC CLIENT-SIDE SEARCH & SIDEBAR CATEGORY FILTER ENGINE
   ========================================================================== */
function initCatalogSearchAndFilter() {
    const searchInput = document.getElementById('search-input');
    const categoryLinks = document.querySelectorAll('.sidebar ul li a');
    const productCards = document.querySelectorAll('.catalog-grid .product-card');

    if (!productCards.length) return; // Only execute if product catalog grid is visible

    let activeQuery = '';
    let activeCategory = 'all';

    // 1. Search Bar Keypress Input
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            activeQuery = e.target.value.toLowerCase().trim();
            applyCombinedFilters();
        });
    }

    // 2. Sidebar Category Select Actions
    categoryLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active tags and set clicked link active
            categoryLinks.forEach(l => l.classList.remove('active-category'));
            link.classList.add('active-category');

            // Resolve target filter word
            const hrefTarget = link.getAttribute('href');
            if (hrefTarget === 'shop.html' || link.textContent.toLowerCase().includes('all')) {
                activeCategory = 'all';
            } else {
                activeCategory = link.textContent.toLowerCase().trim();
            }

            applyCombinedFilters();
        });
    });

    function applyCombinedFilters() {
        productCards.forEach(card => {
            const productName = card.dataset.name ? card.dataset.name.toLowerCase() : card.querySelector('h3').textContent.toLowerCase();
            const productSpec = card.querySelector('.product-spec') ? card.querySelector('.product-spec').textContent.toLowerCase() : '';
            const productPrice = card.dataset.price ? card.dataset.price.toLowerCase() : '';
            
            // Category checking (does name/category match click tags?)
            let categoryMatch = false;
            if (activeCategory === 'all') {
                categoryMatch = true;
            } else if (activeCategory.includes('15 series') && (productName.includes('15') || productSpec.includes('15'))) {
                categoryMatch = true;
            } else if (activeCategory.includes('14 series') && (productName.includes('14') || productSpec.includes('14'))) {
                categoryMatch = true;
            } else if (activeCategory.includes('13 series') && (productName.includes('13') || productSpec.includes('13'))) {
                categoryMatch = true;
            } else if (activeCategory.includes('accessories') && !productName.includes('iphone') && !productName.includes('ipad')) {
                categoryMatch = true;
            } else if (activeCategory.includes('laptops') && (productName.includes('macbook') || productName.includes('laptop') || productSpec.includes('laptop'))) {
                categoryMatch = true;
            } else if (activeCategory.includes('watches') && (productName.includes('watch') || productName.includes('iwatch') || productSpec.includes('watch'))) {
                categoryMatch = true;
            } else if (productName.includes(activeCategory) || productSpec.includes(activeCategory)) {
                categoryMatch = true;
            }

            // Keyword query match
            const queryMatch = productName.includes(activeQuery) || 
                               productSpec.includes(activeQuery) || 
                               productPrice.includes(activeQuery);

            // Display card if it meets both filters
            if (categoryMatch && queryMatch) {
                card.style.display = 'flex';
                card.style.animation = 'fadeInUp 0.4s ease forwards';
            } else {
                card.style.display = 'none';
            }
        });
    }
}

/* ==========================================================================
   5. CONTACT FORM TO WHATSAPP INQUIRY
   ========================================================================== */
function initContactRouter() {
    const primaryFormNode = document.getElementById('contactForm');
    if (!primaryFormNode) return;

    primaryFormNode.addEventListener('submit', (e) => {
        e.preventDefault();

        const formClientName = document.getElementById('clientName').value;
        const formClientPhone = document.getElementById('clientPhone').value;
        const formClientMessage = document.getElementById('clientMessage').value;

        let inquiryTextBuilder = `=========================\n`;
        inquiryTextBuilder += ` *AGINGO INQUIRY ROUTER* \n`;
        inquiryTextBuilder += `=========================\n\n`;
        inquiryTextBuilder += `*Sender Name:* ${formClientName}\n`;
        inquiryTextBuilder += `*Sender WhatsApp:* ${formClientPhone}\n\n`;
        inquiryTextBuilder += `*Inquiry / Message:*\n${formClientMessage}\n\n`;
        inquiryTextBuilder += `-------------------------\n`;
        inquiryTextBuilder += `_Sent via Agingo Phones Portal_`;

        const encryptedInquiryPayload = encodeURIComponent(inquiryTextBuilder);
        const externalDispatchTarget = `https://wa.me/${COMPANY_WHATSAPP_NODE}?text=${encryptedInquiryPayload}`;

        window.open(externalDispatchTarget, '_blank');
        primaryFormNode.reset();
        
        showPremiumToast(
            `<i class="fab fa-whatsapp" style="color: var(--accent-green)"></i>`,
            `Message Prepared`,
            `Dispatched to WhatsApp Node.`
        );
    });
}

/* ==========================================================================
   6. PREMIUM METALLIC TOAST NOTIFICATIONS MANAGER
   ========================================================================== */
function showPremiumToast(iconHtml, title, messageText) {
    // Resolve or build global toast container
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    }

    // Build specific toast notification element
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = `
        ${iconHtml}
        <div class="toast-details">
            <h5>${title}</h5>
            <p>${messageText}</p>
        </div>
    `;

    toastContainer.appendChild(toast);

    // Slide in
    setTimeout(() => {
        toast.classList.add('show');
    }, 50);

    // Slide out and remove from DOM after 3.5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 500);
    }, 3500);
}