import { Request, Response } from "express";
import Opportunity from "./opportunity.model";

// CREATE
export const createOpportunity = async (req: Request, res: Response) => {
  try {
    const opportunity = new Opportunity(req.body);
    await opportunity.save();
    res.status(201).json(opportunity);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// READ ALL
export const getOpportunities = async (_req: Request, res: Response) => {
  const opportunities = await Opportunity.find();
  res.json(opportunities);
};

// READ ONE
export const getOpportunityById = async (req: Request, res: Response) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) return res.status(404).json({ error: "Not found" });
    res.json(opportunity);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// UPDATE
export const updateOpportunity = async (req: Request, res: Response) => {
  try {
    const opportunity = await Opportunity.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!opportunity) return res.status(404).json({ error: "Not found" });
    res.json(opportunity);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE
export const deleteOpportunity = async (req: Request, res: Response) => {
  try {
    const opportunity = await Opportunity.findByIdAndDelete(req.params.id);
    if (!opportunity) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
};
