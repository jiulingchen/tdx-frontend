# ---- build stage ----
FROM node:18-alpine AS build
ARG NODE_ENV=production
ARG VITE_API_BASE_URL
ARG VITE_SENTRY_DSN
ARG VITE_APP_ENV=production

WORKDIR /app
COPY package*.json ./
RUN npm ci --legacy-peer-deps || npm install --legacy-peer-deps
COPY . .

# Set environment variables for build
ENV NODE_ENV=${NODE_ENV}
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_SENTRY_DSN=${VITE_SENTRY_DSN}
ENV VITE_APP_ENV=${VITE_APP_ENV}

RUN npm run build

# ---- runtime stage ----
FROM nginx:alpine
ARG VITE_APP_ENV=production

# Copy nginx config based on environment
COPY ./nginx/nginx.${VITE_APP_ENV}.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

# Add environment-specific files
COPY ./nginx/health.html /usr/share/nginx/html/health.html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1/health.html || exit 1
CMD ["nginx", "-g", "daemon off;"] 