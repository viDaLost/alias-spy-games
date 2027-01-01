// Deploy only to the isolated jerusalem-courtyards-preview Worker, with build/index.html as a text module named page.html.
import page from "./page.html";
export default {
  fetch(request) {
    const url = new URL(request.url);
    const ok = ["/", "/index.html", "/menu"].includes(url.pathname);
    return new Response(ok ? page : "Not found", {
      status: ok ? 200 : 404,
      headers: {
        "Content-Type": "text/html; charset=UTF-8",
        "Cache-Control": "no-cache",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff"
      }
    });
  }
};

