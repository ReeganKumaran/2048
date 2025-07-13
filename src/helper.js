const SIZE = 4;

export const slideLine = (line) => {
  const compressed = line.filter((n) => n !== 0);
  const merged = [];
  for (let i = 0; i < compressed.length; i++) {
    if (compressed[i] === compressed[i + 1]) {
      merged.push(compressed[i] * 2);
      i++; // skip its neighbour
    } else {
      merged.push(compressed[i]);
    }
  }
  while (merged.length < SIZE) merged.push(0);
  return merged;
};
const index = (row, col) => row * SIZE + col;
export const moveUp = (board) => {
  const next = [...board];
  for (let col = 0; col < SIZE; col++) {
    // pull the column, slide it, write it back
    const colVals = [];
    for (let row = 0; row < SIZE; row++) colVals.push(board[index(row, col)]);
    const slid = slideLine(colVals);
    for (let row = 0; row < SIZE; row++) next[index(row, col)] = slid[row];
  }
  return next;
};

export const moveDown = (board) => {
  const next = [...board];
  for (let col = 0; col < SIZE; col++) {
    const colVals = [];
    for (let row = SIZE - 1; row >= 0; row--)
      colVals.push(board[index(row, col)]);
    const slid = slideLine(colVals);
    for (let row = SIZE - 1, i = 0; row >= 0; row--, i++)
      next[index(row, col)] = slid[i];
  }
  return next;
};

export const moveLeft = (board) => {
  const next = [...board];
  for (let row = 0; row < SIZE; row++) {
    const rowVals = [];
    for (let col = 0; col < SIZE; col++) rowVals.push(board[index(row, col)]);
    const slid = slideLine(rowVals);
    for (let col = 0; col < SIZE; col++) next[index(row, col)] = slid[col];
  }
  return next;
};

export const moveRight = (board) => {
  const next = [...board];
  for (let row = 0; row < SIZE; row++) {
    const rowVals = [];
    for (let col = SIZE - 1; col >= 0; col--)
      rowVals.push(board[index(row, col)]);
    const slid = slideLine(rowVals);
    for (let col = SIZE - 1, i = 0; col >= 0; col--, i++)
      next[index(row, col)] = slid[i];
  }
  return next;
};

export const colorPicker = (value) => {
  switch (value) {
    case 0:
      return "bg-orange-200";
    case 2:
      return "bg-orange-200";
    case 4:
      return "bg-orange-300";
    case 8:
      return "bg-orange-400";
    case 16:
      return "bg-orange-500";
    case 32:
      return "bg-orange-600";
    case 64:
      return "bg-orange-700";
    case 128:
      return "bg-red-200";
    case 256:
      return "bg-red-300";
    case 512:
      return "bg-red-400";
    case 1024:
      return "bg-red-500";
    case 2048:
      return "bg-red-600";
    case 4096:
      return "bg-lime-200";
    case 8192:
      return "bg-lime-300";
    case 16384:
      return "bg-lime-400";
    default:
      return "bg-orange-200";
  }
};
