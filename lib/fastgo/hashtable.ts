/**
 * Open addressing hash table with triangular (quadratic) probing on power-of-two capacity.
 * Uses FNV-1a string hashing, tombstone deletion, and load-factor 0.5 resize.
 * Exposes live probe count metrics.
 */

function fnv1a(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

interface Entry<T> {
  key: string;
  value: T;
  deleted: boolean;
}

export class HashTable<T> {
  private entries: (Entry<T> | null)[];
  private _capacity: number;
  private _size = 0;
  private _tombstones = 0;

  // Diagnostic / live simulation metrics
  public totalLookups = 0;
  public totalProbes = 0;
  public lastProbeCount = 0;

  constructor(initialCapacity = 16) {
    // Ensure initial capacity is a power of two
    let cap = 16;
    while (cap < initialCapacity) cap <<= 1;
    this._capacity = cap;
    this.entries = new Array(this._capacity).fill(null);
  }

  get size(): number {
    return this._size;
  }

  get capacity(): number {
    return this._capacity;
  }

  get averageProbes(): number {
    if (this.totalLookups === 0) return 0;
    return Number((this.totalProbes / this.totalLookups).toFixed(2));
  }

  resetStats(): void {
    this.totalLookups = 0;
    this.totalProbes = 0;
    this.lastProbeCount = 0;
  }

  set(key: string, value: T): void {
    if ((this._size + this._tombstones + 1) / this._capacity >= 0.5) {
      this.resize(this._capacity * 2);
    }

    const hash = fnv1a(key);
    const mask = this._capacity - 1;
    let firstTombstoneIdx = -1;

    for (let step = 0; step < this._capacity; step++) {
      const offset = (step * (step + 1)) >>> 1;
      const idx = (hash + offset) & mask;
      const entry = this.entries[idx];

      if (entry === null) {
        // Empty bucket found
        const targetIdx = firstTombstoneIdx !== -1 ? firstTombstoneIdx : idx;
        if (targetIdx === firstTombstoneIdx) {
          this._tombstones--;
        }
        this.entries[targetIdx] = { key, value, deleted: false };
        this._size++;
        return;
      }

      if (entry.deleted) {
        if (firstTombstoneIdx === -1) {
          firstTombstoneIdx = idx;
        }
        continue;
      }

      if (entry.key === key) {
        // Existing key overwrite
        entry.value = value;
        return;
      }
    }

    // Fallback if all buckets visited (should never happen with load factor <= 0.5)
    if (firstTombstoneIdx !== -1) {
      this.entries[firstTombstoneIdx] = { key, value, deleted: false };
      this._tombstones--;
      this._size++;
    } else {
      this.resize(this._capacity * 2);
      this.set(key, value);
    }
  }

  get(key: string): T | undefined {
    this.totalLookups++;
    const hash = fnv1a(key);
    const mask = this._capacity - 1;
    let probes = 0;

    for (let step = 0; step < this._capacity; step++) {
      probes++;
      const offset = (step * (step + 1)) >>> 1;
      const idx = (hash + offset) & mask;
      const entry = this.entries[idx];

      if (entry === null) {
        this.totalProbes += probes;
        this.lastProbeCount = probes;
        return undefined;
      }

      if (!entry.deleted && entry.key === key) {
        this.totalProbes += probes;
        this.lastProbeCount = probes;
        return entry.value;
      }
    }

    this.totalProbes += probes;
    this.lastProbeCount = probes;
    return undefined;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    const hash = fnv1a(key);
    const mask = this._capacity - 1;

    for (let step = 0; step < this._capacity; step++) {
      const offset = (step * (step + 1)) >>> 1;
      const idx = (hash + offset) & mask;
      const entry = this.entries[idx];

      if (entry === null) {
        return false;
      }

      if (!entry.deleted && entry.key === key) {
        entry.deleted = true;
        this._size--;
        this._tombstones++;
        return true;
      }
    }

    return false;
  }

  clear(): void {
    this.entries = new Array(this._capacity).fill(null);
    this._size = 0;
    this._tombstones = 0;
    this.resetStats();
  }

  entriesArray(): [string, T][] {
    const res: [string, T][] = [];
    for (let i = 0; i < this._capacity; i++) {
      const entry = this.entries[i];
      if (entry !== null && !entry.deleted) {
        res.push([entry.key, entry.value]);
      }
    }
    return res;
  }

  private resize(newCapacity: number): void {
    const oldEntries = this.entries;
    this._capacity = newCapacity;
    this.entries = new Array(this._capacity).fill(null);
    this._size = 0;
    this._tombstones = 0;

    for (let i = 0; i < oldEntries.length; i++) {
      const entry = oldEntries[i];
      if (entry !== null && !entry.deleted) {
        this.set(entry.key, entry.value);
      }
    }
  }
}

