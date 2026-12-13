#!/bin/sh
# Generate $HTPASSWD_FILE (default /tmp/.htpasswd; printly.conf reads the same variable)
# from ADMIN_USER + ADMIN_PASSWORD every time the container starts, so credentials live
# entirely in .env (Kubernetes: the Secret printly-admin).
set -e

HTPASSWD_FILE="${HTPASSWD_FILE:-/tmp/.htpasswd}"
export HTPASSWD_FILE

if [ -z "$ADMIN_USER" ] || [ -z "$ADMIN_PASSWORD" ]; then
    echo "[entrypoint] WARNING: ADMIN_USER or ADMIN_PASSWORD not set — admin endpoints will be locked."
    # Write an unmatchable hash so endpoints stay denied even with empty env
    echo 'admin:$2y$05$invalid.placeholder.no.match.string.here.locked.out' > "$HTPASSWD_FILE"
else
    echo "[entrypoint] Generating credentials for user '$ADMIN_USER'"
    # -B = bcrypt, -b = password from CLI, -c = create/overwrite file
    htpasswd -bcB "$HTPASSWD_FILE" "$ADMIN_USER" "$ADMIN_PASSWORD"
fi

chmod 644 "$HTPASSWD_FILE"

# Hand off to whatever the Dockerfile's CMD says (default: httpd-foreground)
exec "$@"
