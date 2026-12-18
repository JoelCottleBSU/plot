import mongoose from "mongoose";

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

export async function getPlotForUser(user) {
  let plot = await Plot.findOne({ owner: user._id });
  if (!plot) {
    plot = await Plot.create({ owner: user._id });
  }
  return plot;
}

export async function savePlot(plot, cells, sowDays, startDate) {
  plot.cells = cells;
  plot.sowDays = sowDays;
  plot.startDate = startDate;
  await plot.save();
  return plot;
}
