import { initThemeToggle } from './theme.js';
import { signupVerify, resendSignupOtp } from './api.js';
import { showToast } from './utils.js';
import { getCurrentUser } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Theme setup
  initThemeToggle('theme-toggle', (newTheme) => {
    showToast(`Theme changed to ${newTheme}!`, 'success');
  });

  try {
    const session = await getCurrentUser();
    if (session.user) {
      window.location.href = 'home.html';
      return;
    }
  } catch {
    // Not logged in.
  }

  // DOM elements
  const otpForm = document.getElementById('form-otp');
  const btnResendOtp = document.getElementById('btn-otp-resend');
  const signupToken = new URLSearchParams(window.location.search).get('signupToken') || '';
  let resendInProgress = false;

  if (!signupToken) {
    showToast('No active signup session found. Please sign up again.', 'error');
    setTimeout(() => {
      window.location.href = 'signup.html';
    }, 1500);
    return;
  }

  // Submit Handler
  otpForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const emailOtp = otpForm.elements['emailOtp'].value.trim();
    if (!emailOtp) {
      showToast('Please enter the email verification code.', 'error');
      return;
    }

    try {
      showToast('Verifying details...', 'info');
      await signupVerify(signupToken, emailOtp);
      
      showToast('Account created successfully! Welcome to Rummage.', 'success');

      // Redirect to details page
      setTimeout(() => {
        window.location.href = 'details.html';
      }, 500);
    } catch (err) {
      showToast(err.message || 'OTP verification failed.', 'error');
    }
  });

  if (btnResendOtp) {
    btnResendOtp.addEventListener('click', async () => {
      if (resendInProgress) return;

      try {
        resendInProgress = true;
        btnResendOtp.disabled = true;
        btnResendOtp.textContent = 'Resending...';

        await resendSignupOtp(signupToken);
        showToast('A fresh verification code has been sent to your email.', 'success');
      } catch (err) {
        showToast(err.message || 'Could not resend the verification code.', 'error');
      } finally {
        resendInProgress = false;
        btnResendOtp.disabled = false;
        btnResendOtp.textContent = 'Resend verification code';
      }
    });
  }
});
