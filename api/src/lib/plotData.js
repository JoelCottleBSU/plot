import mongoose from "mongoose";

//the default day 0 of the simulation - the next 1st of march, a sensible time to start sowing - returns it as "YYYY-MM-DD"
function nextMarch() {
  const now = new Date();
  const year =
    now.getUTCMonth() >= 2 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  return `${year}-03-01`;
}

const plotSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  rows: { type: Number, default: 4, min: 1, max: 8 },
  cols: { type: Number, default: 4, min: 1, max: 8 },
  cells: { type: [String], default: () => Array(16).fill(null) },
  sowDays: { type: [Number], default: () => Array(16).fill(null) },
  startDate: { type: String, default: nextMarch },
});

export const Plot = mongoose.model("Plot", plotSchema);

//finds this user's plot, or creates an empty one if it's their first visit - returns the plot
export async function getPlotForUser(user) {
  let plot = await Plot.findOne({ owner: user._id });
  if (!plot) {
    plot = await Plot.create({ owner: user._id });
  }
  return plot;
}

//puts the new cells, the day each one was planted and the start date on a plot that has already been loaded and saves it to the db - returns the plot
export async function savePlot(plot, cells, sowDays, startDate) {
  plot.cells = cells;
  plot.sowDays = sowDays;
  plot.startDate = startDate;
  await plot.save();
  return plot;
}
