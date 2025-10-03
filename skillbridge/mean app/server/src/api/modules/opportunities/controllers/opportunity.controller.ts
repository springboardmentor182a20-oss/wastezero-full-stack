// controllers/opportunity.controller.ts
import Opportunity from '../models/opportunity.model';
import { Request, Response } from 'express';

// Get all opportunities (with optional filtering)
export const getOpportunities = async (req: Request, res: Response) => {
  try {
    const { skill, location, status } = req.query;
    const filter: any = {};

    if (skill) filter.required_skills = { $in: [skill] };
    if (location) filter.location = location;
    if (status) filter.status = status;

    const opportunities = await Opportunity.find(filter).populate('ngo_id', 'organization_name email');
    res.json(opportunities);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Get single opportunity
export const getOpportunity = async (req: Request, res: Response) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id).populate('ngo_id', 'organization_name email');
    if (!opportunity) return res.status(404).json({ error: 'Not found' });
    res.json(opportunity);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Create opportunity
export const createOpportunity = async (req: Request, res: Response) => {
  try {
    const opportunity = new Opportunity(req.body);
    await opportunity.save();
    res.status(201).json(opportunity);
  } catch (err) {
    res.status(400).json({ error: 'Invalid data', details: err });
  }
};

// Update opportunity
export const updateOpportunity = async (req: Request, res: Response) => {
  try {
    const opportunity = await Opportunity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!opportunity) return res.status(404).json({ error: 'Not found' });
    res.json(opportunity);
  } catch (err) {
    res.status(400).json({ error: 'Invalid data', details: err });
  }
};

// Delete opportunity
export const deleteOpportunity = async (req: Request, res: Response) => {
  try {
    const opportunity = await Opportunity.findByIdAndDelete(req.params.id);
    if (!opportunity) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};
