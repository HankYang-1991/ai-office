// The player's design: a list of parts and the joints between them. Building edits the
// blueprint; pressing play simulates a fresh copy of it.
import { linkCost, partCost } from './catalog.js';

export class Blueprint {
  constructor(data) {
    this.parts = [];
    this.links = [];
    this.nextId = 1;
    if (data) this.load(data);
  }

  load(data) {
    this.parts = data.parts.map((p) => ({ ...p }));
    this.links = data.links.map((l) => ({ ...l }));
    this.nextId = data.nextId ?? 1 + Math.max(0, ...this.parts.map((p) => p.id), ...this.links.map((l) => l.id));
  }

  serialize() {
    return {
      parts: this.parts.map((p) => ({ ...p })),
      links: this.links.map((l) => ({ ...l })),
      nextId: this.nextId,
    };
  }

  addPart(part) {
    const record = { a: 0, ...part, id: this.nextId++ };
    this.parts.push(record);
    return record;
  }

  addLink(link) {
    const record = { ...link, id: this.nextId++ };
    this.links.push(record);
    return record;
  }

  part(id) {
    return this.parts.find((p) => p.id === id) ?? null;
  }

  removePart(id) {
    this.parts = this.parts.filter((p) => p.id !== id);
    this.links = this.links.filter((l) => l.a !== id && l.b !== id);
  }

  removeLink(id) {
    this.links = this.links.filter((l) => l.id !== id);
  }

  clear() {
    this.parts = [];
    this.links = [];
  }

  cost() {
    let total = 0;
    for (const part of this.parts) total += partCost(part);
    for (const link of this.links) total += linkCost(link);
    return total;
  }

  count(kind) {
    return this.parts.filter((p) => p.kind === kind).length;
  }
}
