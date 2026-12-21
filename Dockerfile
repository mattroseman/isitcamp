FROM node:22-slim
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

# development by default; the deploy passes --build-arg NODE_ENV=production
ARG NODE_ENV=development
ENV NODE_ENV=$NODE_ENV

# webpack 4 needs this on current Node versions
ENV NODE_OPTIONS=--openssl-legacy-provider

RUN npm run build
CMD ["node", "server/dist/server.js"]
