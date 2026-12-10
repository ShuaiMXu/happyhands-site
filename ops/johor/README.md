# HappyHands Johor transport settings

These are production templates, not automatically loaded by Vite or GitHub Actions.
Apply only to the HappyHands vhost; do not alter the HappyClaw vhost or shared ingress.
Retain a copy of the original vhost and test the candidate on the preview listener first.

1. Install the refresh script in `/usr/local/lib/happyhands/`, root-owned and mode 0755, and the two units under `/etc/systemd/system/`. Run `systemctl daemon-reload` then start the oneshot; check the JSON is readable by the Nginx worker before enabling the timer.
2. Integrate the snippet into the HappyHands HTTPS server block only. Replace the existing explicit stars 503 exception and preserve site security headers; if an existing location overrides gzip, apply the site settings at the appropriate scoped location. Keep existing shared header inheritance intact. In the existing hashed Vite `/assets/` location, only cache fingerprinted successful files for a year (`expires 1y;`, or equivalent) and preserve the current origin/security headers. Do not apply that rule to HTML, the star endpoint or mutable files.
3. Run `nginx -t` before reloading. Retest both portal routes, one deep link, `release.json`, cache/encoding headers on representative JS and CSS and the star endpoint (response and timestamp). Check the independent HappyClaw HTTPS route remains available. On failure restore the saved vhost, test and reload.
4. Build the site in a clean checkout. Deploy the verified archive only after testing both locales and the preview interaction. Keep the prior release and its hashed assets available for rollback and old tabs. Verify the first scheduled star refresh updates the timestamp, and that an API failure leaves the previous file intact.
