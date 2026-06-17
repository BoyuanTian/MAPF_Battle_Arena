import type { Cell } from './types';
import { cellKey } from '../utils/grid';

function edgeKey(from: Cell, to: Cell, toTime: number): string {
  return `${cellKey(from)}->${cellKey(to)}@${toTime}`;
}

export class ReservationTable {
  private readonly vertexReservations = new Map<number, Set<string>>();
  private readonly edgeReservations = new Set<string>();

  reserveVertex(cell: Cell, time: number): void {
    const reservationsAtTime = this.vertexReservations.get(time) ?? new Set<string>();
    reservationsAtTime.add(cellKey(cell));
    this.vertexReservations.set(time, reservationsAtTime);
  }

  isVertexReserved(cell: Cell, time: number): boolean {
    return this.vertexReservations.get(time)?.has(cellKey(cell)) ?? false;
  }

  reserveEdge(from: Cell, to: Cell, toTime: number): void {
    this.edgeReservations.add(edgeKey(from, to, toTime));
  }

  isEdgeReserved(from: Cell, to: Cell, toTime: number): boolean {
    return this.edgeReservations.has(edgeKey(from, to, toTime));
  }

  hasEdgeConflict(from: Cell, to: Cell, toTime: number): boolean {
    return this.isEdgeReserved(to, from, toTime);
  }

  reservePath(path: Cell[], maxTime: number): void {
    if (path.length === 0) {
      return;
    }

    for (let time = 0; time < path.length; time += 1) {
      this.reserveVertex(path[time], time);

      if (time > 0) {
        this.reserveEdge(path[time - 1], path[time], time);
      }
    }

    const finalCell = path[path.length - 1];

    for (let time = path.length; time <= maxTime; time += 1) {
      this.reserveVertex(finalCell, time);
    }
  }
}
