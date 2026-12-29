// Tiny Express-compatible router so the original backend routes run unchanged in Next.js
export function express() {
  const stack = [];
  const add = (method) => (path, ...fns) => {
    const keys = [];
    const src = path.replace(/\/+$/, "").replace(/\./g, "\\.").replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)"));
    stack.push({ method, re: new RegExp(`^${src}${method === "USE" ? "(?=/|$)" : "$"}`), keys, fns });
  };
  const app = { get: add("GET"), post: add("POST"), put: add("PUT"), patch: add("PATCH"), delete: add("DELETE"), use: add("USE") };

  app.handle = async (request, pathname) => {
    const url = new URL(request.url);
    const path = pathname.replace(/\/+$/, "");
    const headers = Object.fromEntries(request.headers);
    const req = {
      headers, path, protocol: "https", params: {}, body: {},
      query: Object.fromEntries(url.searchParams),
      get: (h) => headers[h.toLowerCase()],
      cookies: Object.fromEntries((headers.cookie || "").split(";").map((c) => c.trim().split("=")).filter((c) => c[0]).map(([k, ...v]) => [k, v.join("=")])),
    };
    const out = new Headers();
    let status = 200, response;
    const res = {
      status: (s) => ((status = s), res),
      set: (k, v) => (out.set(k, v), res),
      type: (t) => res.set("Content-Type", t.includes("/") ? t : `${t}; charset=utf-8`),
      send: (b) => { response = new Response(b, { status, headers: out }); return res; },
      json: (d) => res.type("application/json").send(JSON.stringify(d)),
    };
    try {
      const type = headers["content-type"] || "";
      if (request.method !== "GET" && request.method !== "HEAD") {
        if (+headers["content-length"] > 12 * 1024 * 1024) return Response.json({ detail: "Payload too large" }, { status: 413 });
        if (type.includes("application/json")) req.body = await request.json().catch(() => ({}));
        else if (type.includes("multipart/form-data")) req.form = await request.formData();
      }
      const method = request.method === "HEAD" ? "GET" : request.method;
      for (const r of stack) {
        if (r.method !== "USE" && r.method !== method) continue;
        const m = path.match(r.re);
        if (!m) continue;
        req.params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
        for (const fn of r.fns) {
          let next = false;
          await fn(req, res, () => (next = true));
          if (response) return response;
          if (!next) break;
        }
      }
      return Response.json({ detail: "Not found" }, { status: 404 });
    } catch (e) {
      console.error("SERVER ERROR:", e);
      return Response.json({ detail: e.message || "Internal server error" }, { status: e.status || 500 });
    }
  };
  return app;
}

export function multer({ limits, fileFilter }) {
  return {
    single: (name) => async (req, res, next) => {
      const f = req.form?.get(name);
      if (f && typeof f !== "string") {
        if (f.size > limits.fileSize) return res.status(413).json({ detail: "File too large" });
        const file = { originalname: f.name, mimetype: f.type, size: f.size, buffer: Buffer.from(await f.arrayBuffer()) };
        fileFilter(req, file, (_, ok) => ok && (req.file = file));
      }
      next();
    },
  };
}
multer.memoryStorage = () => null;
