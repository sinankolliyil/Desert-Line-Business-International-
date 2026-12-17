// Floating contact button on every page: opens email and WhatsApp.
(() => {
    const box = document.createElement('div');
    box.className = 'fab';
    box.innerHTML = `
        <div class="fab-options" id="fab-options">
            <a class="fab-link fab-mail" href="mailto:desertslineoman@gmail.com" aria-label="Email us" title="Email us"><i class="fa-solid fa-envelope"></i></a>
            <a class="fab-link fab-whatsapp" href="https://wa.me/96878379088" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
        </div>
        <button type="button" class="fab-toggle" aria-label="Contact us" aria-expanded="false" aria-controls="fab-options"><i class="fa-solid fa-comment-dots"></i></button>`;
    document.body.appendChild(box);

    const button = box.querySelector('.fab-toggle');
    const set = (open) => {
        box.classList.toggle('open', open);
        button.setAttribute('aria-expanded', open);
        button.firstElementChild.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-comment-dots';
    };
    button.addEventListener('click', () => set(!box.classList.contains('open')));
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    box.querySelectorAll('.fab-link').forEach((link) => link.addEventListener('click', () => set(false)));
})();
