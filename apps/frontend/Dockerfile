FROM nginxinc/nginx-unprivileged:1.28-alpine AS runtime
COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/apps/frontend/browser/ /usr/share/nginx/html/
USER nginx
EXPOSE 8080