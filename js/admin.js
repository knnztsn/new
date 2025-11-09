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

    // --- Settings Management ---
    const settingsForm = document.getElementById('settingsForm');

    // Load existing settings
    fetch('/api/settings')
        .then(response => response.json())
        .then(settings => {
            document.getElementById('email').value = settings.contactInfo.email;
            document.getElementById('whatsapp').value = settings.contactInfo.whatsapp;
            document.getElementById('twitter').value = settings.socialLinks.twitter;
            document.getElementById('youtube').value = settings.socialLinks.youtube;
            document.getElementById('linkedin').value = settings.socialLinks.linkedin;
            document.getElementById('instagram').value = settings.socialLinks.instagram;
        });

    // Handle settings form submission
    settingsForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = {
            contactInfo: {
                email: formData.get('email'),
                whatsapp: formData.get('whatsapp')
            },
            socialLinks: {
                twitter: formData.get('twitter'),
                youtube: formData.get('youtube'),
                linkedin: formData.get('linkedin'),
                instagram: formData.get('instagram')
            }
        };

        fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        })
        .then(response => response.json())
        .then(data => alert(data.message))
        .catch(error => console.error('Error:', error));
    });

    // --- Banner Management ---
    const mainBannersList = document.getElementById('mainBannersList');
    const adBannersList = document.getElementById('adBannersList');
    const addMainBannerForm = document.getElementById('addMainBannerForm');
    const addAdBannerForm = document.getElementById('addAdBannerForm');

    function loadBanners() {
        fetch('/api/banners')
            .then(response => response.json())
            .then(banners => {
                mainBannersList.innerHTML = '<h3>Main Banners</h3>';
                banners.mainBanners.forEach(banner => {
                    mainBannersList.innerHTML += `<div>${banner.title} <button data-id="${banner.id}" class="delete-main-banner">Delete</button></div>`;
                });

                adBannersList.innerHTML = '<h3>Ad Banners</h3>';
                banners.adBanners.forEach(banner => {
                    adBannersList.innerHTML += `<div>${banner.title} <button data-id="${banner.id}" class="delete-ad-banner">Delete</button></div>`;
                });
            });
    }
    loadBanners();

    addMainBannerForm.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        fetch('/api/banners/main', { method: 'POST', body: formData })
            .then(() => {
                loadBanners();
                e.target.reset();
            });
    });

    addAdBannerForm.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        fetch('/api/banners/ad', { method: 'POST', body: formData })
            .then(() => {
                loadBanners();
                e.target.reset();
            });
    });

    document.addEventListener('click', e => {
        if (e.target.matches('.delete-main-banner')) {
            const id = e.target.dataset.id;
            fetch(`/api/banners/main/${id}`, { method: 'DELETE' }).then(loadBanners);
        }
        if (e.target.matches('.delete-ad-banner')) {
            const id = e.target.dataset.id;
            fetch(`/api/banners/ad/${id}`, { method: 'DELETE' }).then(loadBanners);
        }
    });

    // --- Category Management ---
    const categoriesList = document.getElementById('categoriesList');
    const addCategoryForm = document.getElementById('addCategoryForm');
    const categoryParentSelect = addCategoryForm.querySelector('select[name="parent"]');

    function loadCategoriesForManagement() {
        fetch('/api/categories')
            .then(response => response.json())
            .then(categories => {
                categoriesList.innerHTML = '';
                categoryParentSelect.innerHTML = '<option value="">None (Main Category)</option>';

                const mainCategories = categories.filter(c => !c.parent);
                mainCategories.forEach(mc => {
                    const option = document.createElement('option');
                    option.value = mc.id;
                    option.textContent = mc.name;
                    categoryParentSelect.appendChild(option);

                    let categoryHTML = `<div><strong>${mc.name}</strong> <button data-id="${mc.id}" class="delete-category">Delete</button></div>`;
                    const subCategories = categories.filter(sc => sc.parent === mc.id);
                    if (subCategories.length > 0) {
                        categoryHTML += '<ul>';
                        subCategories.forEach(sc => {
                            categoryHTML += `<li>${sc.name} <button data-id="${sc.id}" class="delete-category">Delete</button></li>`;
                        });
                        categoryHTML += '</ul>';
                    }
                    categoriesList.innerHTML += categoryHTML;
                });
            });
    }
    loadCategoriesForManagement();

    addCategoryForm.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        fetch('/api/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }).then(() => {
            loadCategoriesForManagement();
            e.target.reset();
        });
    });

    document.addEventListener('click', e => {
        if (e.target.matches('.delete-main-banner')) {
            const id = e.target.dataset.id;
            fetch(`/api/banners/main/${id}`, { method: 'DELETE' }).then(loadBanners);
        }
        if (e.target.matches('.delete-ad-banner')) {
            const id = e.target.dataset.id;
            fetch(`/api/banners/ad/${id}`, { method: 'DELETE' }).then(loadBanners);
        }
        if (e.target.matches('.delete-category')) {
            const id = e.target.dataset.id;
            fetch(`/api/categories/${id}`, { method: 'DELETE' }).then(loadCategoriesForManagement);
        }
    });

    // --- Blog Post Management ---
    const blogPostsList = document.getElementById('blogPostsList');
    const addBlogPostForm = document.getElementById('addBlogPostForm');

    function loadBlogPosts() {
        fetch('/api/blog')
            .then(response => response.json())
            .then(posts => {
                blogPostsList.innerHTML = '';
                posts.forEach(post => {
                    blogPostsList.innerHTML += `<div>${post.title} <button data-id="${post.id}" class="delete-blog-post">Delete</button></div>`;
                });
            });
    }
    loadBlogPosts();

    addBlogPostForm.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        fetch('/api/blog', { method: 'POST', body: formData })
            .then(() => {
                loadBlogPosts();
                e.target.reset();
            });
    });

    document.addEventListener('click', e => {
        if (e.target.matches('.delete-blog-post')) {
            const id = e.target.dataset.id;
            fetch(`/api/blog/${id}`, { method: 'DELETE' }).then(loadBlogPosts);
        }
    });

    // --- Page Management ---
    const pagesForm = document.getElementById('pagesForm');

    fetch('/api/pages')
        .then(response => response.json())
        .then(pages => {
            document.getElementById('aboutTitle').value = pages.about.title;
            document.getElementById('aboutContent').value = pages.about.content;
            document.getElementById('contactTitle').value = pages.contact.title;
            document.getElementById('contactContent').value = pages.contact.content;
            document.getElementById('mapEmbed').value = pages.contact.mapEmbed;
        });

    pagesForm.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            about: {
                title: formData.get('aboutTitle'),
                content: formData.get('aboutContent')
            },
            contact: {
                title: formData.get('contactTitle'),
                content: formData.get('contactContent'),
                mapEmbed: formData.get('mapEmbed')
            }
        };
        fetch('/api/pages', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(data => alert(data.message));
    });
});
