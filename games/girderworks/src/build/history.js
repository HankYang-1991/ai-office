// Undo and redo as blueprint snapshots.
const LIMIT = 80;

export class History {
  constructor() {
    this.past = [];
    this.future = [];
  }

  /** Call with the blueprint as it is before a change. */
  record(blueprint) {
    this.past.push(blueprint.serialize());
    if (this.past.length > LIMIT) this.past.shift();
    this.future.length = 0;
  }

  discardLast() {
    this.past.pop();
  }

  undo(blueprint) {
    if (!this.past.length) return false;
    this.future.push(blueprint.serialize());
    blueprint.load(this.past.pop());
    return true;
  }

  redo(blueprint) {
    if (!this.future.length) return false;
    this.past.push(blueprint.serialize());
    blueprint.load(this.future.pop());
    return true;
  }
}
