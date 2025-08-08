import catchAsync from "../../utils/catchAsync";
import http from "./http";

// reporting/graphsales

export const getdemographicData = catchAsync(async (values) => {
  console.log(values, "values");
  try {
    const { startdate, enddate } = values;
    const response = await http.get(`/dashboard/demographic/heatmap`, {
      params: { startdate, enddate },
    });

    if (response.status === 200) {
      return response; // Return response data
    }
  } catch (error) {
    throw error; // Re-throw the error to handle it in the calling code
  }
});
