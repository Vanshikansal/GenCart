FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

ENV VITE_API_URL=http://localhost:5000/api/v1

CMD ["npm", "run", "dev"]
