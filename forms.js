// Every enquiry form on the site: opens the visitor's mail app or WhatsApp with the message written.
(() => {
    const EMAIL = 'desertslineoman@gmail.com';
    const WHATSAPP = '96878379088';

    // One rule per field: returns a message when the value is wrong, otherwise ''.
    const rules = {
        name: (v) => (/\p{L}.*\p{L}/u.test(v) ? '' : 'Enter your name.'),
        email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email, like name@example.com.'),
        phone: (v, form) => {
            if (!v) return '';
            if (!/^\+?[\d\s()-]+$/.test(v)) return 'Use numbers only.';
            const code = form.elements.countryCode.value;
            const digits = v.replace(/\D/g, '').length;
            if (code === '+968') return digits === 8 ? '' : 'Oman numbers have 8 digits.';
            if (code) return digits >= 7 && digits <= 12 ? '' : 'Check the number of digits.';
            return v.startsWith('+') && digits >= 8 && digits <= 15 ? '' : 'Start with + and your country code.';
        },
        message: (v) => (v.length >= 10 ? (v.length <= 2000 ? '' : 'Keep it under 2000 characters.') : 'Write at least 10 characters.'),
    };

    const check = (form, name) => {
        const input = form.elements[name];
        const text = rules[name](input.value.trim(), form);
        const group = input.closest('.form-group');
        let note = group.querySelector('.field-error');
        if (!note) {
            note = document.createElement('span');
            note.className = 'field-error';
            note.id = `${input.id}-error`;
            group.appendChild(note);
        }
        note.textContent = text;
        input.setAttribute('aria-invalid', Boolean(text));
        input.setAttribute('aria-describedby', note.id);
        return !text;
    };

    document.querySelectorAll('form[data-enquiry]').forEach((form) => {
        const note = form.querySelector('.form-note');

        form.noValidate = true; // our messages replace the browser's bubbles
        const fields = Object.keys(rules).filter((name) => form.elements[name]);
        fields.forEach((name) => {
            const input = form.elements[name];
            input.addEventListener('blur', () => { if (input.value) check(form, name); });
            input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') check(form, name); });
        });
        form.elements.countryCode?.addEventListener('change', () => check(form, 'phone'));
        form.addEventListener('reset', () => {
            note.hidden = true;
            form.querySelectorAll('.field-error').forEach((note) => { note.textContent = ''; });
            form.querySelectorAll('[aria-invalid]').forEach((input) => input.removeAttribute('aria-invalid'));
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(form));
            if (data._honey) return; // only bots fill the hidden field

            const wrong = fields.filter((name) => !check(form, name));
            if (wrong.length) {
                form.elements[wrong[0]].focus();
                return;
            }
            Object.keys(data).forEach((key) => { data[key] = data[key].trim(); });
            const phone = data.phone ? `${data.countryCode} ${data.phone}`.trim() : '';
            const text = [data.message, '', `Name: ${data.name}`, phone ? `Phone: ${phone}` : false, `Email: ${data.email}`]
                .filter((line) => line !== false).join('\n');

            if (e.submitter?.value === 'whatsapp') {
                window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
            } else {
                const subject = form.dataset.subject || 'New enquiry from Desert Line website';
                window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
            }
            note.hidden = false;
        });
    });
})();
