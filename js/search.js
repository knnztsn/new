document.addEventListener('DOMContentLoaded', function () {
    const searchResultsGrid = document.getElementById('search-results');
    const urlParams = new URLSearchParams(window.location.search);
    const searchTerm = urlParams.get('q').toLowerCase();

    fetch('/api/products')
        .then(response => response.json())
        .then(products => {
            const filteredProducts = products.filter(product =>
                product.name.toLowerCase().includes(searchTerm) ||
                product.code.toLowerCase().includes(searchTerm)
            );

            searchResultsGrid.classList.add('active');
            if (filteredProducts.length > 0) {
                filteredProducts.forEach(product => {
                    const productCard = document.createElement('a');
                    productCard.href = `product.html?id=${product.id}`;
                    productCard.classList.add('product-card');
                    productCard.innerHTML = `
                        <img src="${product.image}" alt="${product.name}">
                        <h4>${product.name}</h4>
                        <p>${product.code}</p>
                    `;
                    searchResultsGrid.appendChild(productCard);
                });
            } else {
                searchResultsGrid.innerHTML = '<p>No products found.</p>';
            }
        });
});
