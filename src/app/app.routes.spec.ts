import { routes } from './app.routes';
describe('feature routes', () => {
  it('resolves static publication routes before item identifiers', async () => {
    const paths = routes.map((r) => r.path);
    expect(paths.indexOf('lost-found/new')).toBeLessThan(paths.indexOf('lost-found/:id'));
    expect(paths.indexOf('lost-found/mine')).toBeLessThan(paths.indexOf('lost-found/:id'));
    for (const path of [
      'dashboard',
      'profile',
      'lost-found/new',
      'lost-found/mine',
      'lost-found/:id/edit',
    ])
      expect(routes.some((r) => r.path === path && (!!r.loadComponent || !!r.redirectTo))).toBe(
        true,
      );
  });
});
