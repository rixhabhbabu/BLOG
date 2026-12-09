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

    document.querySelectorAll('.flash-alert[data-auto-dismiss]').forEach((alertElement) => {
        const delay = Number(alertElement.dataset.autoDismiss) || 4700;
        window.setTimeout(() => {
            if (window.bootstrap?.Alert) {
                window.bootstrap.Alert.getOrCreateInstance(alertElement).close();
            } else {
                alertElement.classList.add('flash-alert-hiding');
                window.setTimeout(() => alertElement.remove(), 350);
            }
        }, delay);
    });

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

    const deleteModalElement = document.querySelector('#delete-confirm-modal');
    const confirmDeleteButton = document.querySelector('#confirm-delete-button');

    if (deleteModalElement && confirmDeleteButton && window.bootstrap?.Modal) {
        const deleteModal = window.bootstrap.Modal.getOrCreateInstance(deleteModalElement);
        let pendingDeleteForm = null;
        let confirmedDeleteForm = null;

        document.addEventListener('submit', (event) => {
            const form = event.target.closest('form[data-confirm-delete]');
            if (!form) return;
            if (form === confirmedDeleteForm) {
                confirmedDeleteForm = null;
                return;
            }

            event.preventDefault();
            pendingDeleteForm = form;
            deleteModalElement.querySelector('#delete-confirm-title').textContent = form.dataset.confirmTitle || 'Confirm deletion';
            deleteModalElement.querySelector('#delete-confirm-message').textContent = form.dataset.confirmMessage || 'Are you sure you want to delete this item?';
            deleteModal.show();
        });

        confirmDeleteButton.addEventListener('click', () => {
            if (!pendingDeleteForm) return;

            confirmedDeleteForm = pendingDeleteForm;
            pendingDeleteForm = null;
            deleteModal.hide();
            confirmedDeleteForm.requestSubmit();
        });

        deleteModalElement.addEventListener('hidden.bs.modal', () => {
            pendingDeleteForm = null;
        });
    }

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
