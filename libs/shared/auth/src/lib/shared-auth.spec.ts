import { AuthService } from './services/auth.service';

describe('shared auth', () => {
  it('should expose unauthenticated state by default', () => {
    const service = new AuthService();
    expect(service.isAuthenticated()).toBe(false);
  });
});
