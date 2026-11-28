# Nginx TLS enablement

The default `infrastructure/nginx/default.conf` intentionally serves HTTP only. This allows local Docker use and initial IP-only server testing. Do not treat plain HTTP as acceptable for real credentials or assessment data on a public network.

## Before enabling TLS

1. Obtain a domain name controlled by the organisation.
2. Create an A/AAAA DNS record pointing to the server's public IP.
3. Provision a trusted TLS certificate for that domain using the organisation's approved ACME/certificate process.
4. Store certificate and private key on the server with restrictive read permissions; never commit them.
5. Create a TLS-enabled Nginx server block with `listen 443 ssl`, `ssl_certificate`, `ssl_certificate_key`, modern TLS settings and an HTTP-to-HTTPS redirect.
6. Mount the certificate directory read-only into the Nginx container.
7. Set `BETTER_AUTH_URL=https://your-domain` and `BETTER_AUTH_TRUSTED_ORIGINS=https://your-domain`.
8. Publish host port 443 and retain port 80 only for redirects/ACME validation as appropriate.
9. Verify cookies include `Secure`, certificate chain validation succeeds and auth callback/session routes work.

Do not attempt to invent a certificate path or key. The certificate depends on the selected domain and provider. The default Compose stack does not run Certbot or automatically renew certificates.
