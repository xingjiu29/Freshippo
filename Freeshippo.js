var url = $request.url;
var body = $response.body || "";
var text = typeof body === "string" ? body : "";

var j;
try {
  j = JSON.parse(text);
} catch (e) {
  $done({});
  throw new Error("parse");
}

var BLOCK_TITLES = [
  "新人商品2023",
  "新人三单券2023",
  "搜索底纹",
  "会员中心入口",
  "互动专区1"
];

var removed = 0;

function blockTitle(t) {
  if (typeof t !== "string") return false;
  for (var i = 0; i < BLOCK_TITLES.length; i++) {
    if (t.indexOf(BLOCK_TITLES[i]) >= 0) return true;
  }
  return false;
}

(function walk(o, depth) {
  if (!o || typeof o !== "object" || depth > 8) return;
  if (Array.isArray(o)) {
    for (var i = o.length - 1; i >= 0; i--) {
      var el = o[i];
      if (el && typeof el === "object" && !Array.isArray(el) && blockTitle(el.title)) {
        o.splice(i, 1);
        removed++;
        continue;
      }
      walk(el, depth + 1);
    }
    return;
  }
  if (Array.isArray(o.scenes)) {
    for (var k = o.scenes.length - 1; k >= 0; k--) {
      var s = o.scenes[k];
      if (s && blockTitle(s.title)) {
        o.scenes.splice(k, 1);
        removed++;
      }
    }
  }
  for (var key in o) walk(o[key], depth + 1);
})(j, 0);

console.log("HEMA_REMOVE removed=" + removed + " url=" + url.slice(0, 50));

$done({ body: JSON.stringify(j) });
