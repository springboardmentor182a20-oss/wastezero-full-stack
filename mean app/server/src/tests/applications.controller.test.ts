import { createApplication, getApplicationById } from "../api/modules/applications/applications.controller";
import * as applicationService from "../api/modules/applications/application.service";
import { Request, Response } from "express";

jest.mock("../api/modules/applications/application.service");

describe("Applications Controller", () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  // -----------------------
  // ✅ createApplication()
  // -----------------------
  describe("createApplication", () => {
    beforeEach(() => {
      mockReq = {
        body: { content: "This is a sample app", skills: ["Node", "Angular"] },
        user: "123",
      };
    });

    it("should return 400 if content is empty", async () => {
      mockReq.body = { content: "" };

      await createApplication(mockReq as any, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Content is required and cannot be empty!",
      });
    });

    it("should create application successfully", async () => {
      const mockData = { id: "1", content: "App Content" };
      (applicationService.createApplication as jest.Mock).mockResolvedValue(mockData);

      await createApplication(mockReq as any, mockRes as Response);

      expect(applicationService.createApplication).toHaveBeenCalledWith(
        "123",
        "This is a sample app",
        ["Node", "Angular"]
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Successfully Sent Application",
        data: mockData,
      });
    });
  });

  // -----------------------
  // ✅ getApplicationById()
  // -----------------------
  describe("getApplicationById", () => {
    beforeEach(() => {
      mockReq = { params: { id: "abc123" } };
    });

    it("should return 400 if ID is missing", async () => {
      mockReq = { params: {} };

      await getApplicationById(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Application ID is required",
      });
    });

    it("should return application if found", async () => {
      const mockApp = { id: "abc123", content: "Test App" };
      (applicationService.getApplicationById as jest.Mock).mockResolvedValue(mockApp);

      await getApplicationById(mockReq as Request, mockRes as Response);

      expect(applicationService.getApplicationById).toHaveBeenCalledWith("abc123");
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: "Application retrieved successfully",
        data: mockApp,
      });
    });
  });
});
