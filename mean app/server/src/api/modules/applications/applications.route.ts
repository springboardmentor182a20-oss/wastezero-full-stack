import express from "express";
import { 
    createApplication, 
    getApplicationById, 
    getApplicationsByQuery, 
    acceptApplication, 
    rejectApplication 
} from "./controller.js";

const router = express.Router();


router.post("/", createApplication);


router.get("/", getApplicationsByQuery);


router.get("/:id", getApplicationById);


router.patch("/:id/accept", acceptApplication);


router.patch("/:id/reject", rejectApplication);

export default router;