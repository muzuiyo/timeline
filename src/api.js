const baseUrl = "https://next.bgm.tv/p1";
const proxyUrl = "https://proxy.lain.today/";
const limit = 20;

export async function* getTimelinePages(username, categories) {
  let apiUrl = `${proxyUrl}${baseUrl}/users/${username}/timeline?limit=${limit}`;
  // 接口只支持单个 cat；多选（包括“其他”）共用一条分页链。
  if (categories.size === 1) {
    const [cat] = categories;
    apiUrl += `&cat=${cat}`;
  }

  let until = Infinity;
  while (true) {
    const url = until === Infinity ? apiUrl : `${apiUrl}&until=${until}`;
    const page = await fetchWithRetry(url, 3, 1000);
    if (!Array.isArray(page)) throw new Error("时间线响应格式错误");
    if (page.length === 0) return;

    // 按 ID 倒序分页，游标同时用于去重，无需保存历史 ID。
    const previous = until;
    const matches = [];
    for (const item of page) {
      if (!Number.isSafeInteger(item.id)) throw new Error("时间线 ID 无效");
      if (item.id >= previous || item.id === until) continue;
      if (item.id > until) throw new Error("时间线顺序异常");
      until = item.id;
      if (categories.has(item.cat)) matches.push(item);
    }
    if (until === previous) throw new Error("时间线分页游标未推进");
    if (matches.length) yield matches;
    if (page.length < limit) return;
  }
}

// 带重试的fetch函数
async function fetchWithRetry(url, maxRetries, delay) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30000) });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      if (attempt === maxRetries) {
        throw new Error(`请求失败，重试${maxRetries}次后仍失败: ${error.message}`);
      }
      console.warn(`第${attempt}次请求失败，${delay}ms后重试...`, error.message);
      await sleep(delay);
      delay *= 2;
    }
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
