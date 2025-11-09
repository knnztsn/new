document.addEventListener('DOMContentLoaded', function () {
    const blogPostContent = document.getElementById('blog-post-content');
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');

    fetch('/api/blog')
        .then(response => response.json())
        .then(posts => {
            const post = posts.find(p => p.url.includes(postId));
            if (post) {
                document.title = post.title;
                blogPostContent.innerHTML = `
                    <h1>${post.title}</h1>
                    <img src="${post.image}" alt="${post.title}" style="max-width: 100%; height: auto;">
                    <p>${post.content}</p>
                `;
            } else {
                blogPostContent.innerHTML = '<p>Post not found.</p>';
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
