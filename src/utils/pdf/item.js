function escapeHTML(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function image(src, className, width, height) {
  if (!src) return "";
  return `<img class="${className}" width="${width}" height="${height}" loading="lazy" decoding="async" src="https://proxy.lain.today/${escapeHTML(src)}">`;
}

export function generateTimelineItemToHtml(item) {
  const itemHeader = `
		<div class="pdftimeline-item">
        <div class="pdftimeline-item-meta-date">
            ${escapeHTML(item.createdTime)}
        </div>
	`;
  const itemFooter = `
	  <div class="pdftimeline-item-meta-more">
            <div class="pdftimeline-item-meta-activity">
                <div class="pdftimeline-item-username">
                    @${escapeHTML(item.username)}
                </div>
                <div class="pdftimeline-item-class">
                    ${escapeHTML(item.type)}
                </div>
            </div>
            <div class="pdftimeline-item-meta-order">
                id:${escapeHTML(item.id)}
            </div>
        </div>
    </div>
	`;
	const subjectHtml = item.subject ? `
		<div class="pdftimeline-item-main-subject">
			<div class="pdftimeline-item-subject-cover-container">
				${image(item.subject.images?.medium, "pdftimeline-item-subject-cover", 65, 92)}
			</div>
			<div class="pdftimeline-item-main-subject-info">
				<p class="pdftimeline-item-main-subject-info-name">
					${escapeHTML(item.subject.name)}
				</p>
				<p class="pdftimeline-item-main-subject-info-more">
					${escapeHTML(item.subject.info)}
				</p>
			</div>
		</div>
	` : "";
	const socialHtml = item.social ? `
		<div class="pdftimeline-item-main-columnB">
      ${image(item.social.images?.medium, "social-avatar", 60, 60)}
    </div>
	` : `
		<div class="pdftimeline-item-main-columnB" style="width: 0px !important">
    </div>
	`;
	const commentHtml = item.comment ? `
		<div class="pdftimeline-item-main-comment">
      ${escapeHTML(item.comment)}
    </div>
	` : "";
  const itemBody = `
		<div class="pdftimeline-item-main">
      <div class="pdftimeline-item-main-columnA">
        <div class="pdftimeline-item-main-status">
          ${escapeHTML(item.status)}
        </div>
        ${commentHtml}
        ${subjectHtml}
      </div>
			${socialHtml}
    </div>
    `;
	const itemHtml = itemHeader + itemBody + itemFooter;
  return itemHtml;
}
