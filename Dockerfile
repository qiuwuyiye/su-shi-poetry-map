FROM node:22-alpine AS leaflet
WORKDIR /deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM python:3.13-slim
WORKDIR /app
ENV POETRY_MAP_HOST=0.0.0.0 POETRY_MAP_STATIC_DIR=/srv/map
COPY serve_demo.py ./
COPY index.html styles.css data.js map-app-v2.js poem-interpreter.js poet-biographies.js historical-contexts.js enriched-poems.json /srv/map/
COPY .source/su-shi-chronicle/src/data/poems.js .source/su-shi-chronicle/src/data/places.js /srv/map/.source/su-shi-chronicle/src/data/
COPY assets/poems/ /srv/map/assets/poems/
COPY --from=leaflet /deps/node_modules/leaflet/dist/ /srv/map/node_modules/leaflet/dist/
EXPOSE 8765
CMD ["python", "-B", "serve_demo.py"]
