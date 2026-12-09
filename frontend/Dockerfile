FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

ARG REACT_APP_BASE_URL
ARG REACT_APP_AUTH_URL
ARG REACT_APP_COURSE_URL
ARG REACT_APP_ENROLLMENT_URL
ARG REACT_APP_PROGRESS_URL

ENV REACT_APP_BASE_URL=$REACT_APP_BASE_URL
ENV REACT_APP_AUTH_URL=$REACT_APP_AUTH_URL
ENV REACT_APP_COURSE_URL=$REACT_APP_COURSE_URL
ENV REACT_APP_ENROLLMENT_URL=$REACT_APP_ENROLLMENT_URL
ENV REACT_APP_PROGRESS_URL=$REACT_APP_PROGRESS_URL

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/default.conf.template
ENV PORT=80
EXPOSE 80
CMD ["/bin/sh", "-c", "envsubst '${PORT}' < /etc/nginx/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]
