const Database = require('better-sqlite3');
const db = new Database('./data/cuartel.db', { readonly: true });

console.log('== Assignments ==');
const assignments = db.prepare('SELECT id, template_id, template_name, operator_id, operator_name, status, assigned_at, completed_at FROM assignments ORDER BY assigned_at DESC').all();
console.table(assignments);

console.log('\n== Submissions ==');
const submissions = db.prepare('SELECT id, template_id, template_name, operator_id, operator_name, date, signature, created_at FROM submissions ORDER BY date DESC').all();
console.table(submissions);

if (assignments.length === 0 && submissions.length === 0) {
  console.log('\nNo hay datos en la base de datos (¿la ruta backend/data/cuartel.db es correcta?).');
}

// For convenience, show mapping assignments -> submissions
console.log('\n== Matching Assignments -> Submissions ==');
assignments.forEach((a) => {
  const matches = submissions.filter((s) => String(s.template_id) === String(a.template_id) && String(s.operator_id) === String(a.operator_id));
  console.log(`Assignment ${a.id} (template ${a.template_id}) -> ${matches.length} submission(s)`);
  matches.forEach((m) => console.log('  -', m.id, m.date, m.signature));
});
