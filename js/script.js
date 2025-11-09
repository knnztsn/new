document.addEventListener('DOMContentLoaded', function () {
    // Load Banners
    fetch('/api/banners')
        .then(response => response.json())
        .then(banners => {
            const mainBanner = document.getElementById('main-banner');
            mainBanner.innerHTML = `
                <div class="banner-slider">
                    ${banners.mainBanners.map(banner => `
                        <div class="slide">
                            <img src="${banner.image}" alt="${banner.title}">
                            <div class="banner-caption">
                                <h2>${banner.title}</h2>
                                <p>${banner.description}</p>
                                <a href="${banner.link}" class="btn">Learn More</a>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="slider-controls">
                    <button class="prev">&#10094;</button>
                    <button class="next">&#10095;</button>
                </div>
            `;

            const adBanner = document.getElementById('ad-banner');
            adBanner.innerHTML = `
                <div class="ad-slider">
                    ${banners.adBanners.map(banner => `
                        <div class="ad-slide">
                            <div class="ad-image">
                                <img src="${banner.image}" alt="${banner.title}">
                            </div>
                            <div class="ad-text">
                                <h3>${banner.title}</h3>
                                <p>${banner.text}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="ad-slider-controls">
                    <button class="ad-prev">&#10094;</button>
                    <button class="ad-next">&#10095;</button>
                </div>
            `;

            // Initialize sliders after loading banners
            initializeSliders();
        });

    function initializeSliders() {
        const slider = document.querySelector('.banner-slider');
        if (slider) {
            const slides = document.querySelectorAll('.slide');
            const prevButton = document.querySelector('.prev');
            const nextButton = document.querySelector('.next');
            let currentIndex = 0;

            function goToSlide(index) {
                if (index < 0) index = slides.length - 1;
                else if (index >= slides.length) index = 0;
                slider.style.transform = `translateX(-${index * 100}%)`;
                currentIndex = index;
            }

            prevButton.addEventListener('click', () => goToSlide(currentIndex - 1));
            nextButton.addEventListener('click', () => goToSlide(currentIndex + 1));
        }

        const adSlider = document.querySelector('.ad-slider');
        if (adSlider) {
            const adSlides = document.querySelectorAll('.ad-slide');
            const adPrevButton = document.querySelector('.ad-prev');
            const adNextButton = document.querySelector('.ad-next');
            let adCurrentIndex = 0;

            function goToAdSlide(index) {
                if (index < 0) index = adSlides.length - 1;
                else if (index >= adSlides.length) index = 0;
                adSlider.style.transform = `translateX(-${index * 100}%)`;
                adCurrentIndex = index;
            }

            adPrevButton.addEventListener('click', () => goToAdSlide(adCurrentIndex - 1));
            adNextButton.addEventListener('click', () => goToAdSlide(adCurrentIndex + 1));
        }
    }

    // Dynamic Categories & Products
    const navLinks = document.getElementById('nav-links');
    const productTabsContainer = document.getElementById('product-tabs');
    const productGridsContainer = document.getElementById('product-grids');

    fetch('/api/categories')
        .then(response => response.json())
        .then(categories => {
            // Populate nav links and product tabs/grids
            categories.forEach((category, index) => {
                if (!category.parent) { // Main categories for nav and tabs
                    const li = document.createElement('li');
                    li.innerHTML = `<a href="#${category.id}">${category.name}</a>`;
                    navLinks.appendChild(li);

                    const button = document.createElement('button');
                    button.classList.add('tab-link');
                    if (index === 0) button.classList.add('active');
                    button.dataset.tab = category.id;
                    button.textContent = category.name;
                    productTabsContainer.appendChild(button);

                    const grid = document.createElement('div');
                    grid.classList.add('product-grid');
                    if (index === 0) grid.classList.add('active');
                    grid.id = category.id;
                    productGridsContainer.appendChild(grid);
                }
            });

            // Add tab functionality after tabs are created
            const tabLinks = document.querySelectorAll('.tab-link');
            tabLinks.forEach(tab => {
                tab.addEventListener('click', () => {
                    const tabId = tab.dataset.tab;
                    tabLinks.forEach(link => link.classList.remove('active'));
                    tab.classList.add('active');

                    const productGrids = document.querySelectorAll('.product-grid');
                    productGrids.forEach(grid => {
                        grid.classList.remove('active');
                        if (grid.id === tabId) {
                            grid.classList.add('active');
                        }
                    });
                });
            });

            // Load products after everything is set up
            loadProducts(categories);
        });

    function loadProducts(categories) {
        fetch('/api/products')
            .then(response => response.json())
            .then(products => {
                products.forEach(product => {
                    const productCard = document.createElement('a');
                    productCard.href = `product.html?id=${product.id}`;
                    productCard.classList.add('product-card');
                    productCard.innerHTML = `
                        <img src="${product.image}" alt="${product.name}">
                        <h4>${product.name}</h4>
                        <p>${product.code}</p>
                    `;

                    product.category.forEach(catId => {
                        const grid = document.getElementById(catId);
                        if(grid) {
                             grid.appendChild(productCard.cloneNode(true));
                        }
                    });
                });
            });
    }

    // Load blog posts
    fetch('/api/blog')
        .then(response => response.json())
        .then(posts => {
            const blogGrid = document.querySelector('.blog-grid');
            posts.forEach(post => {
                const blogPost = document.createElement('div');
                blogPost.classList.add('blog-post');
                blogPost.innerHTML = `
                    <img src="${post.image}" alt="${post.title}">
                    <div class="blog-post-content">
                        <h3>${post.title}</h3>
                        <p>${post.excerpt}</p>
                        <a href="${post.url}">Read More</a>
                    </div>
                `;
                blogGrid.appendChild(blogPost);
            });
        });

    // Search functionality
    const searchInput = document.querySelector('.search-box input');
    const searchButton = document.querySelector('.search-box button');

    const performSearch = () => {
        const searchTerm = searchInput.value.trim().toLowerCase();
        if (searchTerm) {
            window.location.href = `search.html?q=${encodeURIComponent(searchTerm)}`;
        }
    };

    searchButton.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    // Load settings
    fetch('/api/settings')
        .then(response => response.json())
        .then(settings => {
            // Social media links
            const socialIcons = document.getElementById('social-icons');
            const socialLinks = settings.socialLinks;
            socialIcons.innerHTML = `
                <li><a href="${socialLinks.twitter}" target="_blank"><i class="fab fa-twitter"></i></a></li>
                <li><a href="${socialLinks.youtube}" target="_blank"><i class="fab fa-youtube"></i></a></li>
                <li><a href="${socialLinks.linkedin}" target="_blank"><i class="fab fa-linkedin"></i></a></li>
                <li><a href="${socialLinks.instagram}" target="_blank"><i class="fab fa-instagram"></i></a></li>
            `;

            // Contact info
            const contactInfo = document.querySelector('.contact-info');
            contactInfo.innerHTML = `
                <a href="mailto:${settings.contactInfo.email}">${settings.contactInfo.email}</a>
                <a href="https://wa.me/${settings.contactInfo.whatsapp}">WhatsApp</a>
            `;
        });
});
