export const parseOptionalDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const endOfDay = (date) => new Date(date.getTime() + 86400000 - 1);

export const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const buildSubmissionRowsHtml = (submission) => (submission.results || []).map((result, idx) => `
      <tr>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${idx + 1}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.item)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.status)}</td>
        <td style="padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;">${escapeHtml(result.observation || '-')}</td>
      </tr>
    `).join('');

export const buildSubmissionPrintHtml = (submission) => {
  const rows = buildSubmissionRowsHtml(submission);

  return `<!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(submission.templateName)}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
            h1 { margin-bottom: 8px; }
            .meta { margin-bottom: 16px; color: #334155; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; background: #f8fafc; padding: 8px 6px; border-bottom: 2px solid #cbd5e1; }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(submission.templateName)}</h1>
          <div class="meta">
            <div><strong>Fecha:</strong> ${escapeHtml(new Date(submission.date).toLocaleString())}</div>
            <div><strong>Responsable:</strong> ${escapeHtml(submission.operatorName || '-')}</div>
            <div><strong>Firma:</strong> ${escapeHtml(submission.signature || '-')}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Ítem</th>
                <th>Estado</th>
                <th>Observación</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>`;
};