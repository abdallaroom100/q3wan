import mongoose from "mongoose";

const newsContentSchema = new mongoose.Schema({
  title: { type: String, default: "" },
  text: { type: String, default: "" },
}, { _id: false });

const projectContentSchema = new mongoose.Schema({
  title: { type: String, default: "" },
  cost: { type: String, default: "" },
  beneficiaries: { type: String, default: "" },
  card: { type: String, default: "" },
  period: { type: String, default: "" },
}, { _id: false });

const homeImagesSchema = new mongoose.Schema(
  {
    key: { type: String, default: "home", unique: true },
    slider: [{ type: String }],
    news: [{ type: String }],
    projects: [{ type: String }],
    partners: [{ type: String }],
    newsContent: [newsContentSchema],
    projectsContent: [projectContentSchema],
  },
  { timestamps: true },
);

const HomeImages = mongoose.model("HomeImages", homeImagesSchema);

export default HomeImages;
