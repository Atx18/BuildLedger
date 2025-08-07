import { ErrorMessages } from "@/lib/constants";
import "@/lib/mongoose";
import { logger } from "@/middlewares/logger";
import { ApplicationFormKit } from "@/schemas/ApplicationFormKit";
import { Form } from "@/schemas/Form";
import "@/schemas/Phase";
import Phase from "@/schemas/Phase";
import "@/schemas/Project";
import Project from "@/schemas/Project";
import "@/schemas/Unit";
import "@/schemas/User";
import "@/schemas/Project";
import {
  ApplicationFormKitType,
  ApplicationKitAPI,
  CreateApplicationInput,
  UpdateApplicationInput,
} from "@/types/ApplicationKit";
import {
  ApplicationPaginationParams,
  DEFAULT_PAGINATION,
  PaginatedResponse,
  PAGINATION_LIMITS,
} from "@/types/Pagination";
import mongoose from "mongoose";
import { Role } from "@/types/role";

export const ApplicationService = {
  async createApplication(input: CreateApplicationInput) {
    try {
      const {
        projectId,
        phaseId,
        unitId,
        mode = "online",
        createdBy,
        status = "draft",
        type = ApplicationFormKitType.APPLICATION,
        formData,
        broker,
      } = input;

      // 🆕 Changed to match new schema fields
      const newApp = new ApplicationFormKit({
        projectId,
        phaseId,
        unitId,
        mode,
        type,
        status,
        createdBy,
        formData,
        broker,
      });

      const saved = await newApp.save();
      return saved;
    } catch (err) {
      logger.error("Error in createApplication:", err as Error);
      throw new Error(ErrorMessages.DB_ERROR || "Database Error");
    }
  },

  async getByApplicationId(applicationId: string) {
    try {
      //TODO: Use applicationId instead of _id
      const app = await ApplicationFormKit.findById(applicationId)
        .populate({
          path: "projectId",
          select: "projectId name",
        })
        .populate({
          path: "phaseId",
          select: "phaseId name",
        })
        .populate({
          path: "unitId",
          select: "unitId name",
        })
        .populate({
          path: "createdBy",
          select: "userId name",
        })
        .populate({
          path: "updatedBy",
          select: "userId name",
        })
        .lean();
      if (!app) throw new Error("Application not found");
      return app;
    } catch (err) {
      logger.error("Error in getByApplicationId:", err as Error);
      throw new Error(ErrorMessages.DB_ERROR || "Database Error");
    }
  },

  async getFormById(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await ApplicationFormKit.findById(id);
  },

  async getFormsByIds(ids: string[]) {
    const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) return [];
    return await Form.find({ _id: { $in: validIds } });
  },

  async updateApplication(
    applicationId: string,
    input: UpdateApplicationInput,
    actor?: { userId: string; name?: string; role?: Role; notes?: string }
  ) {
    try {
      const existing = await ApplicationFormKit.findById(applicationId); // 🔁 changed to .findById for consistency
      if (!existing) {
        throw new Error("Application not found");
      }

      if (existing.status !== "draft" && actor?.role !== Role.ADMIN) {
        throw new Error(
          "Cannot update: application already submitted or finalized. Only admins can update submitted applications."
        );
      }

      if (input.phaseId) {
        existing.phaseId = input.phaseId;
      }

      if (input.mode) {
        existing.mode = input.mode;
      }

      // Set actor info for audit trail if provided
      if (actor && actor.userId) {
        existing.setActor({
          userId: actor.userId,
          name: actor.name,
          role: actor.role,
          notes: actor.notes ?? "Status updated by user",
        });
      }

      if (input.status && input.status !== existing.status) {
        existing.status = input.status;

        if (input.status.startsWith("submitted") && !existing.submittedAt) {
          existing.submittedAt = new Date();
        }
      }

      existing.updatedBy = input.updatedBy;

      // 🆕 Apply updated formData (new structure)
      if (input.formData) {
        existing.formData = input.formData.map((item) => ({
          sectionName: item.sectionName,
          subsection: item.subsection,
          formId: new mongoose.Types.ObjectId(item.formId),
          data: item.data,
          required: item.required ?? true,
        }));
      }

      // 🆕 Apply broker data if present
      if (input.broker) {
        existing.broker = input.broker;
      }

      const updated = await existing.save();
      return updated;
    } catch (err) {
      logger.error("Error in updateApplication:", err as Error);
      if (err instanceof Error && err.message.startsWith("Cannot update")) {
        throw err;
      }
      throw new Error(ErrorMessages.DB_ERROR || "Database Error");
    }
  },

  async submitApplication(applicationId: string, userId: string) {
    try {
      const existing = await ApplicationFormKit.findById(applicationId);
      if (!existing) {
        throw new Error("Application not found");
      }

      if (existing.status !== "draft") {
        throw new Error("Cannot submit: already submitted or finalized.");
      }

      // ✅ New validation based on formData
      if (!Array.isArray(existing.formData) || existing.formData.length === 0) {
        throw new Error("Validation failed: formData cannot be empty.");
      }

      existing.status = "submitted_online_payment"; // 🔁 or whatever submission status fits your flow
      existing.submittedBy = new mongoose.Types.ObjectId(userId);

      const submitted = await existing.save();
      return submitted;
    } catch (err) {
      logger.error("Error in submitApplication:", err as Error);
      if (
        err instanceof Error &&
        (err.message.startsWith("Validation failed") ||
          err.message.startsWith("Cannot submit"))
      ) {
        throw err;
      }
      throw new Error(ErrorMessages.DB_ERROR || "Database Error");
    }
  },

  async getApplicationsByUser(
    userId: string,
    params: ApplicationPaginationParams = {}
  ): Promise<PaginatedResponse<ApplicationKitAPI>> {
    try {
      const {
        page = DEFAULT_PAGINATION.page,
        limit = DEFAULT_PAGINATION.limit,
        sortBy = DEFAULT_PAGINATION.sortBy,
        sortOrder = DEFAULT_PAGINATION.sortOrder,
        status,
        mode,
      } = params;

      // Validate and sanitize pagination parameters
      const validatedLimit = Math.min(
        Math.max(limit, PAGINATION_LIMITS.minLimit),
        PAGINATION_LIMITS.maxLimit
      );
      const validatedPage = Math.max(page, 1);
      const skip = (validatedPage - 1) * validatedLimit;

      // Build query
      const query: Record<string, unknown> = {
        createdBy: new mongoose.Types.ObjectId(userId),
      };

      if (status) query.status = status;
      if (mode) query.mode = mode;

      // Build sort object
      const sortObject: Record<string, 1 | -1> = {};
      sortObject[sortBy] = sortOrder === "asc" ? 1 : -1;

      // Get total count for pagination
      const totalItems = await ApplicationFormKit.countDocuments(query);

      // Fetch paginated data
      const applications = await ApplicationFormKit.find(query)
        .populate({
          path: "projectId",
        })
        .populate({
          path: "phaseId",
        })
        .populate({
          path: "unitId",
        })
        .sort(sortObject)
        .skip(skip)
        .limit(validatedLimit)
        .lean();

      // Calculate pagination metadata
      const totalPages = Math.ceil(totalItems / validatedLimit);
      const hasNextPage = validatedPage < totalPages;
      const hasPreviousPage = validatedPage > 1;

      const paginationMeta = {
        currentPage: validatedPage,
        totalPages,
        totalItems,
        itemsPerPage: validatedLimit,
        hasNextPage,
        hasPreviousPage,
      };

      logger.info(
        `Fetched ${applications.length} of ${totalItems} applications for user: ${userId}`,
        {
          page: validatedPage,
          limit: validatedLimit,
        }
      );

      return {
        data: applications as ApplicationKitAPI[],
        pagination: paginationMeta,
      };
    } catch (err) {
      logger.error("Error in getApplicationsByUser:", err as Error);
      throw new Error(ErrorMessages.DB_ERROR || "Database Error");
    }
  },

  async listApplications(
    params: ApplicationPaginationParams = {},
    isAdminPanel: boolean = false
  ): Promise<PaginatedResponse<ApplicationKitAPI>> {
    try {
      const {
        page = DEFAULT_PAGINATION.page,
        limit = DEFAULT_PAGINATION.limit,
        sortBy = DEFAULT_PAGINATION.sortBy,
        sortOrder = DEFAULT_PAGINATION.sortOrder,
        unitId,
        projectId,
        phaseId,
        generationBatchId,
        status,
        mode,
        search,
        brokerName,
      } = params;

      // Validate and sanitize pagination parameters
      const validatedLimit = Math.min(
        Math.max(limit, PAGINATION_LIMITS.minLimit),
        PAGINATION_LIMITS.maxLimit
      );
      const validatedPage = Math.max(page, 1);
      const skip = (validatedPage - 1) * validatedLimit;

      // Build query
      const query: Record<string, unknown> = {};

      // Hide soft deleted items from public sections but show in admin panel
      if (!isAdminPanel) {
        query.isVisible = { $ne: false };
      }

      if (unitId) query.unitId = unitId;
      
      // Handle multiple status values
      if (status) {
        if (Array.isArray(status)) {
          query.status = { $in: status };
        } else {
          query.status = status;
        }
      }
      
      if (mode) query.mode = mode;
      if (generationBatchId) query.generationBatchId = generationBatchId;
      
      // Add search by applicationId
      if (search) {
        query.applicationId = { $regex: search, $options: 'i' };
      }

      if (projectId) {
        // Utility to check for valid ObjectId
        const isValidObjectId = (id: string) => /^[a-fA-F0-9]{24}$/.test(id);
        if (isValidObjectId(projectId)) {
          // Use as ObjectId directly
          query.projectId = new mongoose.Types.ObjectId(projectId);
        } else {
          // Map projectId code to ObjectId
          const projectDoc = await Project.findOne({ projectId: projectId });
          if (!projectDoc) {
            throw new Error(`Project with ID "${projectId}" not found.`);
          }
          query.projectId = projectDoc._id;
        }
      }

      if (phaseId) {
        const isValidObjectId = (id: string) => /^[a-fA-F0-9]{24}$/.test(id);
        if (isValidObjectId(phaseId)) {
          query.phaseId = new mongoose.Types.ObjectId(phaseId);
        } else {
          // Map phaseId code to ObjectId
          const Phase = mongoose.model("Phase");
          const phaseDoc = await Phase.findOne({ phaseId: phaseId });
          if (!phaseDoc) {
            throw new Error(`Phase with ID "${phaseId}" not found.`);
          }
          query.phaseId = phaseDoc._id;
        }
      }

      // Handle broker name filtering
      if (brokerName) {
        if (Array.isArray(brokerName)) {
          query['broker.name'] = { $in: brokerName };
        } else {
          query['broker.name'] = brokerName;
        }
      }

      // Build sort object
      const sortObject: Record<string, 1 | -1> = {};
      sortObject[sortBy] = sortOrder === "asc" ? 1 : -1;

      logger.info("Executing query with filters:", { query, params });

      // Get total count for pagination
      const totalItems = await ApplicationFormKit.countDocuments(query);

      // Fetch paginated data
      const applications = await ApplicationFormKit.find(query)
        .populate({
          path: "projectId",
          select: "projectId name",
        })
        .populate({
          path: "unitId",
          select: "unitId name",
        })
        .populate({
          path: "phaseId",
          select: "phaseId name",
        })
        .populate({
          path: "formData.formId",
        })
        .sort(sortObject)
        .skip(skip)
        .limit(validatedLimit)
        .lean();

      // Calculate pagination metadata
      const totalPages = Math.ceil(totalItems / validatedLimit);
      const hasNextPage = validatedPage < totalPages;
      const hasPreviousPage = validatedPage > 1;

      const paginationMeta = {
        currentPage: validatedPage,
        totalPages,
        totalItems,
        itemsPerPage: validatedLimit,
        hasNextPage,
        hasPreviousPage,
      };

      logger.info(
        `Admin fetched ${applications.length} of ${totalItems} applications`,
        {
          page: validatedPage,
          limit: validatedLimit,
          filters: params,
        }
      );

      return {
        data: applications as ApplicationKitAPI[],
        pagination: paginationMeta,
      };
    } catch (err) {
      logger.error("Error in listApplications:", err as Error);
      throw new Error(ErrorMessages.DB_ERROR || "Database Error");
    }
  },

  async generateOfflineApplications({
    projectId,
    phaseId,
    count,
    brokerDetails = {},
    createdBy,
  }: {
    projectId: string;
    phaseId: string;
    count: number;
    brokerDetails?: Record<string, unknown>;
    createdBy: string;
  }) {
    try {
      if (!count || typeof count !== "number" || count < 1) {
        logger.warn(
          "Invalid count provided for offline application generation",
          { count }
        );
        return { error: "'count' must be a positive number" };
      }
      // Look up Project and Phase by their string IDs
      const projectDoc = await Project.findOne({ projectId });
      if (!projectDoc) {
        logger.warn(
          `Project with ID '${projectId}' not found for offline application generation`
        );
        return { error: `Project with ID '${projectId}' not found` };
      }
      const phaseDoc = await mongoose.model("Phase").findOne({ phaseId });
      if (!phaseDoc) {
        logger.warn(
          `Phase with ID '${phaseId}' not found for offline application generation`
        );
        return { error: `Phase with ID '${phaseId}' not found` };
      }
      const generationBatchId = "BATCH-" + Date.now();
      function generateUniqueId() {
        return (
          "APP-" +
          Date.now() +
          "-" +
          Math.random().toString(36).substring(2, 8).toUpperCase()
        );
      }
      const offlineApplications = Array.from({ length: count }).map(() => {
        const offlineApplication = {
          type: "application",
          applicationId: generateUniqueId(),
          projectId: projectDoc._id,
          phaseId: phaseDoc._id,
          mode: "offline",
          status: "draft",
          broker: brokerDetails,
          generationBatchId: generationBatchId,
          createdBy,
          formData: [],
        };
        return new ApplicationFormKit(offlineApplication);
      });
      for (const offlineApplication of offlineApplications) {
        await offlineApplication.save();
      }
      logger.info(
        `Successfully generated ${count} offline applications for project '${projectId}' and phase '${phaseId}'`
      );
      return {
        generationBatchId,
        applicationCount: count,
        brokerDetails,
        message: "Offline applications batch generated successfully",
      };
    } catch (err) {
      logger.error("Error in generateOfflineApplications:", err as Error);
      return {
        error: "Database error occurred while generating offline applications",
      };
    }
  },

  async getGeneratedOfflineApplications({
    projectId,
    phaseId,
    generationBatchId,
  }: {
    projectId: string;
    phaseId: string;
    generationBatchId: string;
  }) {
    try {
      // Look up project and phase ObjectIds
      const projectDoc = await Project.findOne({ projectId });
      if (!projectDoc) {
        logger.warn(`Project with ID '${projectId}' not found`);
        return {
          error: `Project with ID '${projectId}' not found`,
          kitCount: 0,
          kits: [],
        };
      }
      const phaseDoc = await Phase.findOne({ phaseId });
      if (!phaseDoc) {
        logger.warn(`Phase with ID '${phaseId}' not found`);
        return {
          error: `Phase with ID '${phaseId}' not found`,
          applicationCount: 0,
          offlineApplications: [],
        };
      }
      
      // Find all offline applications for this project and phase
      const offlineApplications = await ApplicationFormKit.find({
        generationBatchId,
        projectId: projectDoc._id,
        phaseId: phaseDoc._id,
      }).lean();
      
      if (offlineApplications.length === 0) {
        logger.info(
          `No offline applications found for project '${projectId}' and phase '${phaseId}'`
        );
        return {
          error: "No offline applications found for this project and phase",
          applicationCount: 0,
          offlineApplications: [],
        };
      }
      return { applicationCount: offlineApplications.length, offlineApplications };
    } catch (err) {
      logger.error("Error in getGeneratedOfflineApplications:", err as Error);
      return {
        error: "Database error occurred while fetching offline applications",
        applicationCount: 0,
        offlineApplications: [],
      };
    }
  },

  async getAllUniquegenerationBatchIds() {
    try {
      // Fetch all unique generationBatchIds along with their associated broker field and creation time
      const offlineApplications = await ApplicationFormKit.find(
        { generationBatchId: { $ne: null } },
        { generationBatchId: 1, broker: 1, createdAt: 1, _id: 0 }
      ).lean();

      // Reduce to unique generationBatchIds with their broker and creation time
      const uniqueBatchMap = new Map();
      for (const app of offlineApplications) {
        if (
          app.generationBatchId &&
          !uniqueBatchMap.has(app.generationBatchId)
        ) {
          uniqueBatchMap.set(app.generationBatchId, {
            generationBatchId: app.generationBatchId,
            broker: app.broker || null,
            createdAt: app.createdAt || null,
          });
        }
      }
      return Array.from(uniqueBatchMap.values());
    } catch (err) {
      logger.error("Error in getAllUniquegenerationBatchIds:", err as Error);
      throw new Error(
        "Database error occurred while fetching unique generationBatchIds"
      );
    }
  },

  async getUniquegenerationBatchIdsByProjectAndPhase(
    projectId: string,
    phaseId: string
  ) {
    try {
      // Look up project and phase ObjectIds
      const projectDoc = await Project.findOne({ projectId });
      if (!projectDoc) {
        logger.warn(`Project with ID '${projectId}' not found`);
        return [];
      }

      const phaseDoc = await mongoose.model("Phase").findOne({ phaseId });
      if (!phaseDoc) {
        logger.warn(`Phase with ID '${phaseId}' not found`);
        return [];
      }

      // Fetch unique generationBatchIds for this specific project and phase
      const offlineApplications = await ApplicationFormKit.find(
        { 
          generationBatchId: { $ne: null },
          projectId: projectDoc._id,
          phaseId: phaseDoc._id
        },
        { generationBatchId: 1, broker: 1, createdAt: 1, _id: 0 }
      ).lean();

      // Reduce to unique generationBatchIds with their broker and creation time
      const uniqueBatchMap = new Map();
      for (const app of offlineApplications) {
        if (
          app.generationBatchId &&
          !uniqueBatchMap.has(app.generationBatchId)
        ) {
          uniqueBatchMap.set(app.generationBatchId, {
            generationBatchId: app.generationBatchId,
            broker: app.broker || null,
            createdAt: app.createdAt || null,
          });
        }
      }
      return Array.from(uniqueBatchMap.values());
    } catch (err) {
      logger.error("Error in getUniquegenerationBatchIdsByProjectAndPhase:", err as Error);
      throw new Error(
        "Database error occurred while fetching unique generationBatchIds"
      );
    }
  },

  async softDeleteApplication(applicationId: string, updatedBy?: string) {
    try {
      const application = await ApplicationFormKit.findByIdAndUpdate(
        applicationId, 
        { 
          isVisible: false,
          updatedBy: updatedBy,
          updatedAt: new Date()
        }, 
        { new: true }
      );

      if (!application) {
        throw new Error(`Application with ID "${applicationId}" not found.`);
      }

      return application;
    } catch (error) {
      logger.error("Error soft deleting application:", error as Error);
      throw error;
    }
  },

  async recoverApplication(applicationId: string, updatedBy?: string) {
    try {
      const application = await ApplicationFormKit.findByIdAndUpdate(
        applicationId, 
        { 
          isVisible: true,
          updatedBy: updatedBy,
          updatedAt: new Date()
        }, 
        { new: true }
      );

      if (!application) {
        throw new Error(`Application with ID "${applicationId}" not found.`);
      }

      return application;
    } catch (error) {
      logger.error("Error recovering application:", error as Error);
      throw error;
    }
  },

  async deleteApplication(applicationId: string) {
    try {
      const result = await ApplicationFormKit.findByIdAndDelete(applicationId);

      if (!result) {
        throw new Error(`Application with ID "${applicationId}" not found.`);
      }

      return { success: true };
    } catch (error) {
      logger.error("Error deleting application:", error as Error);
      throw error;
    }
  },
};
