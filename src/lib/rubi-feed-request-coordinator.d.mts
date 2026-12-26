export type RubiFeedRequestTicket = {
  version: number;
  identityChanged: boolean;
};

export interface RubiFeedRequestCoordinator {
  begin(userId: string | null): RubiFeedRequestTicket;
  isCurrent(candidateVersion: number): boolean;
  invalidate(): void;
}

export function createRubiFeedRequestCoordinator(): RubiFeedRequestCoordinator;
