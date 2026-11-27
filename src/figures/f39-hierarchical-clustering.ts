export const MEASUREMENTS = [1, 2, 5, 9, 10, 16] as const;

export type Cluster = {
  members: number[];
  height: number;
  children?: [Cluster, Cluster];
};

/** Distances are absolute gaps between measurements, in centimeters. */
export function singleLinkage(values: readonly number[]): Cluster | undefined {
  const groups: Cluster[] = values.map((_, index) => ({ members: [index], height: 0 }));
  while (groups.length > 1) {
    let best = { left: 0, right: 1, height: Infinity };
    for (const [left, group] of groups.entries()) {
      for (let right = left + 1; right < groups.length; right++) {
        for (const a of group.members) {
          for (const b of groups[right]!.members) {
            const height = Math.abs(values[a]! - values[b]!);
            if (height < best.height) best = { left, right, height };
          }
        }
      }
    }
    const [right] = groups.splice(best.right, 1);
    const left = groups[best.left]!;
    groups[best.left] = {
      members: [...left.members, ...right!.members],
      height: best.height,
      children: [left, right!],
    };
  }
  return groups[0];
}

export function cutTree(node: Cluster, height: number): number[][] {
  if (!node.children || node.height <= height) return [node.members];
  return node.children.flatMap((child) => cutTree(child, height));
}
