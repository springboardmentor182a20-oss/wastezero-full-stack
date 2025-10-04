import { Router } from "express";
import {
  createOpportunity,
  getOpportunities,
  getOpportunityById,
  updateOpportunity,
  deleteOpportunity
} from "./opportunity.controller";

const router = Router();

router.post("/", createOpportunity);
router.get("/", getOpportunities);
router.get("/:id", getOpportunityById);
router.put("/:id", updateOpportunity);
router.delete("/:id", deleteOpportunity);

export default router;
