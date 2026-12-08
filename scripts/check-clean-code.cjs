const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '../src/app');
const violations = [];
let checked = 0;
function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  });
}
function isSubscription(node) {
  return (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === 'subscribe'
  );
}
for (const file of files(root).filter(
  (file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'),
)) {
  checked++;
  const source = fs.readFileSync(file, 'utf8');
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const component = source.includes('@Component(');
  const feature = file.includes(`${path.sep}features${path.sep}`);
  function report(node, message) {
    const { line } = ast.getLineAndCharacterOfPosition(node.getStart(ast));
    violations.push(
      `${path.relative(path.resolve(__dirname, '..'), file)}:${line + 1}: ${message}`,
    );
  }
  function visit(node) {
    if (node.kind === ts.SyntaxKind.AnyKeyword)
      report(node, 'Use a precise type or unknown instead of explicit any.');
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.expression.getText(ast) === 'console'
    )
      report(
        node,
        'Handle errors through application state or ToastService; remove console-only handling.',
      );
    if (isSubscription(node)) {
      for (let parent = node.parent; parent; parent = parent.parent) {
        if (isSubscription(parent)) {
          report(node, 'Compose observables with switchMap/forkJoin instead of nesting subscribe.');
          break;
        }
      }
      const receiver = node.expression.expression.getText(ast);
      const callback = node.arguments[0];
      const observer = callback && ts.isObjectLiteralExpression(callback) ? callback : null;
      const error = observer?.properties.find(
        (property) => property.name?.getText(ast) === 'error',
      );
      if (
        error &&
        ts.isPropertyAssignment(error) &&
        ts.isArrowFunction(error.initializer) &&
        ts.isBlock(error.initializer.body) &&
        error.initializer.body.statements.length === 0
      )
        report(error, 'Do not silently discard observable errors.');
      if (component && feature) {
        const managed =
          receiver.includes('takeUntilDestroyed') ||
          (source.includes('ngOnDestroy') && source.includes('this.request?.unsubscribe()'));
        if (!managed)
          report(node, 'Tie component subscriptions to destruction or explicitly dispose them.');
        const controlledStream = receiver.includes('catchError') || receiver.includes('.saved$');
        if (!error && !controlledStream)
          report(node, 'Handle failures explicitly for asynchronous feature actions.');
      }
    }
    if (ts.isClassDeclaration(node)) {
      for (const [method, contract] of [
        ['ngOnInit', 'OnInit'],
        ['ngOnDestroy', 'OnDestroy'],
        ['ngOnChanges', 'OnChanges'],
        ['ngAfterViewInit', 'AfterViewInit'],
      ]) {
        if (
          node.members.some((member) => member.name?.getText(ast) === method) &&
          !node.heritageClauses?.some((clause) =>
            clause.types.some((type) => type.expression.getText(ast) === contract),
          )
        )
          report(node, `Declare implements ${contract} for ${method}.`);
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
  const result = spawnSync(
    process.execPath,
    [
      require.resolve('typescript/bin/tsc'),
      '-p',
      path.resolve(__dirname, '../tsconfig.app.json'),
      '--noEmit',
    ],
    { stdio: 'inherit' },
  );
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
  if (process.exitCode === 0)
    console.log(
      `Clean code checks OK: ${checked} production TypeScript files, strict types and unused-symbol checks, subscription lifecycle, explicit errors and lifecycle contracts.`,
    );
}
