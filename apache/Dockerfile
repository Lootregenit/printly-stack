FROM httpd:2.4-alpine

# htpasswd CLI for generating bcrypt-hashed admin credentials at startup
RUN apk add --no-cache apache2-utils

# Enable the modules we need: proxy (for /api -> api:3000), rewrite, headers,
# and authn_file (for basic auth on /admin)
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
    /usr/local/apache2/conf/httpd.conf

# httpd:alpine already has htpasswd available via apache2-utils tooling built-in
COPY printly.conf /usr/local/apache2/conf/extra/printly.conf
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh \
    && echo "Include conf/extra/printly.conf" >> /usr/local/apache2/conf/httpd.conf

EXPOSE 80
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["httpd-foreground"]
