const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '../src/app');
const violations = [];
const counts = { templates: 0, buttons: 0, inputs: 0, cards: 0 };
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}
function checkTemplate(file, template) {
  counts.templates++;
  const tags = template.matchAll(/<([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g);
  for (const [, tag, attrs] of tags) {
    const requireAttribute = (attribute, message) => {
      if (!new RegExp(`\\b${attribute}\\b`).test(attrs)) violations.push(`${file}: ${message}`);
    };
    if (tag === 'button') {
      counts.buttons++;
      if (!/\bappButton\b|\bappFilterChip\b/.test(attrs))
        violations.push(`${file}: use appButton or appFilterChip for <button>.`);
    }
    if (['input', 'select', 'textarea'].includes(tag)) {
      counts.inputs++;
      requireAttribute('appInput', `use appInput for <${tag}>.`);
    }
    if (/\bappCard\b/.test(attrs)) counts.cards++;
    const classes = /(?:^|\s)class="([^"]*)"/.exec(attrs)?.[1].split(/\s+/) ?? [];
    if (classes.some((name) => ['card', 'ud-panel'].includes(name)))
      requireAttribute('appCard', 'card surfaces must use appCard.');
    if (tag === 'lucide-icon' || (tag === 'svg' && /\blucide/.test(attrs)))
      violations.push(`${file}: use the shared app-icon registry.`);
    if (
      /\bappButton\b/.test(attrs) &&
      classes.some((name) => /^btn-|^ud-button$|^action-btn$/.test(name))
    )
      violations.push(`${file}: button appearance belongs to ButtonComponent variants.`);
    if (tag === 'app-status-badge' && /\[status\]/.test(attrs))
      violations.push(`${file}: supply a label and semantic tone to StatusBadgeComponent.`);
  }
}
for (const file of walk(root).filter(
  (file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'),
)) {
  const source = fs.readFileSync(file, 'utf8');
  if (file.includes(`${path.sep}shared${path.sep}`) && /from\s+['"][^'"]*features\//.test(source))
    violations.push(`${file}: shared UI must not depend on feature modules.`);
  if (
    file.includes(`${path.sep}features${path.sep}`) &&
    /from\s+['"](?:lucide-angular|@lucide\/angular)['"]/.test(source)
  )
    violations.push(`${file}: feature modules must import IconComponent.`);
  if (!file.includes(`${path.sep}features${path.sep}`)) continue;
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(ast) === 'Component') {
      const config = node.arguments[0];
      if (config && ts.isObjectLiteralExpression(config)) {
        for (const property of config.properties) {
          if (!ts.isPropertyAssignment(property)) continue;
          const name = property.name.getText(ast);
          if (name === 'template' && ts.isNoSubstitutionTemplateLiteral(property.initializer))
            checkTemplate(file, property.initializer.text);
          if (name === 'templateUrl' && ts.isStringLiteral(property.initializer)) {
            const html = path.resolve(path.dirname(file), property.initializer.text);
            checkTemplate(html, fs.readFileSync(html, 'utf8'));
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
}
if (violations.length) {
  console.error(violations.join('\n'));
  process.exitCode = 1;
} else {
  console.log(
    `UI reuse OK: ${counts.templates} feature templates, ${counts.buttons} shared buttons/chips, ${counts.inputs} shared inputs, ${counts.cards} shared card surfaces.`,
  );
}
