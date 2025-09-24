import {Router} from "express"
import createApplication, { 
    getApplicationById, 
    getApplicationsByQuery, 
    acceptApplication, 
    rejectApplication 
} from "./application.service"

const router = Router()

// Create new application
router.post("/", createApplication)

// Get applications with query parameters (pagination, filtering)
router.get("/", getApplicationsByQuery)

// Get application by ID
router.get("/:id", getApplicationById)

// Accept application
router.patch("/:id/accept", acceptApplication)

// Reject application
router.patch("/:id/reject", rejectApplication)

export default router;