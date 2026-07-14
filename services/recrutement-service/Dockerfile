FROM node:22-alpine
RUN apk add --no-cache python3 py3-pip
WORKDIR /app
COPY package.json ./
RUN npm install
COPY agent/requirements.txt ./agent/
RUN pip3 install -r agent/requirements.txt
COPY . .
EXPOSE 5020
CMD ["npm", "start"]
