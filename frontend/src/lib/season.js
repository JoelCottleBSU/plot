export function plantStatus(plant, sowDay, day) {
  const age = day - sowDay;

  if (sowDay === null || age < 0) {
    return {
      stage: "not sown",
      stageIndex: -1,
      age: 0,
      progress: 0,
      ready: false,
    };
  }

  let stageIndex = 0;
  plant.stages.forEach((s, i) => {
    if (age >= s.fromDay) stageIndex = i;
  });

  return {
    stage: plant.stages[stageIndex].name,
    stageIndex,
    age,
    progress: Math.min(age / plant.daysToHarvest, 1),
    ready: age >= plant.daysToHarvest,
  };
}

export function dateForDay(startDate, day) {
  const date = new Date(startDate + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + day);
  return date.toISOString().slice(0, 10);
}

export function prettyDate(date) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function seasonFor(date, latitude) {
  const month = Number(date.slice(5, 7));
  const northern = [
    "Winter", "Winter", "Spring", "Spring", "Spring", "Summer",
    "Summer", "Summer", "Autumn", "Autumn", "Autumn", "Winter",
  ];
  const opposite = { Winter: "Summer", Summer: "Winter", Spring: "Autumn", Autumn: "Spring" };

  const season = northern[month - 1];
  return latitude >= 0 ? season : opposite[season];
}

export function seasonView(cells, sowDays, plants, day) {
  return cells.map((plantId, index) => {
    const plant = plants.find((p) => p.id === plantId);
    if (!plant) return null;
    return plantStatus(plant, sowDays[index], day);
  });
}
