FROM nginx:alpine

# Copy custom nginx config and static app
COPY deploy/nginx.standalone.conf /etc/nginx/conf.d/default.conf
COPY app/ /usr/share/nginx/html/

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
