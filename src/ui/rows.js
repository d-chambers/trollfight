// Where the units of one row stand. A row is three places wide and a large unit takes two of them, but two large ones may share a row,
// even with a small one between them: then the large ones move out to the ends.

/** @typedef {{row: number, col: number, large?: boolean}} Member */

/** @param {Member} member @param {Member[]} members */
function crowd(member, members) {
  const others = members.filter((other) => other !== member && other.row === member.row);
  return { between: member.large && others.some((other) => !other.large && other.col === 1), pair: member.large && others.some((other) => other.large) };
}

/** The part of the row a unit has in a table, in places from the first: `{ from, size }`. */
export function seatOf(member, members) {
  const { between, pair } = crowd(member, members);
  if (between) return { from: member.col === 0 ? 0 : 2, size: 1 };
  if (pair) return { from: member.col * 1.5, size: 1.5 };
  return { from: member.col, size: member.large ? 2 : 1 };
}

/** Where a unit stands on the battlefield, in places from the first; it need not be whole. */
export function standsAt(member, members) {
  const { between, pair } = crowd(member, members);
  if (between) return member.col === 0 ? -0.3 : 2.3;
  if (pair) return member.col === 0 ? 0.25 : 1.75;
  return member.col + (member.large ? 0.5 : 0);
}

/** The places of a row that nobody covers. */
export function freePlaces(row, members) {
  const seats = members.filter((member) => member.row === row).map((member) => seatOf(member, members));
  return [0, 1, 2].filter((col) => !seats.some(({ from, size }) => from < col + 1 && from + size > col));
}
