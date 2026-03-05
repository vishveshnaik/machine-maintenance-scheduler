FROM node:18-alpine as build

WORKDIR /app

# Copy package.json and install dependencies
COPY frontend/package.json .
RUN npm install

# Copy frontend source
COPY frontend/ .

# Build the app
RUN npm run build

FROM nginx:alpine

# Copy built files
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
