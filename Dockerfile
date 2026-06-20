# Use standard lightweight Nginx Alpine image
FROM nginx:alpine

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static assets to the standard Nginx serving directory
COPY . /usr/share/nginx/html

# Expose port 8080 (Google Cloud Run default port is 8080, but can be overridden)
EXPOSE 8080

# Start nginx with global daemon off
CMD ["nginx", "-g", "daemon off;"]
