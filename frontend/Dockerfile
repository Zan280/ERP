FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

EXPOSE 5173

# Vite necesita el flag --host para que Docker pueda exponer el puerto hacia afuera
CMD ["npm", "run", "dev", "--", "--host"]