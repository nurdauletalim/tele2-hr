FROM node:24-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund --legacy-peer-deps
COPY . .
RUN PAYLOAD_SECRET=throwaway-build-time-placeholder DATABASE_URL=postgres://unused:unused@127.0.0.1/cms S3_ENDPOINT=http://s3:9090 S3_BUCKET=space-media S3_KEY=build S3_SECRET=build npm run build
RUN npm run check && mkdir -p .local-bootstrap && chown -R node:node .local-bootstrap .next src
USER node
EXPOSE 3000
CMD ["npm","start"]
