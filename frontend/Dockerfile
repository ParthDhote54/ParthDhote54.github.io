FROM node:24-bookworm-slim AS build
WORKDIR /build/frontend
COPY frontend/package*.json ./
RUN npm ci && npx playwright install --with-deps chromium
COPY frontend .
COPY content /build/content
ARG SITE_URL
ENV SITE_URL=$SITE_URL
RUN npm run build
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/frontend/dist /usr/share/nginx/html
EXPOSE 8080
