ARG NODE_IMAGE=node:24.13.0-bookworm-slim
FROM ${NODE_IMAGE} AS build
WORKDIR /workspace
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/document-parser/api/package.json apps/document-parser/api/
COPY apps/document-parser/web/package.json apps/document-parser/web/
RUN pnpm install --frozen-lockfile

COPY apps/document-parser/api apps/document-parser/api
COPY apps/document-parser/web apps/document-parser/web
RUN pnpm --filter @project-b-plus/document-parser-api build \
    && pnpm --filter @project-b-plus/document-parser-web build \
    && pnpm --filter @project-b-plus/document-parser-api deploy --legacy --prod /release

FROM ${NODE_IMAGE}
WORKDIR /app
ENV HOST=0.0.0.0 \
    PORT=3000 \
    DOCUMENT_PARSER_WEB_DIR=/app/web \
    DOCUMENT_PARSER_ORIGINALS_DIR=/data/originals
COPY --from=build --chown=node:node /release/ /app/
COPY --from=build --chown=node:node /workspace/apps/document-parser/web/dist/ /app/web/
RUN mkdir -p /data/originals && chown node:node /data/originals
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
