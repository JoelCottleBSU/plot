
function neighbourIndexes(index, cols, total) {
  const neighbours = [];
  if (index % cols !== 0) neighbours.push(index - 1);
  if (index % cols !== cols - 1) neighbours.push(index + 1);
  if (index - cols >= 0) neighbours.push(index - cols);
  if (index + cols < total) neighbours.push(index + cols);
  return neighbours;
}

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
