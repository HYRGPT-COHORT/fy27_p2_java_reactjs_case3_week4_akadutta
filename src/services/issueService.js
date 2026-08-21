
 
import axios from "axios";
 
export const ISSUE_API_URL = "http://localhost:8083/api/issues";
 
// GET /api/issues/owner/{ownerId}
export const getIssuesByOwner = async (ownerId) => {
  try {
    const response = await axios.get(`${ISSUE_API_URL}/owner/${ownerId}`);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Get issues by owner error:", error);
    return { success: false, data: [] };
  }
};
 
// POST /api/issues
export const createIssue = async (issue) => {
  try {
    const response = await axios.post(`${ISSUE_API_URL}`, issue);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Create issue error:", error);
    throw error;
  }
};
 
// PUT /api/issues/{id}
export const updateIssue = async (id, issue) => {
  try {
    const response = await axios.put(`${ISSUE_API_URL}/${id}`, issue);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Update issue error:", error);
    throw error;
  }
};
 
// GET /api/issues/{id}
export const getIssueById = async (id) => {
  try {
    const response = await axios.get(`${ISSUE_API_URL}/${id}`);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Get issue by id error:", error);
    return { success: false, data: null };
  }
};
 
// PUT /api/issues/{id} with { status } only
export const updateIssueStatus = async (id, status) => {
  try {
    const response = await axios.put(`${ISSUE_API_URL}/${id}`, { status });
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Update issue status error:", error);
    return { success: false, data: null };
  }
};                                         
 
// GET /api/issues/assignee/{assigneeId}
export const getIssuesByAssignee = async (assigneeId) => {
  try {
    const response = await axios.get(`${ISSUE_API_URL}/assignee/${assigneeId}`);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Get issues by assignee error:", error);
    return { success: false, data: [] };
  }
};