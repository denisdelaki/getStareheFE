import * as apiClient from './index';

describe('shared api client', () => {
  it('should expose generated client namespace', () => {
    expect(apiClient).toBeDefined();
  });
});
