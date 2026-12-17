FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8080

ENTRYPOINT []
CMD ["npm", "run", "serve", "--", "--host", "0.0.0.0", "--port", "8080"]
