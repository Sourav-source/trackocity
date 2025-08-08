import { toastSetter } from "../../components/ToastContainer";
import catchAsync from "../../utils/catchAsync";
import http from "./http";

export const getInteration = catchAsync(async (values) => {
  console.log(values);
  console.log("called");
  try {
    const { startdate, enddate } = values;
    const response = await http.get(`/reporting/tablesaleinteractions`, {
      params: { startdate, enddate },
    });

    if (response.status === 200) {
      console.log(response);
      return response;
    }
  } catch (error) {
    console.log(error);
    throw error;
  }
});
