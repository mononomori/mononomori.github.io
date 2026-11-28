// Writes the top song of a YouTube Music playlist to now-playing.js, for the profile's NOW PLAYING line.
// Uses YouTube's public playlist feed (no API key). Run from the prototypes folder: node tools/now-playing.mjs
// The playlist must be public or unlisted.
import { writeFileSync } from "node:fs";

const PLAYLIST = "PLbhNHfwMQBPrP2MRJOwORwxh5upr4d8Pe";
const xml = await (await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST}`)).text();
const entry = xml.split("<entry>")[1];
if (!entry) throw new Error("No songs in the playlist feed (is the playlist public?)");

const tag = name => (entry.match(new RegExp(`<${name}>([^<]*)</${name}>`)) || [])[1] ?? "";
const unescape = s => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const id = tag("yt:videoId");
const song = {
  title: unescape(tag("title")),
  artist: unescape(tag("name")).replace(/ - Topic$/, ""),   // auto-generated artist channels end in " - Topic"
  href: `https://music.youtube.com/watch?v=${id}&list=${PLAYLIST}`,
};
writeFileSync(new URL("../now-playing.js", import.meta.url), `window.NOW_PLAYING = ${JSON.stringify(song, null, 2)};\n`);
console.log(`now playing: ${song.title} / ${song.artist}`);
