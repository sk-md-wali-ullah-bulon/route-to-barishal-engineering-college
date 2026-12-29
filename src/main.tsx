import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import shareImage from "./assets/share-image.jpg";
import "./theme.css";

// Link share করলে game-এর ছবি আসবে: og:image / twitter:image-এ game-এর
// share ছবিটা (রিকশা, ছাগল, কাক, কলেজ গেট) absolute URL হিসাবে বসানো হয়।
// ছবিটা front page-এ দেখানো হয় না — শুধু share preview-এর জন্য।
// index.html-এও একই ছবির static og:image tag আছে crawler-দের জন্য।
function setShareImageMeta() {
  const absolute = new URL(shareImage, document.baseURI).href;
  const tags: Array<[string, string]> = [
    ['meta[property="og:image"]', "og:image"],
    ['meta[name="twitter:image"]', "twitter:image"],
  ];
  for (const [selector, key] of tags) {
    let el = document.head.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement("meta");
      if (key.startsWith("og:")) el.setAttribute("property", key);
      else el.setAttribute("name", key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", absolute);
  }
}
setShareImageMeta();

const queryClient = new QueryClient();

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing root element");
}

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
