import { origin } from "./siteUrl";
export default function sitemap() {
  return ["/", "/play", "/tour"].map((path) => ({
    url: new URL(path, origin).href,
  }));
}
