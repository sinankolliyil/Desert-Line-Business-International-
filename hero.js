// Blog hero: loops through the latest posts.
(() => {
    const hero = document.querySelector('.blog-hero');
    const slides = hero.querySelectorAll('.blog-slide');
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let current = 0;
    let timer;
    const next = () => {
        slides[current].classList.remove('active');
        current = (current + 1) % slides.length;
        slides[current].classList.add('active');
    };
    const stop = () => clearInterval(timer);
    const start = () => { stop(); timer = setInterval(next, 5500); };
    // Keyboard users: hold the slide while its button has focus.
    hero.addEventListener('focusin', stop);
    hero.addEventListener('focusout', start);
    start();
})();
