import type { Express } from "express";
import { ENV } from "./env";

const MAX_INLINE_PDF_BYTES = 25 * 1024 * 1024;

export function isAllowedPdfUrl(rawUrl: string, requestOrigin: string) {
  try {
    const target = new URL(rawUrl, requestOrigin);
    const request = new URL(requestOrigin);
    const isLocalStorage = target.origin === request.origin && target.pathname.startsWith("/manus-storage/");
    const isManusCdn = target.protocol === "https:" && (target.hostname === "files.manuscdn.com" || target.hostname.endsWith(".manuscdn.com"));
    return { target, allowed: isLocalStorage || isManusCdn };
  } catch {
    return { target: null, allowed: false };
  }
}

export function registerStorageProxy(app: Express) {
  app.get("/api/pdf-inline", async (req, res) => {
    const rawUrl = typeof req.query.url === "string" ? req.query.url : "";
    const requestOrigin = `${req.protocol}://${req.get("host")}`;
    const { target, allowed } = isAllowedPdfUrl(rawUrl, requestOrigin);
    if (!target || !allowed) {
      res.status(400).send("Invalid PDF URL");
      return;
    }

    try {
      const upstream = await fetch(target, { redirect: "follow" });
      if (!upstream.ok) {
        res.status(502).send("PDF backend error");
        return;
      }
      const contentType = upstream.headers.get("content-type") ?? "";
      const contentLength = Number(upstream.headers.get("content-length") ?? 0);
      if (contentLength > MAX_INLINE_PDF_BYTES) {
        res.status(413).send("PDF too large");
        return;
      }
      const body = Buffer.from(await upstream.arrayBuffer());
      if (body.length > MAX_INLINE_PDF_BYTES) {
        res.status(413).send("PDF too large");
        return;
      }
      res.set({
        "Content-Type": contentType.includes("pdf") ? "application/pdf" : "application/pdf",
        "Content-Disposition": "inline; filename=\"document.pdf\"",
        "Content-Length": String(body.length),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.status(200).send(body);
    } catch (err) {
      console.error("[PdfInlineProxy] failed:", err);
      res.status(502).send("PDF proxy error");
    }
  });

  app.get("/manus-storage/*", async (req, res) => {
    const key = (req.params as Record<string, string>)[0];
    if (!key) {
      res.status(400).send("Missing storage key");
      return;
    }

    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }

    try {
      const forgeUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/",
      );
      forgeUrl.searchParams.set("path", key);

      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
      });

      if (!forgeResp.ok) {
        const body = await forgeResp.text().catch(() => "");
        console.error(`[StorageProxy] forge error: ${forgeResp.status} ${body}`);
        res.status(502).send("Storage backend error");
        return;
      }

      const { url } = (await forgeResp.json()) as { url: string };
      if (!url) {
        res.status(502).send("Empty signed URL from backend");
        return;
      }

      res.set("Cache-Control", "no-store");
      res.redirect(307, url);
    } catch (err) {
      console.error("[StorageProxy] failed:", err);
      res.status(502).send("Storage proxy error");
    }
  });
}
