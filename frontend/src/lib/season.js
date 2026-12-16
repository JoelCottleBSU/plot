//works out where one plant is in its life on a given day - sowDay is the day it was planted (null if not planted) - returns its stage name, which stage number it is on, how many days old it is, how far through growing it is (0 to 1) and whether it is ready to harvest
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

//works out the calendar date that is this many days after the start date - both are written "YYYY-MM-DD" - uses UTC so clock changes can't shift the day
export function dateForDay(startDate, day) {
  const date = new Date(startDate + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + day);
  return date.toISOString().slice(0, 10);
}

//turns "2027-03-15" into "15 March 2027" for showing on the page
export function prettyDate(date) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

//works out the season for a date - in the southern half of the world (negative latitude) the seasons are the other way round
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

//runs plantStatus for every cell on the given day - returns a list the same length as cells, with null for empty cells and the plant's status for planted ones
export function seasonView(cells, sowDays, plants, day) {
  return cells.map((plantId, index) => {
    const plant = plants.find((p) => p.id === plantId);
    if (!plant) return null;
    return plantStatus(plant, sowDays[index], day);
  });
}
