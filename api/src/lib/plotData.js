import mongoose from "mongoose";

// the data model for a plot - each user has one plot with a size and a list of cells
const plotSchema = new mongoose.Schema({
  owner: {
    //the id of the user this plot belongs to - unique means one plot per user
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  rows: { type: Number, default: 4, min: 1, max: 8 }, //how many rows in the grid - 4 unless changed, kept between 1 and 8
  cols: { type: Number, default: 4, min: 1, max: 8 }, //how many columns in the grid - 4 unless changed, kept between 1 and 8
  cells: { type: [String], default: () => Array(16).fill(null) }, //one entry per grid square - a plant id like "tomato", or null if empty (cell number = row * cols + column)
});

export const Plot = mongoose.model("Plot", plotSchema); //defines the Plot model (all plots in the plots collection)

export async function getPlotForUser(user) {
  //finds this user's plot, or creates an empty one if it's their first visit - returns the plot
  let plot = await Plot.findOne({ owner: user._id });
  if (!plot) {
    plot = await Plot.create({ owner: user._id });
  }
  return plot;
}

export async function savePlotCells(plot, cells) {
  //puts the new cells on a plot that has already been loaded and saves it to the db - returns the plot
  plot.cells = cells;
  await plot.save();
  return plot;
}
