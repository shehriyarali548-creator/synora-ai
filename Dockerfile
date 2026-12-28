FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY apps/api/package*.json ./

RUN npm install --omit=dev --no-audit --no-fund

COPY apps/api/server.js ./server.js

ENV PORT=3001

EXPOSE 3001

CMD ["npm", "start"]
