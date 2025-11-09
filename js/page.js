document.addEventListener('DOMContentLoaded', function () {
    const pageContent = document.getElementById('page-content');
    const pageName = window.location.pathname.split('/').pop().split('.')[0];

    fetch('/api/pages')
        .then(response => response.json())
        .then(pages => {
            const page = pages[pageName];
            if (page) {
                document.title = page.title;
                let html = `<h1>${page.title}</h1><p>${page.content}</p>`;
                if (page.mapEmbed) {
                    html += `<div>${page.mapEmbed}</div>`;
                }
                pageContent.innerHTML = html;
            } else {
                pageContent.innerHTML = '<p>Page not found.</p>';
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
