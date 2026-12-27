// Returns a copy of the list with the item at `index` moved by `offset`
export const moveItem = (list, index, offset) => {
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(index + offset, 0, item);
  return next;
};
