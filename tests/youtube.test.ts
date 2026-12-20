import test from "node:test";
import assert from "node:assert/strict";
import { idDoCanal, urlAoVivo, urlUltimosVideos } from "../src/lib/youtube.ts";

const ID = "UCabcdefghijklmnopqrstuv";

test("aceita só código de canal válido", () => {
  process.env.YOUTUBE_CHANNEL_ID = ID;
  assert.equal(idDoCanal(), ID);
  for (const ruim of ["", "abc", "@bahiawebtv3468", `${ID}"><script>`, "UC123"]) {
    process.env.YOUTUBE_CHANNEL_ID = ruim;
    assert.equal(idDoCanal(), null);
  }
});

test("monta os endereços de ao vivo e de últimos vídeos", () => {
  assert.equal(urlAoVivo(ID), `https://www.youtube-nocookie.com/embed/live_stream?channel=${ID}`);
  assert.equal(urlUltimosVideos(ID), "https://www.youtube-nocookie.com/embed/videoseries?list=UUabcdefghijklmnopqrstuv");
});
