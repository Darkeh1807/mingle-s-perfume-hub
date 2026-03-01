/**
 * Mingle's Closet - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  lucide.createIcons();

  // Initialize modules
  initTheme();
  initHeader();
  initMobileMenu();
  initScrollAnimations();
  initCart();
});

/**
 * Header Scroll Effect
 */
function initHeader() {
  const header = document.querySelector('.header');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/**
 * Mobile Menu Toggle
 */
function initMobileMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  
  if (!toggle || !mobileMenu) return;

  toggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('active');
    mobileMenu.classList.toggle('active');
    
    // Toggle menu icon
    const icon = toggle.querySelector('i');
    if (icon) {
      icon.setAttribute('data-lucide', isOpen ? 'menu' : 'x');
      lucide.createIcons();
    }
    
    // Prevent scroll
    document.body.style.overflow = isOpen ? '' : 'hidden';
  });

  // Close menu on link click
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
      const icon = toggle.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', 'menu');
        lucide.createIcons();
      }
    });
  });
}

/**
 * Intersection Observer for Animations
 */
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    observer.observe(el);
  });
}

/**
 * Cart
 */
function initCart() {
  const WHATSAPP_NUMBER = '233533913032'; // +233 (Ghana) + number without leading 0

  // State
  const cart = []; // [{ name, price, priceNum, imgSrc, qty }]

  // Elements
  const countEl      = document.querySelector('.cart-count');
  const cartPanel    = document.getElementById('cart-panel');
  const cartOverlay  = document.getElementById('cart-overlay');
  const cartClose    = document.getElementById('cart-close');
  const cartItemsEl  = document.getElementById('cart-items');
  const cartFooter   = document.getElementById('cart-footer');
  const cartTotalEl  = document.getElementById('cart-total-price');
  const cartWA       = document.getElementById('cart-whatsapp');

  // Open / close panel
  function openCart() {
    cartPanel.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    lucide.createIcons();
  }

  function closeCart() {
    cartPanel.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.cart-toggle').forEach(btn => {
    btn.addEventListener('click', openCart);
  });
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  // Add to cart
  document.querySelectorAll('.quick-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const card     = btn.closest('.product-card');
      const name     = card.querySelector('.product-name').textContent.trim();
      const price    = card.querySelector('.product-price').textContent.trim();
      const priceNum = parseFloat(price.replace(/[^0-9.]/g, ''));
      const imgSrc   = card.querySelector('.product-image img').src;

      const existing = cart.find(i => i.name === name);
      if (existing) {
        existing.qty++;
      } else {
        cart.push({ name, price, priceNum, imgSrc, qty: 1 });
      }

      renderCart();

      // Button feedback
      btn.style.backgroundColor = '#C5A059';
      btn.style.color = '#FFFFFF';
      const icon = btn.querySelector('i');
      icon.setAttribute('data-lucide', 'check');
      lucide.createIcons();
      setTimeout(() => {
        btn.style.backgroundColor = '';
        btn.style.color = '';
        icon.setAttribute('data-lucide', 'plus');
        lucide.createIcons();
      }, 1500);
    });
  });

  // Render cart panel
  function renderCart() {
    // Update badge
    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
    countEl.textContent = totalQty;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Your bag is empty.</p>';
      cartFooter.classList.remove('visible');
      return;
    }

    cartItemsEl.innerHTML = cart.map((item, idx) => `
      <div class="cart-item" data-idx="${idx}">
        <img class="cart-item-img" src="${item.imgSrc}" alt="${item.name}">
        <div class="cart-item-info">
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-price">${item.price}</p>
          <div class="cart-item-controls">
            <button class="qty-btn" data-action="dec" data-idx="${idx}">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-idx="${idx}">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-idx="${idx}" aria-label="Remove ${item.name}">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    `).join('');

    // Total
    const total = cart.reduce((sum, i) => sum + i.priceNum * i.qty, 0);
    cartTotalEl.textContent = '$' + total.toFixed(2);
    cartFooter.classList.add('visible');

    // Qty & remove events
    cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx    = parseInt(btn.dataset.idx);
        const action = btn.dataset.action;
        if (action === 'inc') {
          cart[idx].qty++;
        } else {
          cart[idx].qty--;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
        }
        renderCart();
        lucide.createIcons();
      });
    });

    cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        cart.splice(parseInt(btn.dataset.idx), 1);
        renderCart();
        lucide.createIcons();
      });
    });

    lucide.createIcons();
  }

  // WhatsApp order
  cartWA.addEventListener('click', () => {
    if (cart.length === 0) return;

    const lines = cart.map(i => `• ${i.name} x${i.qty} — ${i.price}`).join('\n');
    const total = cart.reduce((sum, i) => sum + i.priceNum * i.qty, 0);
    const msg   = `Hello Mingle's Closet,\n\nI'd like to place an order:\n\n${lines}\n\n*Total: $${total.toFixed(2)}*\n\nPlease confirm availability. Thank you!`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  });
}

/**
 * Theme Toggle (Light / Dark)
 */
function initTheme() {
  const btn  = document.querySelector('.theme-toggle');
  const html = document.documentElement;

  function applyTheme(dark) {
    if (dark) {
      html.setAttribute('data-theme', 'dark');
      btn.innerHTML = '<i data-lucide="sun"></i>';
    } else {
      html.removeAttribute('data-theme');
      btn.innerHTML = '<i data-lucide="moon"></i>';
    }
    lucide.createIcons();
  }

  // Restore saved preference on load
  applyTheme(localStorage.getItem('theme') === 'dark');

  btn.addEventListener('click', () => {
    const isDark = html.getAttribute('data-theme') === 'dark';
    localStorage.setItem('theme', isDark ? 'light' : 'dark');
    applyTheme(!isDark);
  });
}

