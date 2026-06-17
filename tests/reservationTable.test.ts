import { describe, expect, it } from 'vitest';
import { ReservationTable } from '../src/algorithms/reservationTable';

describe('ReservationTable', () => {
  it('tracks vertex reservations by timestep', () => {
    const reservations = new ReservationTable();
    const cell = { row: 1, col: 2 };

    reservations.reserveVertex(cell, 3);

    expect(reservations.isVertexReserved(cell, 3)).toBe(true);
    expect(reservations.isVertexReserved(cell, 2)).toBe(false);
  });

  it('tracks exact edge reservations', () => {
    const reservations = new ReservationTable();
    const from = { row: 0, col: 0 };
    const to = { row: 0, col: 1 };

    reservations.reserveEdge(from, to, 1);

    expect(reservations.isEdgeReserved(from, to, 1)).toBe(true);
    expect(reservations.isEdgeReserved(to, from, 1)).toBe(false);
  });

  it('detects edge swap conflicts', () => {
    const reservations = new ReservationTable();
    const from = { row: 0, col: 0 };
    const to = { row: 0, col: 1 };

    reservations.reserveEdge(from, to, 1);

    expect(reservations.hasEdgeConflict(to, from, 1)).toBe(true);
    expect(reservations.hasEdgeConflict(to, from, 2)).toBe(false);
  });

  it('reserves the final cell through the planning horizon', () => {
    const reservations = new ReservationTable();
    const path = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
    ];

    reservations.reservePath(path, 4);

    expect(reservations.isVertexReserved({ row: 0, col: 1 }, 1)).toBe(true);
    expect(reservations.isVertexReserved({ row: 0, col: 1 }, 4)).toBe(true);
  });
});
