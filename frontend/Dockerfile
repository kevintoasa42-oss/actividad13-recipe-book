FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

# Fallback opcional horneado en el bundle en build time. Sin default: si no se
# pasa --build-arg, el bundle no contiene ninguna URL y la app fallara con un
# mensaje claro en vez de apuntar silenciosamente a localhost.
ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL

COPY . .
RUN npm run build

EXPOSE 4173

# En runtime se regenera dist/config.js con el valor del ENV, de forma que la URL
# del backend se puede cambiar sin reconstruir la imagen (p. ej. con kubectl set env)
CMD ["sh", "-c", "printf 'window.__BACKEND_URL__ = \"%s\";\n' \"${VITE_BACKEND_URL:-}\" > dist/config.js && npx vite preview --host --port 4173"]
