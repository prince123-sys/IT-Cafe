// js/contact.js - Contact form validation and demo submission
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    if (name.length < 2) {
      showToast('Please enter your name');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address');
      return;
    }
    if (message.length < 10) {
      showToast('Please enter a message (at least 10 characters)');
      return;
    }

    form.reset();
    showToast('Thank you! Your message has been recorded (demo).');
  });
});
