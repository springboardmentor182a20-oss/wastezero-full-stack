import { Request, Response } from "express";
import Opportunity from "./opportunities.model";
import mongoose from "mongoose";

const listOpportunities = async (req: Request, res: Response) => {
  try {
    const items = await Opportunity.find().sort({ createdAt: -1 });
    res.status(200).json({ message: 'Opportunities fetched', data: items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const getOpportunity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid id' });
    const item = await Opportunity.findById(id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.status(200).json({ message: 'Opportunity fetched', data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const createOpportunity = async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    const item = new Opportunity(payload);
    await item.save();
    res.status(201).json({ message: 'Opportunity created', data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const updateOpportunity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid id' });
    const payload = req.body;
    const item = await Opportunity.findByIdAndUpdate(id, payload, { new: true });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.status(200).json({ message: 'Opportunity updated', data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const deleteOpportunity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid id' });
    const item = await Opportunity.findByIdAndDelete(id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.status(200).json({ message: 'Opportunity deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export { listOpportunities, getOpportunity, createOpportunity, updateOpportunity, deleteOpportunity };
