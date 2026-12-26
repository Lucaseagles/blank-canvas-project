export function createRubiFeedRequestCoordinator() {
  let currentUserId;
  let initialized = false;
  let version = 0;

  return {
    begin(userId) {
      const identityChanged = !initialized || userId !== currentUserId;
      initialized = true;
      currentUserId = userId;
      return { version: ++version, identityChanged };
    },
    isCurrent(candidateVersion) {
      return candidateVersion === version;
    },
    invalidate() {
      version += 1;
    },
  };
}
