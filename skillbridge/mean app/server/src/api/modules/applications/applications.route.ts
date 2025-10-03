import { Router } from "express";
import { 
    createApplication, 
    getApplicationById, 
    getApplicationsByQuery, 
    acceptApplication, 
    rejectApplication 
} from "./applications.controller.js";

const router = Router();


router.post("/", createApplication);


router.get("/", getApplicationsByQuery);


router.get("/:id", getApplicationById);


router.patch("/:id/accept", acceptApplication);


router.patch("/:id/reject", rejectApplication);

export default router;