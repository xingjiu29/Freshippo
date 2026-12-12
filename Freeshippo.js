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
  "互动专区1",
  "三排圈",
  "一拖四"
];

var BLOCK_INNER = ["双12", "今日疯抢", "轻松下厨房"];
var SPLASH_BIZ = ["poweron_ad", "powerOnAd", "startup"];

var removed = 0;
var handled = false;

function matchAny(t, list) {
  if (typeof t !== "string") return false;
  for (var i = 0; i < list.length; i++) {
    if (t.indexOf(list[i]) >= 0) return true;
  }
  return false;
}

function innerHit(o) {
  try {
    var s = JSON.stringify(o);
    if (s.length > 60000) return false;
    return matchAny(s, BLOCK_INNER);
  } catch (e) {}
  return false;
}

function dropFromArray(arr) {
  var n = 0;
  for (var i = arr.length - 1; i >= 0; i--) {
    var el = arr[i];
    if (!el || typeof el !== "object") continue;
    if (matchAny(el.title, BLOCK_TITLES) || (el.title && matchAny(String(el.title), BLOCK_INNER))) {
      arr.splice(i, 1);
      n++;
      continue;
    }
    if (Array.isArray(el.subScenes)) {
      for (var k = el.subScenes.length - 1; k >= 0; k--) {
        if (innerHit(el.subScenes[k])) {
          el.subScenes.splice(k, 1);
          n++;
        }
      }
    }
  }
  return n;
}

if (url.indexOf("querysinglepage") >= 0) {
  var scenes = (j.data || {}).scenes;
  if (Array.isArray(scenes)) {
    for (var s = scenes.length - 1; s >= 0; s--) {
      var code = "";
      try {
        code = String(scenes[s].bizCode || "");
      } catch (e) {}
      if (matchAny(code, SPLASH_BIZ)) {
        scenes.splice(s, 1);
        removed++;
      }
    }
  }
  handled = true;
  console.log("HEMA_SPLASH removed=" + removed);
}

if (!handled && url.indexOf("querytabfeedstream") >= 0) {
  var pageName = "";
  try {
    pageName = String((j.data || {}).pageName || "");
  } catch (e) {}
  if ((pageName.indexOf("购物车") >= 0 || pageName.indexOf("我的") >= 0) && Array.isArray((j.data || {}).scenes)) {
    removed = j.data.scenes.length;
    j.data.scenes = [];
    handled = true;
    console.log("HEMA_FEED cleared=" + pageName + "|" + removed);
  }
}

if (!handled) {
  (function walk(o, depth) {
    if (!o || typeof o !== "object" || depth > 10) return;
    if (Array.isArray(o)) {
      removed += dropFromArray(o);
      for (var i = 0; i < o.length; i++) walk(o[i], depth + 1);
      return;
    }
    for (var key in o) walk(o[key], depth + 1);
  })(j, 0);
  console.log("HEMA_REMOVE removed=" + removed + " url=" + url.slice(0, 50));
}

$done({ body: JSON.stringify(j) });
