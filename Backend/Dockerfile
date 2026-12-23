FROM node:24-bookworm-slim

WORKDIR /app

# Prisma and PostgreSQL SSL support
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       openssl \
       ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install dependencies using the lock file
COPY package.json package-lock.json ./

RUN npm ci --include=dev

# Copy source code and Prisma migrations
COPY . .

# Generate Prisma Client without connecting to Neon
RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder" \
    DIRECT_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder" \
    npx prisma generate

EXPOSE 5000

CMD ["npm", "start"]