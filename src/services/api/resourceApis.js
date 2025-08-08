import catchAsync from "../../utils/catchAsync";
import { retryRequest } from "../../utils/retryRequest";
import http from "./http";

export const resourceUseage = catchAsync(async () => {
  try {
    const response = await retryRequest(() => http.get(`/setting/resource_useage`), 3, 1000);
    if (response?.status === 200) {
      return response;
    }
  } catch (error) {
    const workSpaceId = localStorage.getItem('t_workSpaceId')
    slackErrorNotification({
      time: new Date(),
      type: `${window?.location?.href}, workspace:-${workSpaceId} , :- API Error`,
      message: error.toString(),
      endpoint: '/setting/resource_useage',
      stack: error?.stack
    });

    throw error;
  }
});



export const slackErrorNotification = async (errorInfo) => {
  if (window.location.href.includes("http://localhost:")) return

  try {

    const endpoint = "setting/frontenderror"

    await http.post(endpoint, errorInfo)
  } catch (error) {
    console.error('Error sending message:', error);
  }
};



export const updateLogoutStatus = async (data) => {
  const response = await http.put('/setting/update_logout_status', data);
  return response.data;
};

