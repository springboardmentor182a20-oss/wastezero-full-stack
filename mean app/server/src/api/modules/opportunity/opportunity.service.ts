import Opportunity from "./opportunity.model";

// CREATE
export const createOpportunityService = async (data: any) => {
  const opportunity = new Opportunity(data);
  return await opportunity.save();
};

// READ ALL
export const getOpportunitiesService = async () => {
  return await Opportunity.find();
};

// READ ONE
export const getOpportunityByIdService = async (id: string) => {
  return await Opportunity.findById(id);
};

// UPDATE
export const updateOpportunityService = async (id: string, data: any) => {
  return await Opportunity.findByIdAndUpdate(id, data, { new: true });
};

// DELETE
export const deleteOpportunityService = async (id: string) => {
  return await Opportunity.findByIdAndDelete(id);
};
