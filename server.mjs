import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";

const distDirectory = path.resolve(process.cwd(), "dist");
const port = Number(process.env.PORT || 8080);

const mimeTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "application/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".ico", "image/x-icon"],
  [".txt", "text/plain; charset=utf-8"],
  [".wasm", "application/wasm"],
]);

const getContentType = (filePath) => {
  const lowercasePath = filePath.toLowerCase();
  if (lowercasePath.endsWith(".framework.js.br") || lowercasePath.endsWith(".js.br")) {
    return "application/javascript; charset=utf-8";
  }
  if (lowercasePath.endsWith(".wasm.br")) {
    return "application/wasm";
  }
  if (lowercasePath.endsWith(".data.br")) {
    return "application/octet-stream";
  }
  if (lowercasePath.endsWith(".br")) {
    return "application/octet-stream";
  }

  return mimeTypes.get(path.extname(lowercasePath)) || "application/octet-stream";
};

const resolveRequestPath = async (pathname) => {
  let decodedPathname;
  try {
    decodedPathname = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (decodedPathname.includes("\0")) {
    return null;
  }

  const normalizedPath = path.posix.normalize(decodedPathname);
  const normalizedSegments = normalizedPath.split("/").filter(Boolean);
  if (normalizedSegments.includes("..")) {
    return null;
  }

  const relativePath = normalizedPath.replace(/^\/+/, "");
  const hasExtension = path.posix.extname(relativePath) !== "";
  const candidates = [];

  if (!relativePath) {
    candidates.push("index.html");
  } else if (normalizedPath.endsWith("/")) {
    candidates.push(path.posix.join(relativePath, "index.html"));
  } else if (hasExtension) {
    candidates.push(relativePath);
  } else {
    candidates.push(relativePath);
    candidates.push(`${relativePath}.html`);
    candidates.push(path.posix.join(relativePath, "index.html"));
  }

  for (const candidate of candidates) {
    const absolutePath = path.resolve(distDirectory, candidate);
    if (!absolutePath.startsWith(distDirectory + path.sep)) {
      continue;
    }

    try {
      const fileStat = await stat(absolutePath);
      if (fileStat.isFile()) {
        return { absolutePath, fileStat };
      }
    } catch {
      // Continue trying fallback candidates.
    }
  }

  return null;
};

const server = createServer(async (request, response) => {
  const method = request.method || "GET";
  if (method !== "GET" && method !== "HEAD") {
    response.statusCode = 405;
    response.setHeader("Allow", "GET, HEAD");
    response.end("Method Not Allowed");
    return;
  }

  const requestUrl = new URL(request.url || "/", "http://localhost");
  const resolvedFile = await resolveRequestPath(requestUrl.pathname);
  if (!resolvedFile) {
    response.statusCode = 404;
    response.setHeader("Content-Type", "text/plain; charset=utf-8");
    response.end("Not Found");
    return;
  }

  const { absolutePath, fileStat } = resolvedFile;
  response.statusCode = 200;
  response.setHeader("Content-Type", getContentType(absolutePath));
  response.setHeader("Content-Length", String(fileStat.size));

  if (absolutePath.toLowerCase().endsWith(".br")) {
    response.setHeader("Content-Encoding", "br");
    response.setHeader("Vary", "Accept-Encoding");
  }

  if (method === "HEAD") {
    response.end();
    return;
  }

  try {
    await pipeline(createReadStream(absolutePath), response);
  } catch {
    if (!response.headersSent) {
      response.statusCode = 500;
    }
    response.end("Internal Server Error");
  }
});

server.listen(port, () => {
  console.log(`Static server listening on port ${port}`);
});
