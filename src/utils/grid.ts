import type { Cell, GridSize } from '../algorithms/types';

export const DEFAULT_GRID_SIZE: GridSize = {
  rows: 20,
  cols: 20,
};

export function cellKey(cell: Cell): string {
  return `${cell.row},${cell.col}`;
}

export function sameCell(a: Cell | null, b: Cell | null): boolean {
  return Boolean(a && b && a.row === b.row && a.col === b.col);
}

export function isInsideGrid(cell: Cell, size: GridSize): boolean {
  return (
    cell.row >= 0 &&
    cell.row < size.rows &&
    cell.col >= 0 &&
    cell.col < size.cols
  );
}

export function createEmptyGrid(size: GridSize = DEFAULT_GRID_SIZE): Cell[] {
  const cells: Cell[] = [];

  for (let row = 0; row < size.rows; row += 1) {
    for (let col = 0; col < size.cols; col += 1) {
      cells.push({ row, col });
    }
  }

  return cells;
}
