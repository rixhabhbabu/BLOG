(() => {
    'use strict';

    const updateFeedback = (control) => {
        if (!control.willValidate) return;

        const feedbackId = control.getAttribute('aria-describedby');
        const feedback = feedbackId && document.getElementById(feedbackId);
        if (feedback) {
            if (control.validity.valueMissing) {
                feedback.textContent = feedback.dataset.required || 'This field is required.';
            } else if (control.validity.typeMismatch) {
                feedback.textContent = feedback.dataset.type || 'Please enter a valid value.';
            } else if (control.validity.tooShort) {
                feedback.textContent = feedback.dataset.tooShort || `Please enter at least ${control.minLength} characters.`;
            } else if (control.validity.patternMismatch) {
                feedback.textContent = feedback.dataset.pattern || feedback.textContent;
            } else if (control.validity.customError) {
                feedback.textContent = feedback.dataset.mismatch || control.validationMessage;
            }
        }

        control.setAttribute('aria-invalid', String(!control.validity.valid));
    };

    const forms = document.querySelectorAll('form.needs-validation');
    for (const form of forms) {
        const passwordMatches = [...form.querySelectorAll('[data-match-password]')].map((confirmInput) => {
            const passwordInput = form.querySelector(confirmInput.dataset.matchPassword);
            if (!passwordInput) return null;

            const validateMatch = () => {
                const mismatch = Boolean(confirmInput.value && confirmInput.value !== passwordInput.value);
                confirmInput.setCustomValidity(mismatch ? 'Passwords do not match.' : '');
                updateFeedback(confirmInput);
            };

            passwordInput.addEventListener('input', validateMatch);
            confirmInput.addEventListener('input', validateMatch);
            return validateMatch;
        }).filter(Boolean);

        form.addEventListener('submit', (event) => {
            passwordMatches.forEach((validateMatch) => validateMatch());
            form.classList.add('was-validated');

            for (const control of form.elements) updateFeedback(control);

            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
        });

        form.addEventListener('input', (event) => updateFeedback(event.target));
        form.addEventListener('change', (event) => updateFeedback(event.target));
    }

    const OTP_STEP_KEY = 'blog:forgot-password:step';
    const OTP_EMAIL_KEY = 'blog:forgot-password:email';
    const otpFlow = document.querySelector('[data-otp-flow]');
    if (window.location.pathname === '/reset-password') {
        sessionStorage.removeItem(OTP_STEP_KEY);
        sessionStorage.removeItem(OTP_EMAIL_KEY);
    }

    if (otpFlow) {
        const requestStep = otpFlow.querySelector('#otp-request-step');
        const verifyStep = otpFlow.querySelector('#otp-verify-step');
        const requestForm = otpFlow.querySelector('[data-otp-request-form]');
        const verifyForm = otpFlow.querySelector('[data-otp-verify-form]');
        const resendForm = otpFlow.querySelector('[data-otp-resend-form]');
        const requestEmail = otpFlow.querySelector('#request-email');
        const verifyEmail = otpFlow.querySelector('#verify-email');
        const resendEmail = otpFlow.querySelector('#resend-email');

        const savedStep = sessionStorage.getItem(OTP_STEP_KEY) === 'verify';
        const showVerifyStep = otpFlow.dataset.otpRequested === 'true' || savedStep;
        requestStep.hidden = showVerifyStep;
        verifyStep.hidden = !showVerifyStep;

        const savedEmail = sessionStorage.getItem(OTP_EMAIL_KEY) || '';
        if (showVerifyStep && savedEmail) verifyEmail.value = savedEmail;
        if (savedEmail) requestEmail.value = savedEmail;
        resendEmail.value = verifyEmail.value;

        requestForm.addEventListener('submit', () => {
            if (!requestForm.checkValidity()) return;
            sessionStorage.setItem(OTP_STEP_KEY, 'verify');
            sessionStorage.setItem(OTP_EMAIL_KEY, requestEmail.value.trim());
        });

        resendForm.addEventListener('submit', () => {
            resendEmail.value = verifyEmail.value.trim();
            sessionStorage.setItem(OTP_STEP_KEY, 'verify');
            sessionStorage.setItem(OTP_EMAIL_KEY, resendEmail.value);
        });

        otpFlow.querySelector('[data-otp-back]').addEventListener('click', () => {
            requestEmail.value = verifyEmail.value;
            requestStep.hidden = false;
            verifyStep.hidden = true;
            sessionStorage.removeItem(OTP_STEP_KEY);
            sessionStorage.removeItem(OTP_EMAIL_KEY);
            requestEmail.focus();
        });
    }

    document.addEventListener('click', (event) => {
        const toggle = event.target.closest('[data-password-toggle]');
        if (!toggle) return;

        const input = document.querySelector(toggle.dataset.target);
        if (!input) return;

        const showPassword = input.type === 'password';
        input.type = showPassword ? 'text' : 'password';
        toggle.setAttribute('aria-pressed', String(showPassword));
        toggle.setAttribute('aria-label', `${showPassword ? 'Hide' : 'Show'} ${input.labels?.[0]?.textContent.trim().toLowerCase() || 'password'}`);
        const icon = toggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-eye', !showPassword);
            icon.classList.toggle('fa-eye-slash', showPassword);
        }
    });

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
                if (form.hasAttribute('data-prevent-repeat')) {
                    form.dataset.submitted = 'true';
                    const submitButton = form.querySelector('[type="submit"]');
                    if (submitButton) {
                        submitButton.disabled = true;
                        submitButton.textContent = 'Deleting…';
                    }
                }
                return;
            }

            if (form.dataset.submitted === 'true') {
                event.preventDefault();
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
