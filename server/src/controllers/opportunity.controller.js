// server/src/controllers/opportunity.controller.js

import Opportunity from '../models/Opportunity.js';
import Ngo from '../models/Ngo.js';

/**
 * @desc    Get non-deleted opportunities based on user role
 * @route   GET /api/opportunities
 * @access  Private (NGOs and Volunteers)
 */
export const getOpportunities = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (userRole === 'ngo') {
      const opportunities = await Opportunity.find({ 
        ngoId: req.user.id, // ✅ UPDATED: ngo -> ngoId
        status: { $ne: 'deleted' } 
      }).sort({ createdAt: -1 });
      return res.status(200).json(opportunities);

    } else if (userRole === 'volunteer') {
      const opportunities = await Opportunity.find({ status: 'active' })
        // ✅ UPDATED: ngo -> ngoId
        .populate('ngoId', 'ngoName ngoType') 
        .sort({ createdAt: -1 });
      return res.status(200).json(opportunities);

    } else {
      return res.status(403).json({ message: 'Access denied for this role.' });
    }

  } catch (error) {
    console.error('Error fetching opportunities:', error);
    res.status(500).json({ message: 'Server error while fetching opportunities.' });
  }
};

/**
 * @desc    Get soft-deleted opportunities for the NGO (within 30 days)
 * @route   GET /api/opportunities/deleted
 * @access  Private (NGOs only)
 */
export const getDeletedOpportunities = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const deletedOpportunities = await Opportunity.find({
      ngoId: req.user.id, // ✅ UPDATED: ngo -> ngoId
      status: 'deleted',
      deletedAt: { $gte: thirtyDaysAgo }
    }).sort({ deletedAt: -1 });

    res.status(200).json(deletedOpportunities);

  } catch (error) {
    console.error('Error fetching deleted opportunities:', error);
    res.status(500).json({ message: 'Server error while fetching deleted opportunities.' });
  }
};

/**
 * @desc    Create a new opportunity
 * @route   POST /api/opportunities
 * @access  Private (NGOs only)
 */
export const createOpportunity = async (req, res) => {
  try {
    const {
      title, description, duration, location,
      startDate, endDate, skills, workType
    } = req.body;

    if (!title || !description || !duration || !location || !startDate || !workType) {
      return res.status(400).json({ message: 'Please fill out all required fields.' });
    }

    // ✅ UPDATED: Map form fields to new schema fields
    const newOpportunity = new Opportunity({
      ngoId: req.user.id,
      opportunityTitle: title,
      description,
      duration,
      location,
      startDate,
      endDate,
      requiredSkills: skills ? skills.split(',').map(skill => skill.trim()) : [],
      workType: workType,
      deletedAt: null
      // applicantsCount, applicants, pauseHistory will use defaults
    });

    const savedOpportunity = await newOpportunity.save();

    // ✅ UPDATED: ngo -> ngoId
    const populatedOpportunity = await Opportunity.findById(savedOpportunity._id)
      .populate('ngoId', 'ngoName ngoType');

    res.status(201).json(populatedOpportunity);

  } catch (error) {
    console.error('Error creating opportunity:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

/**
 * @desc    Update an opportunity
 * @route   PATCH /api/opportunities/:id
 * @access  Private (NGOs only)
 */
export const updateOpportunity = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // ✅ UPDATED: Map form fields to new schema fields
    if (updates.skills && typeof updates.skills === 'string') {
      updates.requiredSkills = updates.skills.split(',').map(skill => skill.trim());
      delete updates.skills;
    }

    if (updates.workType) {
      updates.workType = updates.workType;
      // No need to delete, it's the correct name now
    }
    
    // ✅ UPDATED: Map title if it's being updated (less common, but good to have)
    if (updates.title) {
      updates.opportunityTitle = updates.title;
      delete updates.title;
    }

    const opportunity = await Opportunity.findOne({ 
      _id: id, 
      ngoId: req.user.id, // ✅ UPDATED: ngo -> ngoId
      status: { $ne: 'deleted' }
    });

    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found or you do not have permission to edit it.' });
    }

    // ✅ --- NEW: Handle pauseHistory ---
    const updateQuery = { $set: updates };

    if (updates.status) {
      if (updates.status === 'paused' && opportunity.status === 'active') {
        // Pausing: Push a new entry
        updateQuery.$push = { pauseHistory: { pausedAt: new Date(), resumedAt: null } };
      } else if (updates.status === 'active' && opportunity.status === 'paused') {
        // Resuming: Update the last entry in the pauseHistory array
        // This separate update ensures we only update the *last* non-resumed entry
        await Opportunity.updateOne(
          { _id: id, "pauseHistory.resumedAt": null },
          { $set: { "pauseHistory.$.resumedAt": new Date() } }
        );
      }
    }
    // ✅ --- END: Handle pauseHistory ---

    const updatedOpportunity = await Opportunity.findByIdAndUpdate(
      id,
      updateQuery, // ✅ UPDATED: Use the new query object
      { new: true }
    ).populate('ngoId', 'ngoName ngoType'); // ✅ UPDATED: ngo -> ngoId

    res.status(200).json(updatedOpportunity);

  } catch (error) {
    console.error('Error updating opportunity:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

/**
 * @desc    Recover a soft-deleted opportunity
 * @route   PATCH /api/opportunities/:id/recover
 * @access  Private (NGOs only)
 */
export const recoverOpportunity = async (req, res) => {
  try {
    const { id } = req.params;

    const opportunity = await Opportunity.findOne({ 
      _id: id, 
      ngoId: req.user.id, // ✅ UPDATED: ngo -> ngoId
      status: 'deleted' 
    });

    if (!opportunity) {
      return res.status(404).json({ message: 'Deleted opportunity not found or you do not have permission.' });
    }

    const recoveredOpportunity = await Opportunity.findByIdAndUpdate(
      id,
      { $set: { status: 'paused', deletedAt: null } },
      { new: true }
    );

    res.status(200).json(recoveredOpportunity);

  } catch (error) {
    console.error('Error recovering opportunity:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

/**
 * @desc    Soft-delete an opportunity
 * @route   DELETE /api/opportunities/:id
 * @access  Private (NGOs only)
 */
export const deleteOpportunity = async (req, res) => {
  try {
    const { id } = req.params;

    const opportunity = await Opportunity.findOne({ 
      _id: id, 
      ngoId: req.user.id, // ✅ UPDATED: ngo -> ngoId
      status: { $ne: 'deleted' }
    });

    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found or you do not have permission to delete it.' });
    }

    await Opportunity.findByIdAndUpdate(id, {
      $set: { status: 'deleted', deletedAt: new Date() }
    });

    res.status(200).json({ message: 'Opportunity moved to trash successfully.' });

  } catch (error) {
    console.error('Error deleting opportunity:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};