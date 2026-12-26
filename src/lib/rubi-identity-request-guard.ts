export function createIdentityRequestGuard() {
  let generation = 0;
  let disposed = false;

  return {
    begin() {
      const requestGeneration = ++generation;
      return () => !disposed && requestGeneration === generation;
    },
    dispose() {
      disposed = true;
      generation += 1;
    },
  };
}
