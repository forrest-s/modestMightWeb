import { randomUUID } from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const name = (req.body.name || '').trim().slice(0, 100);
  const email = (req.body.email || '').trim();
  const username = (req.body.username || '').trim().slice(0, 100);

  if (!name || !email || !username) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const token = randomUUID();

  // 1. Save the subscriber (server-side, using the secret service role key)
  const dbRes = await fetch(`${process.env.SUPABASE_URL}/rest/v1/contacts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({ name, email, username, token })
  });

  if (dbRes.status === 409) {
    return res.status(409).json({ error: 'Already subscribed' });
  }
  if (!dbRes.ok) {
    return res.status(500).json({ error: await dbRes.text() });
  }

  // 2. Only send the welcome email after the subscriber is saved
  const unsubscribeLink = `https://modestmightweb.com/unsubscribe?token=${token}&email=${encodeURIComponent(email)}`;

  const mailRes = await fetch('https://api.mailgun.net/v3/mail.modestmightweb.com/messages', {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + btoa('api:' + process.env.MAILGUN_API_KEY),
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      from: 'Modest Might Web <hello@mail.modestmightweb.com>',
      to: email,
      subject: 'Welcome to Modest Might Web',
      text: `Hi ${name},\n\nThanks for subscribing!\n\nTo unsubscribe at any time, click here:\n${unsubscribeLink}`
    })
  });

  if (!mailRes.ok) {
    return res.status(500).json({ error: await mailRes.text() });
  }

  return res.status(200).json({ success: true });
}
