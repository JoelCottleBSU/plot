
//takes in the number of one cell, how many columns the grid has and how many cells there are in total, then checks each side (left, right, above, below) is actually on the grid and not past an edge - returns the list of neighbouring cell numbers
function neighbourIndexes(index, cols, total) {
  const neighbours = [];
  if (index % cols !== 0) neighbours.push(index - 1);
  if (index % cols !== cols - 1) neighbours.push(index + 1);
  if (index - cols >= 0) neighbours.push(index - cols);
  if (index + cols < total) neighbours.push(index + cols);
  return neighbours;
}

//takes in two neighbouring plants (the full plant objects from plants.json) and checks their lists of bad and good neighbour ids - if either has the other in its bad list it returns "bad", otherwise if either has the other in its good list it returns "good", and if neither it returns "neutral"
function relationship(plantA, plantB) {
  if (
    plantA.badNeighbours.includes(plantB.id) ||
    plantB.badNeighbours.includes(plantA.id)
  ) {
    return "bad";
  }
  if (
    plantA.goodNeighbours.includes(plantB.id) ||
    plantB.goodNeighbours.includes(plantA.id)
  ) {
    return "good";
  }
  return "neutral";
}

//checks what would happen if a plant was put in this cell - finds the plant from its id, then loops over each neighbouring cell and asks relationship if the pair is good, bad or neutral - the state is "bad" if any neighbour is bad, otherwise "good" if any is good, otherwise "neutral" - returns the state and a list of reasons
export function checkPlacement(cells, index, plantId, cols, plants) {
  const plant = plants.find((p) => p.id === plantId);
  if (!plant) return { state: "neutral", reasons: [] };

  const reasons = [];
  let state = "neutral";

  for (const neighbourIndex of neighbourIndexes(index, cols, cells.length)) {
    const neighbour = plants.find((p) => p.id === cells[neighbourIndex]);
    if (!neighbour) continue;

    const result = relationship(plant, neighbour);
    if (result === "bad") {
      state = "bad";
      reasons.push(
        `${plant.name} and ${neighbour.name} should not be neighbours`,
      );
    } else if (result === "good") {
      if (state !== "bad") state = "good";
      reasons.push(`${plant.name} grows well next to ${neighbour.name}`);
    }
  }

  return { state, reasons };
}

//counts the good and bad neighbour pairs across the whole plot - each cell only looks right and down, so every touching pair is counted once - returns the totals
export function plotHealth(cells, cols, plants) {
  let good = 0;
  let bad = 0;

  cells.forEach((plantId, index) => {
    const plant = plants.find((p) => p.id === plantId);
    if (!plant) return;

    const pairs = [];
    if (index % cols !== cols - 1) pairs.push(index + 1);
    if (index + cols < cells.length) pairs.push(index + cols);

    for (const otherIndex of pairs) {
      const other = plants.find((p) => p.id === cells[otherIndex]);
      if (!other) continue;

      const result = relationship(plant, other);
      if (result === "good") good++;
      if (result === "bad") bad++;
    }
  });

  return { good, bad };
}
