import { parseTimelineByCatAndType } from "./parser/timelines.js";
import { generateTimelineItemToHtml } from "./pdf/item.js";

export async function downloadTimelines(pages, format, username) {
  const parts = [];
  const html = format === "html";
  for await (const page of pages) {
    if (format === "json") {
      parts.push(...page);
      continue;
    }

    let text = "";
    for (const timeline of page) {
      const item = parseTimelineByCatAndType(timeline, html ? "pdf" : format, username);
      if (item === timeline) continue; // 解析器对不支持的类型返回原对象
      text += (html ? generateTimelineItemToHtml(item) : item) + "\n";
    }
    if (text) parts.push(text);
  }

  const name = `timelines_${username}_${Date.now()}`;
  switch (format) {
    case "json":
      return download([JSON.stringify(parts, null, 2)], `${name}.json`, "application/json");
    case "txt":
      return download(parts, `${name}.txt`, "text/plain");
    case "excel":
      parts.unshift("\uFEFF时间,活动类型,内容,评论\n");
      return download(parts, `${name}.csv`, "text/csv");
    case "html":
      parts.unshift(htmlHeader);
      parts.push("</body></html>");
      return download(parts, `${name}.html`, "text/html");
    default:
      throw new Error(`未知的导出格式: ${format}`);
  }
}

function download(parts, filename, type) {
  const link = document.createElement("a");
  link.download = filename;
  const url = URL.createObjectURL(new Blob(parts, { type: `${type};charset=utf-8` }));
  try {
    link.href = url;
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

const htmlHeader = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src https://proxy.lain.today">
  <title>Bangumi Timeline</title>
  <style>
    .pdftimeline-item {
        width: 100%;
        padding: 10px;
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        font-family: 'SF Pro SC', 'SF Pro Display', 'PingFang SC', 'Lucida Grande', 'Helvetica Neue', Helvetica, Arial, Verdana, sans-serif, "Hiragino Sans GB";
        line-height: 150%;
        /* 打印处理 */
        break-inside: avoid;
        page-break-inside: avoid;
    }

    .pdftimeline-item-meta-date {
        width: 100%;
        font-size: 14px;
        font-weight: 400;
        text-align: left;
        margin-bottom: 5px;
        border-bottom: 1px solid #e8e8e8;
    }

    .pdftimeline-item-main {
        display: flex;
        flex-direction: row;
        width: 100%;
        justify-content: space-between;
    }

    .pdftimeline-item-main-columnA {
        display: flex;
        flex-direction: column;
        flex: 1;
        width: calc(100%-70x);
        padding-right: 10px;
    }

    .pdftimeline-item-main-status {
        width: 100%;
        font-size: 14px;
        margin: 5px 0;
        text-align: justify;
    }

    .pdftimeline-item-main-comment {
        width: 100%;
        font-size: 15px;
        margin: 5px 0;
        border: 1px solid #e8e8e8;
        border-radius: 8px;
        margin: 5px 0;
        padding: 5px 10px;
        text-align: justify;
        box-sizing: border-box;
    }

    .pdftimeline-item-main-subject {
        width: 100%;
        margin: 5px 0;
        border: 1px solid #e8e8e8;
        border-radius: 8px;
        padding: 5px 10px 5px 4px;
        box-sizing: border-box;
        display: flex;
    }

    .pdftimeline-item-subject-cover-container {
        display: flex;
        flex-direction: column; 
        width: 65px;
        height: auto;
        margin-right: 5px;
    }

    .pdftimeline-item-subject-cover {
        width: 65px;
        height: auto;
        margin-top: 0;
        border-radius: 4px;
    }

    .pdftimeline-item-main-subject-info {
        padding-bottom: 0px;
    }

    .pdftimeline-item-main-subject-info-name {
        display: block;
        margin: 0;
        font-size: 13px;
        text-align: justify;
        font-weight: 500;
        line-height: 150%;
        color: #555;
    }

    .pdftimeline-item-main-subject-info-more {
        display: block;
        margin: 0;
        font-size: 12px;
        text-align: justify;
        line-height: 25px;
        color: #999;
    }

    .pdftimeline-item-main-columnB {
        width: 65px;
        height: auto;
    }

    .pdftimeline-item-main-columnB .social-avatar {
        width: 60px;
        height: 60px;
        object-fit: cover;
        border-radius: 4px;
        display: block;
        margin: 0 auto;
        padding-top: 10px;
    }

    .pdftimeline-item-meta-more {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        padding: 5px 10px 5px 0;
    }

    .pdftimeline-item-meta-more div{
        display: flex;
        margin-right: 10px;
        font-size: 12px;
        text-align: justify;
        line-height: 25px;
        height: 25px;
        overflow: hidden;
        color: #999;
    }
    
    * {
      /* 确保文本可选中 */
      * {
          -webkit-user-select: text !important;
          -moz-user-select: text !important;
          -ms-user-select: text !important;
          user-select: text !important;
      }
      
      /* 避免使用可能转换为图像的CSS属性 */
      body, div, p, span {
          -webkit-filter: none !important;
          filter: none !important;
          mix-blend-mode: normal !important;
      }
    }
  </style>
</head>
<body>`;
