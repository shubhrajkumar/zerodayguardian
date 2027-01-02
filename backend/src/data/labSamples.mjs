// Fixed samples the log and phishing labs check against. The server derives every
// answer from these bytes, so a learner's answer is compared with the file, never
// with another learner's or with anything the client sends.

export const LOG_SAMPLE = {
  id: "web-access",
  title: "A web server access log",
  body: [
    '10.0.0.14 - - [02/Jan/2027:09:14:02 +0000] "GET /login HTTP/1.1" 200 5120 "-" "Mozilla/5.0"',
    '10.0.0.14 - - [02/Jan/2027:09:14:09 +0000] "POST /login HTTP/1.1" 401 342 "-" "Mozilla/5.0"',
    '10.0.0.14 - - [02/Jan/2027:09:14:16 +0000] "POST /login HTTP/1.1" 401 342 "-" "Mozilla/5.0"',
    '10.0.0.14 - - [02/Jan/2027:09:14:23 +0000] "POST /login HTTP/1.1" 401 342 "-" "Mozilla/5.0"',
    '10.0.0.14 - - [02/Jan/2027:09:14:31 +0000] "POST /login HTTP/1.1" 401 342 "-" "Mozilla/5.0"',
    '10.0.0.14 - - [02/Jan/2027:09:14:38 +0000] "POST /login HTTP/1.1" 200 5120 "-" "Mozilla/5.0"',
    '203.0.113.9 - - [02/Jan/2027:09:15:02 +0000] "GET /admin HTTP/1.1" 404 210 "-" "curl/8.4.0"',
    '203.0.113.9 - - [02/Jan/2027:09:15:04 +0000] "GET /wp-login.php HTTP/1.1" 404 210 "-" "curl/8.4.0"',
    '198.51.100.7 - - [02/Jan/2027:09:16:40 +0000] "GET / HTTP/1.1" 200 9120 "-" "Mozilla/5.0"',
    '198.51.100.7 - - [02/Jan/2027:09:16:44 +0000] "GET /assets/app.css HTTP/1.1" 200 1420 "-" "Mozilla/5.0"',
  ].join("\n") + "\n",
};

export const PHISHING_SAMPLE = {
  id: "invoice-email",
  title: "An email that asks you to re-confirm a payment",
  from: "Billing <billing@acme-invoices.example>",
  replyTo: "accounts@acme-invoices-secure.example",
  subject: "Action required: your invoice could not be delivered",
  body: [
    "Your invoice for January could not be delivered because your payment details expired.",
    "To avoid interruption, re-confirm your card within 24 hours at the link below.",
    "https://acme-invoices-secure.example/confirm",
    "Failure to confirm will suspend your account.",
    "The Billing Team",
  ].join("\n"),
  tells: {
    "lookalike-domain": "The sending domain is acme-invoices.example, not the company's real domain, and the link goes to acme-invoices-secure.example.",
    "reply-to-mismatch": "Replies would go to a different domain from the sender's, which is where a reply attack lands.",
    "urgency": "It gives a 24-hour deadline and threatens suspension to stop you checking.",
    "asks-for-card": "It asks you to re-confirm card details from a link in an email. A payment provider never needs that by email.",
  },
};
