(() => {
  function divider() {
    const rule = document.createElement('hr');
    rule.className = 'sql-step-divider';
    return rule;
  }

  function codeBlock(template, label, sql) {
    const figure = template ? template.cloneNode(true) : document.createElement('figure');
    if (!template) figure.innerHTML = '<figcaption></figcaption><pre><code></code></pre>';
    const caption = figure.querySelector('figcaption');
    const context = caption?.textContent.trim();
    if (caption) caption.textContent = context ? `${label} · ${context}` : label;
    figure.querySelector('pre code').textContent = sql;
    return figure;
  }

  function buildPreviews(input, figure) {
    const grids = input.querySelectorAll('[data-preview-sql]');
    if (grids.length && input.matches('details')) input.open = true;
    for (const grid of grids) {
      grid.before(codeBlock(figure, '执行前查询', grid.dataset.previewSql));
    }
  }

  function stageInputs(figure) {
    const previous = figure.previousElementSibling;
    let next = figure.nextElementSibling;
    while (next?.matches('p.sql-input-note')) next = next.nextElementSibling;
    const inputs = [];
    if (previous?.matches('.input-grids')) inputs.push(previous);
    if (next?.matches('.input-grids') && !next.nextElementSibling?.matches('figure')) inputs.push(next);
    const nestedInput = next?.querySelector(':scope > .input-grids');
    if (nestedInput && next.matches('.execution-grids')) inputs.push(nestedInput);
    if (inputs.length === 0) return;

    const code = figure.querySelector('pre code');
    const splitAt = inputs[0].dataset.actionStarts;
    if (splitAt) {
      const sql = code.textContent;
      const offset = sql.indexOf(splitAt);
      if (offset > 0) {
        figure.before(codeBlock(figure, '准备', sql.slice(0, offset).trimEnd()));
        code.textContent = sql.slice(offset);
      }
    }
    for (const input of inputs) {
      buildPreviews(input, figure);
      figure.before(input);
    }
    figure.before(divider());
  }

  function stageRecordedResults(group) {
    const grids = Array.from(group.querySelectorAll(':scope > .sql-grid-viewport'));
    const first = grids[0];
    const label = first?.querySelector('.sql-caption-context')?.textContent || '';
    if (grids.length < 2 || !/(?:执行|操作|更新|写入|插入|删除|变更|修改|同步)前/u.test(label)) return;
    let figure = group.previousElementSibling;
    while (figure?.matches('p.sql-input-note')) figure = figure.previousElementSibling;
    const code = figure?.matches('figure') && figure.querySelector('pre code');
    const query = first.querySelector('caption code')?.textContent.trim();
    if (!code || !query || !/^SELECT\b/iu.test(query)) return;

    const sql = code.textContent;
    const start = sql.indexOf(query);
    if (start < 0) return;
    const afterPreview = sql.slice(start + query.length).trimStart();
    if (!afterPreview) return;

    let execution = afterPreview;
    const cleanup = grids[2]?.querySelector('.sql-caption-context')?.textContent || '';
    const rollbackOffset = /回滚后/u.test(cleanup) ? afterPreview.search(/^ROLLBACK(?: TRANSACTION)?;\s*$/imu) : -1;
    if (rollbackOffset > 0) {
      execution = afterPreview.slice(0, rollbackOffset).trimEnd();
      grids[2].before(codeBlock(figure, '回滚并复查', afterPreview.slice(rollbackOffset)));
    }
    figure.before(codeBlock(figure, '执行前查询', sql.slice(0, start + query.length).trim()));
    figure.before(first, divider());
    code.textContent = execution;
  }

  function init() {
    for (const group of document.querySelectorAll('.execution-grids')) stageRecordedResults(group);
    for (const figure of document.querySelectorAll('main figure')) {
      if (figure.querySelector('pre code')) stageInputs(figure);
    }
    for (const input of document.querySelectorAll('main .input-grids')) {
      const variant = input.nextElementSibling;
      if (variant?.matches('div[data-dialects]') && variant.querySelector('figure pre code')) {
        buildPreviews(input, null);
        input.after(divider());
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
