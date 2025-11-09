document.addEventListener('DOMContentLoaded', function () {
    const productDetailContainer = document.querySelector('.product-detail-container');
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    // Fetch product data
    fetch('/api/products')
        .then(response => response.json())
        .then(products => {
            const product = products.find(p => p.id === productId);
            if (product) {
                renderProductDetail(product);
                // Update meta tags dynamically
                document.title = `${product.name} - MyLogo`;
                document.querySelector('meta[name="description"]').setAttribute('content', `Detailed information about ${product.name}, including features, colors, and specifications.`);
                document.querySelector('meta[name="keywords"]').setAttribute('content', `${product.name}, product details, modern design`);
            } else {
                productDetailContainer.innerHTML = '<p>Product not found.</p>';
            }
        });

    function renderProductDetail(product) {
        const productHtml = `
            <div class="product-images">
                <div class="main-image">
                    <img src="${product.image}" alt="${product.name}" id="mainImage">
                </div>
                <div class="thumbnail-images">
                    <!-- Thumbnails would be dynamically generated here if available -->
                    <img src="${product.image}" alt="${product.name}" class="active">
                </div>
            </div>
            <div class.product-info">
                <h1>${product.name}</h1>
                <p class="product-code">Code: ${product.code}</p>
                <p>${product.description}</p>
                <div class="color-options">
                    <h4>Color:</h4>
                    ${product.colors.map(color => `<span style="background-color: ${color};" data-color="${color}"></span>`).join('')}
                </div>
                <button class="btn">Add to Cart</button>
            </div>
        `;
        productDetailContainer.innerHTML = productHtml;
    }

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
