(() => {
    'use strict';

    const forms = document.querySelectorAll('form[data-bs-validate]');

    for (const form of forms) {
        const updateField = (control) => {
            if (!control.willValidate) return;

            const feedbackId = control.getAttribute('aria-describedby');
            const feedback = feedbackId && document.getElementById(feedbackId);
            if (feedback) {
                if (control.validity.valueMissing) {
                    feedback.textContent = feedback.dataset.required || 'This field is required.';
                } else if (control.validity.typeMismatch) {
                    feedback.textContent = feedback.dataset.type || 'Please enter a valid value.';
                }
            }

            if (control.hasAttribute('aria-invalid')) {
                control.setAttribute('aria-invalid', String(!control.validity.valid));
            }
        };

        form.addEventListener('submit', (event) => {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }

            for (const control of form.elements) {
                if (control.willValidate) {
                    updateField(control);
                    control.setAttribute('aria-invalid', String(!control.validity.valid));
                }
            }
        });

        form.addEventListener('input', (event) => updateField(event.target));
        form.addEventListener('change', (event) => updateField(event.target));
    }
})();
