// Hides offers that have not started or have ended, even before the next rebuild.
(() => {
    // Picture thumbnails on an offer page.
    const main = document.querySelector('.offer-media img');
    const thumbs = document.querySelectorAll('.offer-thumb');
    thumbs.forEach((thumb) => thumb.addEventListener('click', () => {
        main.src = thumb.dataset.full;
        main.alt = thumb.dataset.alt;
        thumbs.forEach((t) => t.classList.toggle('active', t === thumb));
    }));

    // Share the offer: the phone's share sheet where there is one, otherwise copy the link.
    const share = document.querySelector('.offer-share');
    share?.addEventListener('click', async () => {
        const url = location.origin + location.pathname;
        const label = share.querySelector('span');
        try {
            if (navigator.share) return await navigator.share({ title: document.querySelector('h1').textContent, url });
            await navigator.clipboard.writeText(url);
            label.textContent = 'Link copied';
        } catch (error) {
            if (error.name === 'AbortError') return;
            label.textContent = 'Copy failed';
        }
        setTimeout(() => { label.textContent = ''; }, 2000);
    });

    const now = Date.now();
    const live = (el) => (!el.dataset.starts || now >= Date.parse(el.dataset.starts)) && (!el.dataset.ends || now <= Date.parse(el.dataset.ends));
    document.querySelectorAll('.offer-card').forEach((card) => { card.hidden = !live(card); });
    // Countdown, shown on every running offer that has an end date.
    document.querySelectorAll('.offer-card, .offer-detail').forEach((el) => {
        const label = el.querySelector('.offer-left');
        if (!label || !el.dataset.ends || !live(el)) return;
        const days = Math.floor((Date.parse(el.dataset.ends) - now) / 86400000);
        label.textContent = days === 0 ? 'Ends today' : days === 1 ? 'Ends tomorrow' : `${days} days left`;
        label.classList.toggle('urgent', days <= 7);
        label.hidden = false;
    });
    const list = document.querySelector('.offer-grid');
    if (list && !list.querySelector('.offer-card:not([hidden])')) document.querySelector('.offer-empty').hidden = false;
    const detail = document.querySelector('.offer-detail');
    if (detail && !live(detail)) {
        detail.querySelector('.offer-deal').innerHTML = '<p class="offer-over">This offer is not available now. Contact us for current prices.</p>';
    }
})();
