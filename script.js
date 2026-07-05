// ============================
// DATOS
// ============================

const productosData = [
  { id: 1, nombre: 'Chaqueta Casual', precio: 89, antes: 129, img: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=400&q=80', descuento: '-30%', rating: 5 },
  { id: 2, nombre: 'Polo Urbano', precio: 49, antes: 69, img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80', descuento: '-20%', rating: 4 },
  { id: 3, nombre: 'Vestido Casual', precio: 79, antes: 129, img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80', descuento: '-40%', rating: 5 },
  { id: 4, nombre: 'Moda Infantil', precio: 39, antes: 59, img: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=400&q=80', descuento: '-25%', rating: 4 },
  { id: 5, nombre: 'Zapatillas Deportivas', precio: 119, antes: 169, img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80', descuento: '-30%', rating: 5 },
  { id: 6, nombre: 'Camisa Formal', precio: 69, antes: 99, img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&q=80', descuento: '-30%', rating: 4 },
];

const testimoniosData = [
  { nombre: 'María López', texto: 'Excelente calidad y precios. Compré para toda mi familia y todos quedaron encantados con los productos.', avatar: 'ML', rating: 5 },
  { nombre: 'Carlos Pérez', texto: 'La ropa llegó muy rápido y en perfectas condiciones. El proceso de compra fue muy sencillo y seguro.', avatar: 'CP', rating: 5 },
  { nombre: 'Ana Torres', texto: 'La mejor tienda online que he encontrado. Los precios son increíbles y la atención al cliente es excepcional.', avatar: 'AT', rating: 5 },
  { nombre: 'Lucía García', texto: 'Compré varios conjuntos para mis hijos y la tela es de muy buena calidad. Volveré a comprar sin duda.', avatar: 'LG', rating: 5 },
  { nombre: 'Pedro Ramírez', texto: 'Excelente servicio y variedad de productos. Las tallas son exactas y los envíos muy puntuales.', avatar: 'PR', rating: 4 },
];

// ============================
// ESTADO
// ============================

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentReview = 0;
let reviewInterval;

// ============================
// PRODUCTOS
// ============================

function renderProductos() {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = productosData.map(p => {
    const estrellas = '★'.repeat(p.rating) + '☆'.repeat(5 - p.rating);
    return `
      <div class="producto" data-id="${p.id}">
        <span class="descuento">${p.descuento}</span>
        <div class="producto-imagen">
          <img src="${p.img}" alt="${p.nombre}" loading="lazy">
          <div class="producto-overlay">
            <button onclick="addToCart(${p.id})"><i class="fa-solid fa-cart-plus"></i> Agregar</button>
          </div>
        </div>
        <div class="producto-info">
          <h3>${p.nombre}</h3>
          <div class="producto-precio">
            <span class="precio-antes">S/${p.antes}</span>
            <span class="precio-actual">S/${p.precio}</span>
          </div>
          <div class="producto-rating">${estrellas} <span>(${p.rating})</span></div>
        </div>
      </div>
    `;
  }).join('');
}

// ============================
// TESTIMONIOS
// ============================

function renderTestimonios() {
  const container = document.getElementById('reviewsContainer');
  container.innerHTML = testimoniosData.map(t => `
    <div class="review">
      <div class="review-stars">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
      <p>"${t.texto}"</p>
      <div class="review-author">
        <div class="review-author-avatar">${t.avatar}</div>
        <div>
          <h4>${t.nombre}</h4>
          <span>Cliente verificado</span>
        </div>
      </div>
    </div>
  `).join('');
}

function updateSlider() {
  const reviews = document.querySelectorAll('.review');
  const dots = document.querySelectorAll('.slider-dot');
  const offset = currentReview * (100 / testimoniosData.length);
  document.getElementById('reviewsContainer').style.transform = `translateX(-${currentReview * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === currentReview));
}

function nextReview() {
  const total = testimoniosData.length - Math.floor(getVisibleReviews());
  currentReview = (currentReview + 1) > total ? 0 : currentReview + 1;
  updateSlider();
}

function prevReview() {
  const total = testimoniosData.length - Math.floor(getVisibleReviews());
  currentReview = (currentReview - 1) < 0 ? total : currentReview - 1;
  updateSlider();
}

function getVisibleReviews() {
  return window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;
}

function createDots() {
  const total = Math.ceil(testimoniosData.length / 3);
  const container = document.getElementById('sliderDots');
  container.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => { currentReview = i; updateSlider(); };
    container.appendChild(dot);
  }
}

function startAutoSlider() {
  stopAutoSlider();
  reviewInterval = setInterval(nextReview, 4000);
}

function stopAutoSlider() {
  if (reviewInterval) clearInterval(reviewInterval);
}

// ============================
// CARRITO
// ============================

function addToCart(id) {
  const producto = productosData.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...producto, qty: 1 });
  }
  saveCart();
  renderCart();
  updateCartCount();
  showToast(`"${producto.nombre}" agregado al carrito`, 'success');
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
  updateCartCount();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { removeFromCart(id); return; }
  saveCart();
  renderCart();
  updateCartCount();
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCount').textContent = total;
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  if (cart.length === 0) {
    container.innerHTML = '<p class="cart-empty">Tu carrito está vacío</p>';
    totalEl.textContent = 'S/0.00';
    return;
  }
  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.nombre}">
      <div class="cart-item-info">
        <h4>${item.nombre}</h4>
        <p>S/${item.precio}</p>
        <div class="cart-item-qty">
          <button onclick="changeQty(${item.id}, -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <i class="fa-solid fa-trash-can remove-item" onclick="removeFromCart(${item.id})"></i>
    </div>
  `).join('');
  const total = cart.reduce((sum, item) => sum + item.precio * item.qty, 0);
  totalEl.textContent = `S/${total.toFixed(2)}`;
}

// ============================
// CONTADORES
// ============================

function animateCounters() {
  const counters = document.querySelectorAll('.counter');
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.target);
    const duration = 2000;
    const step = Math.ceil(target / (duration / 16));
    let current = 0;
    const update = () => {
      current += step;
      if (current >= target) {
        counter.textContent = target;
        return;
      }
      counter.textContent = current;
      requestAnimationFrame(update);
    };
    update();
  });
}

// ============================
// TYPEWRITER
// ============================

function typeWriter() {
  const words = ['familia', 'estilo', 'calidad'];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const el = document.querySelector('.typed-text');

  function type() {
    const currentWord = words[wordIndex];
    if (isDeleting) {
      el.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      el.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    if (!isDeleting && charIndex === currentWord.length) {
      isDeleting = true;
      setTimeout(type, 2000);
      return;
    }
    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      setTimeout(type, 500);
      return;
    }
    setTimeout(type, isDeleting ? 60 : 100);
  }
  type();
}

// ============================
// SCROLL REVEAL
// ============================

function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        if (entry.target.classList.contains('stat-item') || entry.target.closest('.estadisticas')) {
          const counters = entry.target.querySelectorAll('.counter');
          if (counters.length > 0) animateCounters();
        }
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => observer.observe(el));
}

