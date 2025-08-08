import { toastSetter } from "../../components/ToastContainer";
import catchAsync from "../../utils/catchAsync";
import http from "./http";

// Updated API function
export const getCreativeTableData = catchAsync(async (values) => {
  console.log(values, "testtest");
  const { startdate, enddate, source, creativeId, campaign, adset, ad } =
    values;

  // Function to format date to YYYY-MM-DD
  // const formatDate = (date) => {
  //   if (!date) return date;

  //   // If it's already a string in YYYY-MM-DD format, return as is
  //   if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
  //     return date;
  //   }

  //   // Handle Date object or other date formats
  //   const dateObj = new Date(date);
  //   if (isNaN(dateObj.getTime())) {
  //     console.warn('Invalid date provided:', date);
  //     return date; // Return original if invalid
  //   }

  //   return dateObj.toISOString().split('T')[0]; // YYYY-MM-DD format
  // };

  try {
    // Build params object with formatted dates
    const params = {
      startdate: startdate,
      enddate: enddate,
    };

    // Add all parameters as they are (including "Null" strings)
    if (creativeId !== undefined) params.creativeId = creativeId;
    if (campaign !== undefined) params.campaign = campaign;
    if (adset !== undefined) params.adset = adset;
    if (ad !== undefined) params.ad = ad;

    const response = await http.get(`/creative/creativetabledata/${source}`, {
      params,
    });

    if (response.status === 200) {
      return response;
    } else {
      throw new Error(
        `Failed to fetch creative table data, status: ${response.status}`
      );
    }
  } catch (error) {
    console.error("Error fetching creative table data:", error);
    throw error;
  }
});

export const getCreativeColumns = catchAsync(async () => {
  try {
    const response = await http.get(`/setting/reporting/get_customize_column`, {
      params: { report: "creative", view_name: "myview" },
    });

    if (response.status === 200) {
      return response; // Return response data
    }
  } catch (error) {
    throw error;
  }
});

export const updateCreativeCols = catchAsync(async (values) => {
  try {
    const response = await http.post(
      `setting/reporting/update_customize_column?report=creative&view_name=myview`,
      values
    );
    if (response.status === 201) {
      const { data } = response;
      const successMessage =
        response && data.message ? data.message : "Columns Updated Successfull";
      // toastSetter("success", successMessage);
      return response;
    }
  } catch (error) {
    console.log(error);
    const errorMessage =
      error && error.response?.data?.message
        ? error.response?.data?.message
        : "Failed";
    // toastSetter("error", errorMessage);
    // toastSetter("error", "Unable to update Columns");
    return errorMessage;
    // throw error;
  }
});
