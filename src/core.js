import { getTimelinePages } from "./api.js";
import { showLoading, hideLoading, showResult } from "./ui.js";
import { downloadTimelines } from "./utils/converToFile.js";

let exporting = false;

export async function exportTimelines(format, checkboxes, username) {
  if (exporting) return;
  const categories = new Set(checkboxes.filter(cb => cb.checked).flatMap(cb => cb.cat));
  if (!categories.size) {
    alert("请至少选择一种类型进行导出");
    return;
  }

  exporting = true;
  try {
    showLoading();
    await downloadTimelines(getTimelinePages(username, categories), format, username);
    showResult("success");
  } catch (error) {
    console.error("导出时间线失败:", error);
    showResult("error");
  } finally {
    exporting = false;
    hideLoading();
  }
}
