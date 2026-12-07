document.getElementById('cs-form-1388').addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name-1388').value.trim();
  const email = document.getElementById('email-1388').value.trim();
  const username = document.getElementById('username-1388').value.trim();
  const status = document.getElementById('subscribe-request-status');

  if (!name || !email || !username) return;

  status.textContent = 'Subscribing...';

  try {
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, username })
    });

    if (res.status === 409) {
      status.textContent = "You're already subscribed.";
      return;
    }
    if (!res.ok) throw new Error('Subscription failed');

    e.target.reset();
    status.textContent = 'Subscription successful. Check your email for the welcome email.';
  } catch (err) {
    console.error(err);
    status.textContent = 'Something went wrong. Please try again.';
  }
});

// unsubscribe email form
document.getElementById('unsubscribe-request-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('unsubscribe-email').value.trim();
  const status = document.getElementById('unsubscribe-request-status');

  status.textContent = 'Sending...';

  try {
    const res = await fetch('/api/send-unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });

    if (!res.ok) throw new Error('Failed');

    status.textContent = 'Check your email for an unsubscribe link.';
    e.target.reset();

  } catch {
    status.textContent = 'Something went wrong. Please try again.';
  }
});