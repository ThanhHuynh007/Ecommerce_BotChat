import { axiosClient } from "../config/api";

export const sendMessageToBot = async (payload) => {
  const res = await axiosClient.post("/chatbot/message", payload);
  return res.data;
};
