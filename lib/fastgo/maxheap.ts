/**
 * Array-backed binary max-heap with generic comparator.
 * O(log n) push, O(log n) pop, O(1) peek.
 *
 * Comparator convention:
 * comparator(a, b) > 0 => a has higher priority than b (sits higher in heap).
 */
export class MaxHeap<T> {
  private data: T[] = [];
  private readonly comparator: (a: T, b: T) => number;

  constructor(comparator?: (a: T, b: T) => number) {
    this.comparator =
      comparator ??
      ((a: T, b: T) => {
        if (a > b) return 1;
        if (a < b) return -1;
        return 0;
      });
  }

  get size(): number {
    return this.data.length;
  }

  get isEmpty(): boolean {
    return this.data.length === 0;
  }

  peek(): T | undefined {
    return this.data[0];
  }

  push(item: T): void {
    this.data.push(item);
    this.bubbleUp(this.data.length - 1);
  }

  pop(): T | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0 && last !== undefined) {
      this.data[0] = last;
      this.bubbleDown(0);
    }
    return top;
  }

  clear(): void {
    this.data = [];
  }

  toArray(): T[] {
    return [...this.data];
  }

  /**
   * Returns a copy of the elements sorted in decreasing priority order without mutating the heap.
   */
  toSortedArray(): T[] {
    const clone = new MaxHeap<T>(this.comparator);
    for (let i = 0; i < this.data.length; i++) {
      clone.push(this.data[i]);
    }
    const result: T[] = [];
    while (!clone.isEmpty) {
      const item = clone.pop();
      if (item !== undefined) result.push(item);
    }
    return result;
  }

  private bubbleUp(idx: number): void {
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      if (this.comparator(this.data[idx], this.data[parentIdx]) > 0) {
        this.swap(idx, parentIdx);
        idx = parentIdx;
      } else {
        break;
      }
    }
  }

  private bubbleDown(idx: number): void {
    const length = this.data.length;
    while (true) {
      let largest = idx;
      const left = (idx << 1) + 1;
      const right = left + 1;

      if (left < length && this.comparator(this.data[left], this.data[largest]) > 0) {
        largest = left;
      }
      if (right < length && this.comparator(this.data[right], this.data[largest]) > 0) {
        largest = right;
      }

      if (largest !== idx) {
        this.swap(idx, largest);
        idx = largest;
      } else {
        break;
      }
    }
  }

  private swap(i: number, j: number): void {
    const tmp = this.data[i];
    this.data[i] = this.data[j];
    this.data[j] = tmp;
  }
}

