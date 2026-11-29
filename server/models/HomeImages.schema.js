import mongoose from "mongoose";

const homeImagesSchema = new mongoose.Schema(
  {
    key: { type: String, default: "home", unique: true },
    slider: [{ type: String }],
    news: [{ type: String }],
    projects: [{ type: String }],
    partners: [{ type: String }],
  },
  { timestamps: true },
);

const HomeImages = mongoose.model("HomeImages", homeImagesSchema);

export default HomeImages;
