
import axios from "axios";

export const PROJECT_API_URL = "http://localhost:8082/api/projects";

// GET /api/projects/owner/{ownerId}
export const getProjectsByOwner = async (ownerId) => {
  try {
    const response = await axios.get(`${PROJECT_API_URL}/owner/${ownerId}`);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Get projects by owner error:", error);
    return { success: false, data: [] };
  }
};

// POST /api/projects
export const createProject = async (project) => {
  try {
    const response = await axios.post(`${PROJECT_API_URL}`, project);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Create project error:", error);
    throw error;
  }
};

// GET /api/projects/{projectId}/issues
export const getIssuesForProject = async (projectId) => {
  try {
    const response = await axios.get(`${PROJECT_API_URL}/${projectId}/issues`);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Get issues for project error:", error);
    return { success: false, data: [] };
  }
};
