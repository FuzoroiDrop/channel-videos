import { writeFileSync, readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const channel = "UCzmvNEYPU5-oGaY9-vOwt2w";
const res = await fetch("https://www.youtube.com/@FuzoroiDrop/videos?hl=ja", {
  headers: { "Accept-Language": "ja" }, signal: AbortSignal.timeout(25000)
});
assert(res.ok, "YouTube HTTP " + res.status);
const html = await res.text();
const data = JSON.parse(html.split("var ytInitialData = ")[1].split(";</script>")[0]);
assert.equal(data.metadata.channelMetadataRenderer.externalId, channel);
const tab = data.contents.twoColumnBrowseResultsRenderer.tabs.find(t => t.tabRenderer?.selected).tabRenderer;
assert(["動画", "Videos"].includes(tab.title));
const items = [];
for (const entry of tab.content.richGridRenderer.contents) {
  const content = entry.richItemRenderer?.content;
  if (!content) continue;
  const video = content.lockupViewModel || content.videoRenderer;
  if (!video) continue;
  const id = video.contentId || video.videoId;
  const title = video.metadata?.lockupMetadataViewModel?.title.content || video.title?.runs?.[0].text;
  assert(/^[a-zA-Z0-9_-]{11}$/.test(id) && typeof title === "string" && title.trim().length && title.length < 300);
  items.push({ id, title });
  if (items.length === 6) break;
}
assert.equal(new Set(items.map(v => v.id)).size, 6);
const file = "latest.json";
const content = JSON.stringify({ channel, items }, null, 2) + "\n";
if (!existsSync(file) || readFileSync(file, "utf8") !== content) writeFileSync(file, content);

