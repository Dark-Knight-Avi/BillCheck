import { Hono } from "hono";

type Bindings = { ASSETS: { fetch(request: Request): Promise<Response> } };
const app = new Hono<{ Bindings: Bindings }>();

app.get("/api/health", (context) => context.json({ ok: true }));
app.all("/api/*", (context) => context.json({ error: "Not found" }, 404));

// Only browser navigations may fall back to the React page
app.get("*", (context) => {
  if (context.req.header("Sec-Fetch-Mode") !== "navigate") {
    return context.notFound();
  }
  return context.env.ASSETS.fetch(new Request(new URL("/", context.req.url)));
});

export default app;
