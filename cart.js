/* =========================================================
   CART POPUP
   - Popup ka HTML ye file khud page mein laga deti hai
   - Cart localStorage mein 'cart' key ke andar save hota hai
   - Format: [{ name, price, img, qty }, ...]
========================================================= */

(function () {

    var KEY = 'cart';
    var cart = [];

    try {
        cart = JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (err) {
        cart = [];
    }


    /* ---------- helpers ---------- */

    function esc(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function money(n) {
        return 'Rs. ' + n.toLocaleString('en-US');
    }

    // "Rs. 1,200" ya "1200" dono se number nikalta hai
    function parsePrice(text) {
        var found = String(text).replace(/,/g, '').match(/\d+(\.\d+)?/);
        return found ? parseFloat(found[0]) : 0;
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(cart));
        } catch (err) { /* storage full ya band ho to ignore */ }
    }


    /* ---------- popup ka HTML ---------- */

    var widget = document.createElement('div');
    widget.className = 'cart-widget';
    widget.innerHTML =
        '<button type="button" class="cart-fab" aria-label="Open cart">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle>' +
                '<path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"></path>' +
            '</svg>' +
            '<span class="cart-count" aria-live="polite">0</span>' +
        '</button>' +

        '<div class="cart-overlay"></div>' +

        '<aside class="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart">' +
            '<div class="cart-header">' +
                '<h2>Your Cart <span class="cart-header-count"></span></h2>' +
                '<button type="button" class="cart-close" aria-label="Close cart">&times;</button>' +
            '</div>' +
            '<div class="cart-items"></div>' +
            '<div class="cart-footer">' +
                '<div class="cart-subtotal"><span>Subtotal</span><strong class="cart-total">Rs. 0</strong></div>' +
                '<a href="checkout.html" class="cart-checkout">Checkout</a>' +
                '<button type="button" class="cart-continue">Continue Shopping</button>' +
                '<button type="button" class="cart-clear">Clear cart</button>' +
            '</div>' +
        '</aside>';

    document.body.appendChild(widget);

    var fab = widget.querySelector('.cart-fab');
    var count = widget.querySelector('.cart-count');
    var overlay = widget.querySelector('.cart-overlay');
    var drawer = widget.querySelector('.cart-drawer');
    var list = widget.querySelector('.cart-items');
    var total = widget.querySelector('.cart-total');
    var headerCount = widget.querySelector('.cart-header-count');


    /* ---------- open / close ---------- */

    function openCart() {
        overlay.classList.add('open');
        drawer.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        overlay.classList.remove('open');
        drawer.classList.remove('open');
        document.body.style.overflow = '';
    }


    /* ---------- cart dikhana ---------- */

    function render() {
        var html = '';
        var sum = 0;
        var items = 0;

        for (var a = 0; a < cart.length; a++) {
            var item = cart[a];
            sum += item.price * item.qty;
            items += item.qty;

            html +=
                '<div class="cart-item">' +
                    (item.img ? '<img class="cart-item-img" src="' + esc(item.img) + '" alt="' + esc(item.name) + '">' : '') +
                    '<div class="cart-item-info">' +
                        '<h4 class="cart-item-name">' + esc(item.name) + '</h4>' +
                        '<p class="cart-item-price">' + money(item.price) + '</p>' +
                        '<div class="cart-qty">' +
                            '<button type="button" data-act="dec" data-index="' + a + '" aria-label="Decrease quantity">&minus;</button>' +
                            '<span>' + item.qty + '</span>' +
                            '<button type="button" data-act="inc" data-index="' + a + '" aria-label="Increase quantity">+</button>' +
                        '</div>' +
                    '</div>' +
                    '<button type="button" class="cart-remove" data-act="remove" data-index="' + a + '" aria-label="Remove item">&times;</button>' +
                '</div>';
        }

        if (!cart.length) {
            html =
                '<div class="cart-empty">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
                        '<circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle>' +
                        '<path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"></path>' +
                    '</svg>' +
                    '<h3>Your cart is empty</h3>' +
                    '<p>Add something tasty to get started</p>' +
                '</div>';
        }

        list.innerHTML = html;
        total.textContent = money(sum);
        count.textContent = items;
        headerCount.textContent = items ? '(' + items + ')' : '';
        drawer.classList.toggle('is-empty', !cart.length);
    }


    /* ---------- cart badlna ---------- */

    function addItem(product) {
        for (var a = 0; a < cart.length; a++) {
            if (cart[a].name === product.name) {
                cart[a].qty += 1;
                afterChange(true);
                return;
            }
        }
        cart.push({ name: product.name, price: product.price, img: product.img, qty: 1 });
        afterChange(true);
    }

    function afterChange(bump) {
        save();
        render();

        if (bump) {
            count.classList.remove('bump');
            void count.offsetWidth;
            count.classList.add('bump');
        }
    }


    /* ---------- button se product ki details nikalna ---------- */

    function readProduct(btn) {

        // option 1: button par data-name, data-price, data-img likhe hon
        if (btn.dataset.name && btn.dataset.price) {
            return {
                name: btn.dataset.name,
                price: parsePrice(btn.dataset.price),
                img: btn.dataset.img || ''
            };
        }

        // option 2: menu card (.product-card)
        var card = btn.closest('.product-card');
        if (card) {
            return {
                name: textOf(card, 'h1'),
                price: parsePrice(textOf(card, 'h3')),
                img: srcOf(card, 'img')
            };
        }

        // option 3: popular card (.popular-card)
        card = btn.closest('.popular-card');
        if (card) {
            return {
                name: textOf(card, '.popular-content h2'),
                price: parsePrice(textOf(card, '.popular-bottom h3')),
                img: srcOf(card, '.popular-image img')
            };
        }

        return null;
    }

    function textOf(parent, selector) {
        var el = parent.querySelector(selector);
        return el ? el.textContent.trim() : '';
    }

    function srcOf(parent, selector) {
        var el = parent.querySelector(selector);
        return el ? el.getAttribute('src') : '';
    }


    /* ---------- clicks ---------- */

    document.addEventListener('click', function (e) {

        // Add to cart buttons
        var addBtn = e.target.closest('.pizza-btn, .popular-bottom button, .add-to-cart');
        if (addBtn) {
            var product = readProduct(addBtn);

            if (product && product.name && product.price) {
                addItem(product);
                openCart();
            } else {
                console.warn('Cart: is button ke card se name ya price nahi mila.');
            }
            return;
        }

        // koi bhi element jis par data-cart-open likha ho (jaise navbar ka Cart link)
        if (e.target.closest('[data-cart-open]')) {
            e.preventDefault();
            openCart();
        }
    });

    fab.addEventListener('click', openCart);
    overlay.addEventListener('click', closeCart);
    widget.querySelector('.cart-close').addEventListener('click', closeCart);
    widget.querySelector('.cart-continue').addEventListener('click', closeCart);

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeCart();
    });

    // quantity + / - aur remove
    list.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-act]');
        if (!btn) return;

        var index = parseInt(btn.dataset.index, 10);
        var act = btn.dataset.act;

        if (act === 'inc') {
            cart[index].qty += 1;
        } else if (act === 'dec') {
            cart[index].qty -= 1;
            if (cart[index].qty <= 0) cart.splice(index, 1);
        } else if (act === 'remove') {
            cart.splice(index, 1);
        }

        afterChange(false);
    });

    widget.querySelector('.cart-clear').addEventListener('click', function () {
        cart = [];
        afterChange(false);
    });

    // doosre tab mein cart badle to yahan bhi update ho jaye
    window.addEventListener('storage', function (e) {
        if (e.key === KEY) {
            try {
                cart = JSON.parse(e.newValue) || [];
            } catch (err) {
                cart = [];
            }
            render();
        }
    });

    render();

})();