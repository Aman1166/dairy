document.addEventListener('DOMContentLoaded', function() {

    // --- CART LOGIC (define this first as it's used everywhere) ---
    let cart = JSON.parse(localStorage.getItem('bhavikCart')) || [];

    function updateCartUI() {
        document.querySelectorAll('.cart-count').forEach(el => {
            if (el) el.innerText = cart.length;
        });
    }

    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span>✅</span> ${message}`;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 100);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    function renderOrderPage() {
        const container = document.getElementById('order-items');
        const totalEl = document.getElementById('order-total');
        if (!container || !totalEl) return;

        container.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:#666; padding:10px;">Your cart is empty.</p>';
        } else {
            cart.forEach((item, index) => {
                const price = parseInt(item.price) || 0;
                const name = item.name || 'Invalid Item';
                const image = item.image || '';
                total += price;
                const div = document.createElement('div');
                div.className = 'summary-item';
                div.innerHTML = `
                    <div class="summary-item-left">
                        <img src="${image}" alt="${name}" class="summary-item-img">
                        <span>${name}</span>
                    </div>
                    <span>₹${price} <span style="cursor:pointer; color:#e63946; margin-left:10px; font-weight:bold;" onclick="removeFromCart(${index})">&times;</span></span>
                `;
                container.appendChild(div);
            });
        }
        totalEl.innerText = '₹' + total;
    }

    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        localStorage.setItem('bhavikCart', JSON.stringify(cart));
        updateCartUI();
        renderOrderPage();
    }
    
    function addToCart(name, price, image) {
        if (!name || !price) return;
        cart.push({ name, price, image });
        localStorage.setItem('bhavikCart', JSON.stringify(cart));
        updateCartUI();
        showToast(`${name} added to cart!`);
        
        if(document.getElementById('order-items')) {
            renderOrderPage();
        }
    }

    // --- INITIALIZE CART ON PAGE LOAD ---
    updateCartUI();
    if (document.getElementById('order-items')) {
        renderOrderPage();
    }


    // --- EVENT LISTENERS ---

    // Hamburger Menu
    const menuToggle = document.querySelector('.menu-toggle');
    const navUl = document.querySelector('nav ul');

    if (menuToggle && navUl) {
        menuToggle.addEventListener('click', () => {
            navUl.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }


    // Global Click Listener for Add to Cart
    document.body.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart')) {
            const btn = e.target;
            const card = btn.closest('.product-card') || btn.closest('.recipe-card');
            if (card) {
                const name = btn.getAttribute('data-name');
                const price = btn.getAttribute('data-price');
                const image = card.querySelector('img')?.src;
                addToCart(name, price, image);
            }
        }
        
        const galleryItem = e.target.closest('.gallery-item');
        if (galleryItem && document.getElementById('galleryModal')?.classList.contains('active')) {
            const name = galleryItem.getAttribute('data-name');
            const price = galleryItem.getAttribute('data-price');
            const image = galleryItem.querySelector('img')?.src;
            addToCart(name, price, image);
        }
    });

    // Contact Form submission
    document.querySelectorAll('.contact-form, .contact-form-new').forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you for your message! We will get back to you soon.');
            this.reset();
        });
    });

    // Scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.product-card, .recipe-card').forEach(card => {
        observer.observe(card);
    });

    // 3D Tilt Effect
    document.querySelectorAll('.product-card, .recipe-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;
            card.style.transition = 'transform 0.1s ease';
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s ease';
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });

    // Navbar & Scroll Progress on scroll
    window.addEventListener('scroll', function() {
        const nav = document.querySelector('nav');
        if (nav) {
            if (window.scrollY > 50) { 
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        }

        const progressBar = document.querySelector('.scroll-progress');
        if (progressBar) {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (winScroll / height) * 100;
            progressBar.style.width = scrolled + "%";
        }
    });

    // Product Details Modal
    const productModal = document.getElementById('productModal');
    if (productModal) {
        const modalImg = document.getElementById('modalImage');
        const modalTitle = document.getElementById('modalTitle');
        const modalDesc = document.getElementById('modalDescription');
        const closeModalBtn = productModal.querySelector('.close-modal');
        const modalOrderBtn = document.getElementById('modalOrderBtn');

        document.querySelectorAll('.product-link, .view-btn').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const card = this.closest('.product-card') || this.closest('.recipe-card');
                if (card) {
                    const addToCartBtn = card.querySelector('.add-to-cart');
                    const img = card.querySelector('img')?.src;
                    const title = card.querySelector('h3')?.innerText;
                    const desc = this.getAttribute('data-description') || 'Experience the fresh and premium quality of our dairy products.';
                    const name = addToCartBtn ? addToCartBtn.getAttribute('data-name') : title;
                    const price = addToCartBtn ? addToCartBtn.getAttribute('data-price') : '0';
                    
                    
                    if(modalImg) modalImg.src = img;
                    if(modalTitle) modalTitle.innerText = title;
                    if(modalDesc) modalDesc.innerText = desc;

                    // Set data on the modal's order button
                    if (modalOrderBtn) {
                        modalOrderBtn.setAttribute('data-name', name);
                        modalOrderBtn.setAttribute('data-price', price);
                        modalOrderBtn.setAttribute('data-image', img);
                    }

                    productModal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                productModal.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        }

        // Handle click on modal's order button
        if (modalOrderBtn) {
            modalOrderBtn.addEventListener('click', function() {
                const name = this.getAttribute('data-name');
                const price = this.getAttribute('data-price');
                const image = this.getAttribute('data-image');
                addToCart(name, price, image);
                window.location.href = 'order.html';
            });
        }
    }

    // Expand/Collapse Products in Home Page
    const expandBtn = document.getElementById('expandProductsBtn');
    if (expandBtn) {
        expandBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const hiddenProducts = document.querySelectorAll('.recipes-section .hidden-product');
            const isExpanded = this.getAttribute('data-expanded') === 'true';

            if (!isExpanded) {
                hiddenProducts.forEach(card => card.style.display = 'block');
                this.innerText = 'View Less';
                this.setAttribute('data-expanded', 'true');
            } else {
                hiddenProducts.forEach(card => card.style.display = 'none');
                this.innerText = 'View all Products';
                this.setAttribute('data-expanded', 'false');
            }
        });
    }

    // Gallery Modal
    const galleryModal = document.getElementById('galleryModal');
    if (galleryModal) {
        const viewAllBtn = document.getElementById('viewAllProductBtn');
        const closeGalleryBtn = galleryModal.querySelector('.close-gallery');

        if (viewAllBtn) {
            viewAllBtn.addEventListener('click', (e) => {
                e.preventDefault();
                galleryModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }

        if (closeGalleryBtn) {
            closeGalleryBtn.addEventListener('click', () => {
                galleryModal.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        }
    }

    // Checkout Form Handling
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            if (cart.length === 0) {
                alert('Your cart is empty! Please add some products first.');
                return;
            }
            let total = 0;
            cart.forEach(item => total += (parseInt(item.price) || 0));
            alert(`Order Placed Successfully! 🎉\n\nTotal Payment: ₹${total}\n\nThank you for shopping with Bhavik Dairy.`);
            cart = [];
            localStorage.removeItem('bhavikCart');
            updateCartUI();
            renderOrderPage();
            this.reset();
        });
    }

    // Footer Modals (Privacy & Terms)
    const privacyModal = document.getElementById('privacyModal');
    const termsModal = document.getElementById('termsModal');
    const privacyBtn = document.getElementById('privacyBtn');
    const imageViewerModal = document.getElementById('imageViewerModal');
    const termsBtn = document.getElementById('termsBtn');
    const closePrivacy = document.querySelector('.close-privacy');
    const closeTerms = document.querySelector('.close-terms');

    function openModal(modal) {
        if(modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeModal(modal) {
        if(modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    if(privacyBtn) privacyBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(privacyModal); });
    if(termsBtn) termsBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(termsModal); });
    
    if(closePrivacy) closePrivacy.addEventListener('click', () => closeModal(privacyModal));
    if(closeTerms) closeTerms.addEventListener('click', () => closeModal(termsModal));

    window.addEventListener('click', (e) => {
        if (e.target === privacyModal) closeModal(privacyModal);
        if (e.target === termsModal) closeModal(termsModal);
        if (e.target === productModal) closeModal(productModal);
        if (e.target === galleryModal) closeModal(galleryModal);
        if (e.target === imageViewerModal) closeModal(imageViewerModal);
    });

    // Certificate Image Viewer Modal
    if (imageViewerModal) {
        const fullImageView = document.getElementById('fullImageView');
        const closeViewerBtn = imageViewerModal.querySelector('.close-viewer');

        document.querySelectorAll('.certificates-grid .grid-card').forEach(card => {
            card.addEventListener('click', function() {
                const imgSrc = this.querySelector('img').src;
                if (fullImageView) {
                    fullImageView.src = imgSrc;
                }
                openModal(imageViewerModal);
            });
        });

        if (closeViewerBtn) {
            closeViewerBtn.addEventListener('click', () => closeModal(imageViewerModal));
        }
    }
});