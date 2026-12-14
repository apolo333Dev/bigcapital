# Stage 1: Build
FROM node:22-alpine AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm@9.0.5

# Install build dependencies
RUN apk add --no-cache python3 build-base chromium

# Set Python environment
ENV PYTHON=/usr/bin/python3

# Copy package files for dependency installation
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml lerna.json ./
COPY --chown=node:node packages/webapp/package.json ./packages/webapp/
COPY --chown=node:node shared ./shared

# Install all dependencies (including devDependencies for build)
RUN pnpm install --frozen-lockfile

# Copy source code for webapp and dependencies
COPY --chown=node:node ./packages/webapp ./packages/webapp

# White-label build arguments for multi-brand Vite builds
ARG VITE_APP_NAME="AURUM OS Financial"
ARG VITE_COMPANY_NAME="Oficina do Ouro"
ARG VITE_DEFAULT_LOCALE="pt"
ARG VITE_APP_URL=""
ARG VITE_DOCS_URL=""
ARG VITE_SUPPORT_URL=""

ENV VITE_APP_NAME=$VITE_APP_NAME \
    VITE_COMPANY_NAME=$VITE_COMPANY_NAME \
    VITE_DEFAULT_LOCALE=$VITE_DEFAULT_LOCALE \
    VITE_APP_URL=$VITE_APP_URL \
    VITE_DOCS_URL=$VITE_DOCS_URL \
    VITE_SUPPORT_URL=$VITE_SUPPORT_URL

# Build webapp package
RUN pnpm run build:webapp

# Stage 2: Nginx
FROM nginx:alpine

# Copy nginx configuration
COPY --chown=root:root ./packages/webapp/nginx/sites/default.conf /etc/nginx/conf.d/default.conf

# Copy built webapp assets from builder stage
COPY --from=builder --chown=nginx:nginx /app/packages/webapp/dist /usr/share/nginx/html

# Expose port
EXPOSE 80

# Nginx runs as nginx user by default, which is good for security
# No CMD needed as nginx base image already has it
