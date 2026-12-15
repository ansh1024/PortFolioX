// One in-flight write per workspace. Cancellation suppresses stale feedback; it
// cannot undo a request already accepted by the server.
export function createOperationGate(isActive = () => true) {
  let active = null;
  return {
    begin() {
      if (active || !isActive()) return null;
      active = {};
      return active;
    },
    current(ticket) { return !!ticket && active === ticket && isActive(); },
    finish(ticket) {
      if (!ticket || active !== ticket) return false;
      active = null;
      return isActive();
    },
    cancel() { active = null; },
  };
}
