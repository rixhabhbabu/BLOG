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

    document.addEventListener('click', (event) => {
        const editButton = event.target.closest('[data-comment-edit]');
        const cancelButton = event.target.closest('[data-comment-cancel]');
        const card = (editButton || cancelButton)?.closest('.comment-card');
        if (!card) return;

        const text = card.querySelector('[data-comment-text]');
        const form = card.querySelector('.comment-edit-form');
        const textarea = form.querySelector('textarea[name="comment"]');

        if (editButton) {
            textarea.value = text.textContent;
            text.classList.add('d-none');
            form.classList.remove('d-none');
            editButton.classList.add('d-none');
            textarea.focus();
        } else {
            textarea.value = text.textContent;
            form.classList.add('d-none');
            text.classList.remove('d-none');
            card.querySelector('[data-comment-edit]').classList.remove('d-none');
        }
    });

    const imageInput = document.querySelector('#image[type="file"]');
    const imagePreview = document.querySelector('#image-preview');

    if (imageInput && imagePreview) {
        let previewUrl;

        imageInput.addEventListener('change', () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);

            const [file] = imageInput.files || [];
            if (!file || !file.type.startsWith('image/')) {
                imagePreview.removeAttribute('src');
                imagePreview.classList.add('d-none');
                return;
            }

            previewUrl = URL.createObjectURL(file);
            imagePreview.src = previewUrl;
            imagePreview.classList.remove('d-none');
        });
    }
})();
