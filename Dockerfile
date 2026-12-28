# Small production image for the SYNORA API only
FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

# Install only API dependencies
COPY apps/api/package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

# Copy only the API source
COPY apps/api/server.js ./server.js

ENV PORT=3001
EXPOSE 3001

CMD ["npm", "start"]
