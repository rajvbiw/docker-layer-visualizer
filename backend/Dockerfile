FROM node:18-alpine

# Install Docker CLI to interact with host daemon if needed (though dockerode can use socket directly)
RUN apk add --no-cache docker-cli

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

# Expose API port
EXPOSE 5000

# Default to starting the API. The worker service will override this command in docker-compose.
CMD ["npm", "start"]
