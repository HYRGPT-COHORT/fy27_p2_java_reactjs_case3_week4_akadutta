
import axios from "axios";

export const USER_API_URL = "http://localhost:8081/api/users"; 


export const login = async (email, password) => {
  try {
    const response = await axios.post(`${USER_API_URL}/login`, {
      email,
      password,
    });
    return { success: true, user: response.data };
  } catch (error) {
    console.error("Login error:", error);
    //return { success: false };
  }
};


export const registerUser = async (user) => {
  try {
    const response = await axios.post(`${USER_API_URL}`, {
      name: user.name,
      email: user.email,
      password: user.password,
      profile: user.profile || "",
      role: user.role,  
    });
    return response.data; 
  } catch (error) {
    console.error("Register error:", error);
    throw error;
  }
};

// Get all users — GET /api/users
// export const getAllUsers = async () => {
//   try {
//     const response = await axios.get(`${USER_API_URL}`);
//     return response.data;
//   } catch (error) {
//     console.error("Get users error:", error);
//     throw error;
//   }
// };

// // Get user by ID — GET /api/users/{userId}
// export const getUserById = async (userId) => {
//   try {
//     const response = await axios.get(`${USER_API_URL}/${userId}`);
//     return response.data;
//   } catch (error) {
//     console.error("Get user by ID error:", error);
//     throw error;
//   }
// };

// // Get issues assigned to a user — GET /api/users/{userId}/issues
// export const getIssuesByUserId = async (userId) => {
//   try {
//     const response = await axios.get(`${USER_API_URL}/${userId}/issues`);
//     return response.data;
//   } catch (error) {
//     console.error("Get issues by userId error:", error);
//     throw error;
//   }
// };
