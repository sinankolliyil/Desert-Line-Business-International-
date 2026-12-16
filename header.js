// Header: hides on scroll down, comes back on scroll up.
(() => {
    const header = document.querySelector('.main-header');
    const menu = document.querySelector('.nav-links');
    let last = window.scrollY;
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (Math.abs(y - last) < 6) return;
        header.classList.toggle('header-hidden', y > last && y > header.offsetHeight && !menu.classList.contains('active'));
        last = y;
    }, { passive: true });

    // Blog pages do not load script.js, so the mobile menu is wired here.
    if (document.querySelector('.blog-main')) {
        const button = header.querySelector('.mobile-toggle');
        button.addEventListener('click', () => {
            const open = menu.classList.toggle('active');
            button.firstElementChild.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
        });
    }
})();
