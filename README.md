# SecurePass — Password Strength Checker & Generator

A responsive, client-side cybersecurity awareness web application built with HTML, CSS and JavaScript.

## Features
- Password strength score (0–100) with Weak / Medium / Strong labels
- Checks for length, uppercase, lowercase, numbers, symbols and common patterns
- Approximate character-set entropy estimate
- Secure password generator using the browser Web Crypto API (`crypto.getRandomValues`)
- Copy and show/hide controls
- Responsive layout and security tips

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. For best clipboard support, run a local server:
   - Python: `python -m http.server 8000`
   - Visit `http://localhost:8000`

## Privacy and limitations
All password analysis runs in the browser. This demo does not send passwords to a server or save them. Do not test a password currently used for a real account. The score and entropy are educational estimates, not a guarantee of password security. This is not a substitute for a password manager, breached-password screening, MFA, or a production password policy.

## Technology
HTML5, CSS3, JavaScript, Web Crypto API.
