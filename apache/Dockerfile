FROM httpd:2.4-alpine

# Built from the repo root (docker build -f apache/Dockerfile .), so the site goes into the image.
# htpasswd (for the admin login) is part of the httpd image, nothing to install.

# Enable the modules we need: proxy (for /api -> api:3000), rewrite, headers,
# and authn_file (for basic auth on /admin). Listen on 8080 instead of 80, so httpd
# runs as an ordinary user (www-data, uid 82) and never needs root.
RUN sed -i \
    -e 's|^#\(LoadModule proxy_module .*\)|\1|' \
    -e 's|^#\(LoadModule proxy_http_module .*\)|\1|' \
    -e 's|^#\(LoadModule rewrite_module .*\)|\1|' \
    -e 's|^#\(LoadModule headers_module .*\)|\1|' \
    -e 's|^#\(LoadModule authn_file_module .*\)|\1|' \
    -e 's|^#\(LoadModule authn_core_module .*\)|\1|' \
    -e 's|^#\(LoadModule authz_user_module .*\)|\1|' \
    -e 's|^#\(LoadModule authz_core_module .*\)|\1|' \
    -e 's|^#\(LoadModule auth_basic_module .*\)|\1|' \
    -e 's|^#\(LoadModule deflate_module .*\)|\1|' \
    -e 's|^Listen 80$|Listen 8080|' \
    /usr/local/apache2/conf/httpd.conf

COPY apache/printly.conf /usr/local/apache2/conf/extra/printly.conf
COPY apache/entrypoint.sh /usr/local/bin/entrypoint.sh
COPY html/ /usr/local/apache2/htdocs/
RUN chmod +x /usr/local/bin/entrypoint.sh \
    && echo "Include conf/extra/printly.conf" >> /usr/local/apache2/conf/httpd.conf

# Everything httpd writes while it runs (pid file, lock files, .htpasswd) goes to /tmp,
# so the container works with a read-only root filesystem.
ENV HTPASSWD_FILE=/tmp/.htpasswd
USER 82:82

EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["httpd-foreground"]
