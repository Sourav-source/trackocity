import catchAsync from "../../utils/catchAsync";
import http from "./http";

export const getCustomerJourneyData = catchAsync(async (values) => {
  const { startdate, enddate } = values;

  try {
    const response = await http.get(`/reporting/customerpath`, {
      params: { startdate, enddate },
    });

    if (response.status === 200) {
      return response;
    } else {
      throw new Error(`Failed to fetch trackid, status: ${response.status}`);
    }
  } catch (error) {
    console.error("Error fetching trackid:", error);
    throw error;
  }
});
