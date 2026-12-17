// Every enquiry form on the site. Success is shown only when FormSubmit confirms the message.
(() => {
    const EMAIL = 'desertslineoman@gmail.com';
    const WHATSAPP = '96878379088';

    document.querySelectorAll('form[data-enquiry]').forEach((form) => {
        const success = form.parentElement.querySelector('.form-success-message');
        const error = form.querySelector('.form-error');
        const button = form.querySelector('.btn-submit');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(form));
            if (data._honey) return; // only bots fill the hidden field

            const label = button.textContent;
            button.textContent = 'SENDING...';
            button.disabled = true;
            error.hidden = true;
            try {
                const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({
                        ...data,
                        page: location.href,
                        _replyto: data.email,
                        _template: 'table',
                        _subject: form.dataset.subject || 'New enquiry from Desert Line website',
                        _captcha: 'false',
                    }),
                });
                const result = await res.json();
                if (!res.ok || String(result.success) !== 'true') throw new Error(result.message || res.status);
                form.reset();
                form.style.display = 'none';
                success.style.display = 'block';
            } catch (err) {
                console.error('Enquiry not sent:', err);
                const text = `${data.message}\n\n${data.name} ${data.phone || ''} ${data.email}`;
                error.querySelector('[data-whatsapp]').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
                error.hidden = false;
            } finally {
                button.textContent = label;
                button.disabled = false;
            }
        });
    });
})();
