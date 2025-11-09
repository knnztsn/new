document.addEventListener('DOMContentLoaded', function () {
    const addProductForm = document.getElementById('addProductForm');
    const productListDiv = document.getElementById('productList');
    const categorySelect = document.getElementById('category');
    const editProductContainer = document.getElementById('editProductContainer');
    const editProductForm = document.getElementById('editProductForm');
    const cancelEditBtn = document.getElementById('cancelEdit');

    // Function to load categories into the select dropdown
    function loadCategories(selectElement) {
        fetch('/api/categories')
            .then(response => response.json())
            .then(categories => {
                selectElement.innerHTML = ''; // Clear existing options
                categories.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category.id;
                    option.textContent = category.name;
                    selectElement.appendChild(option);
                });
            });
    }

    // Function to fetch and display products
    function loadProducts() {
        fetch('/api/products')
            .then(response => response.json())
            .then(products => {
                productListDiv.innerHTML = '<h3>Existing Products</h3>'; // Clear existing list
                const ul = document.createElement('ul');
                products.forEach(product => {
                    const li = document.createElement('li');
                    li.innerHTML = `
                        ${product.name} (${product.code})
                        <button class="edit-btn" data-id="${product.id}">Edit</button>
                        <button class="delete-btn" data-id="${product.id}">Delete</button>
                    `;
                    ul.appendChild(li);
                });
                productListDiv.appendChild(ul);
            });
    }

    // Load products and categories on page load
    loadProducts();
    loadCategories(categorySelect);
    loadCategories(document.getElementById('edit-category'));

    // Handle form submission for adding products
    addProductForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const formData = new FormData(this);

        fetch('/api/products', {
            method: 'POST',
            body: formData,
        })
        .then(response => response.json())
        .then(data => {
            if (data.product) {
                alert('Product added successfully!');
                addProductForm.reset();
                loadProducts(); // Refresh the product list
            } else {
                alert('Error adding product: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('An error occurred while adding the product.');
        });
    });

    // Handle product deletion and editing
    productListDiv.addEventListener('click', function (e) {
        const productId = e.target.dataset.id;

        if (e.target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this product?')) {
                fetch(`/api/products/${productId}`, {
                    method: 'DELETE',
                })
                .then(response => response.json())
                .then(data => {
                    alert(data.message);
                    loadProducts(); // Refresh the product list
                })
                .catch(error => console.error('Error:', error));
            }
        }

        if (e.target.classList.contains('edit-btn')) {
            fetch('/api/products').then(res => res.json()).then(products => {
                const product = products.find(p => p.id === productId);
                if (product) {
                    document.getElementById('edit-id').value = product.id;
                    document.getElementById('edit-name').value = product.name;
                    document.getElementById('edit-code').value = product.code;
                    document.getElementById('edit-description').value = product.description;
                    document.getElementById('edit-colors').value = product.colors.join(', ');

                    const editCategorySelect = document.getElementById('edit-category');
                    Array.from(editCategorySelect.options).forEach(option => {
                        option.selected = product.category.includes(option.textContent);
                    });

                    editProductContainer.style.display = 'block';
                    addProductForm.style.display = 'none';
                }
            });
        }
    });

    // Handle edit form submission
    editProductForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const productId = document.getElementById('edit-id').value;
        const formData = new FormData(this);

        fetch(`/api/products/${productId}`, {
            method: 'PUT',
            body: formData,
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message);
            editProductContainer.style.display = 'none';
            addProductForm.style.display = 'block';
            loadProducts();
        })
        .catch(error => console.error('Error:', error));
    });

    // Handle cancel edit
    cancelEditBtn.addEventListener('click', function() {
        editProductContainer.style.display = 'none';
        addProductForm.style.display = 'block';
    });

    // --- Footer Links Management ---
    const footerLinksForm = document.getElementById('footerLinksForm');

    // Load existing footer links
    fetch('/api/settings')
        .then(response => response.json())
        .then(settings => {
            const socialLinks = settings.socialLinks;
            document.getElementById('twitter').value = socialLinks.twitter;
            document.getElementById('youtube').value = socialLinks.youtube;
            document.getElementById('linkedin').value = socialLinks.linkedin;
            document.getElementById('instagram').value = socialLinks.instagram;
        });

    // Handle footer links form submission
    footerLinksForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());

        fetch('/api/settings', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message);
        })
        .catch(error => console.error('Error:', error));
    });
});