// ============================
// HEADER SCROLL
// ============================

function initHeaderScroll() {
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    const btn = document.getElementById('backToTop');
    btn.classList.toggle('visible', window.scrollY > 500);
  });
}

// ============================
// MENÚ MÓVIL
// ============================

function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  const navLinks = document.querySelectorAll('.nav-link');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    nav.classList.toggle('open');
  });
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      nav.classList.remove('open');
    });
  });
}

// ============================
// CARRITO SIDEBAR
// ============================

function initCartSidebar() {
  const icon = document.getElementById('carritoIcon');
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  const closeBtn = document.getElementById('closeCart');
  const open = () => { sidebar.classList.add('open'); overlay.classList.add('open'); };
  const close = () => { sidebar.classList.remove('open'); overlay.classList.remove('open'); };
  icon.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', close);
}

// ============================
// TOAST
// ============================

function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-xmark';
  toast.innerHTML = `<i class="fa-regular ${icon}"></i> ${message}`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ============================
// NEWSLETTER
// ============================

function initNewsletter() {
  document.getElementById('newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input');
    if (input.value) {
      showToast('¡Suscripción exitosa! Revisa tu correo.', 'success');
      input.value = '';
    }
  });
}

// ============================
// SEARCH
// ============================

function initSearch() {
  const input = document.getElementById('searchInput');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      showToast(`Buscando: "${input.value}"`, 'success');
    }
  });
}

// ============================
// BACK TO TOP
// ============================

function initBackToTop() {
  document.getElementById('backToTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ============================
// SLIDER CONTROLS
// ============================

function initSliderControls() {
  document.getElementById('prevReview').addEventListener('click', () => {
    prevReview();
    startAutoSlider();
  });
  document.getElementById('nextReview').addEventListener('click', () => {
    nextReview();
    startAutoSlider();
  });
  const slider = document.querySelector('.testimonial-slider');
  slider.addEventListener('mouseenter', stopAutoSlider);
  slider.addEventListener('mouseleave', startAutoSlider);
}

// ============================
// PRODUCTOS BOTONES
// ============================

function initProductButtons() {
  document.getElementById('productGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const producto = btn.closest('.producto');
    if (!producto) return;
    const id = parseInt(producto.dataset.id);
    addToCart(id);
  });
}

// ============================
// NAVEGACIÓN SUAVE
// ============================

function initSmoothNav() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ============================
// INICIALIZACIÓN
// ============================

document.addEventListener('DOMContentLoaded', () => {
  renderProductos();
  renderTestimonios();
  createDots();
  renderCart();
  updateCartCount();
  typeWriter();
  initScrollReveal();
  initHeaderScroll();
  initMobileMenu();
  initCartSidebar();
  initNewsletter();
  initSearch();
  initBackToTop();
  initSliderControls();
  initProductButtons();
  initSmoothNav();
  startAutoSlider();

  setTimeout(() => {
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) el.classList.add('active');
    });
  }, 100);
});
