import { toastSetter } from "../../components/ToastContainer";
import catchAsync from "../../utils/catchAsync";
import { retryRequest } from "../../utils/retryRequest";
import http from "./http";


// Updated getTableData function
export const getTableData = catchAsync(async (values) => {
  try {
    // console.log("API Params:", values);
    const {
      startdate,
      enddate,
      attribute,
      trafficSource,
      click_type,
      window,
      product,
    } = values;

    // Format parameters to match the working Postman example
    const params = {
      attribute,
      startdate,
      enddate,
      traffic: trafficSource,
      click_type,
      window: window === ("null" || null) ? "999" : window,
    };

    // Only add product parameter if there are products selected
    if (product && product.length > 0) {
      params.product = product.join(",");
    }
    // Don't set params.product = null, just omit it if no products

    // console.log("Request params:", params);
    const response = await http.get(`/reporting/table`, {
      params,
      // paramsSerializer: (params) => qs.stringify(params, { encode: false }),
    });

    if (response.status === 200) {
      return response;
    }
  } catch (error) {
    throw error;
  }
});

// reporting/productdetail

export const getProductDetail = catchAsync(async (values) => {
  try {
    const response = await http.get(`/reporting/productdetail`);

    if (response.status === 200) {
      return response;
    }
  } catch (error) {
    throw error;
  }
});

export const getTableCompareData = catchAsync(async (values) => {
  try {
    const { startdate, enddate, attribute, trafficSource, click_type, window } =
      values;

    const response = await http.get(`/reporting/table`, {
      params: {
        startdate,
        enddate,
        attribute,
        traffic: trafficSource,
        click_type: click_type,
        window: window === ("null" || null) ? "999" : window,
      },
      // paramsSerializer: (params) => qs.stringify(params, { encode: false }),
    });

    if (response.status === 200) {
      return response;
    }
  } catch (error) {
    throw error;
  }
});

export const getTableSalesData = catchAsync(async (values) => {
  try {
    const {
      startdate,
      enddate,
      adid,
      channel,
      attribute,
      product,
      islead = false,
      click_type,
      window,
    } = values;

    const response = await http.get(`/reporting/tablesaledata`, {
      params: {
        startdate,
        enddate,
        adid,
        channel,
        attribute,
        product: product === null ? null : product,
        islead,
        click_type: click_type,
        window: window === ("null" || null) ? "999" : window,
      },
      // paramsSerializer: (params) => qs.stringify(params, { encode: false }),
    });

    if (response.status === 200) {
      return response; // Return response data
    }
  } catch (error) {
    throw error;
  }
});

export const getTrafficSource = catchAsync(async () => {
  try {
    const response = await http.get(`/reporting/source`);

    if (response.status === 200) {
      return response; // Return response data
    }
  } catch (error) {
    throw error;
  }
});

export const getCustomizedColumns = catchAsync(async (view_name) => {
  // try {

  let params = {
    report: "reporting",
  }
  if (view_name && typeof view_name === "string") {
    params = { ...params, view_name: view_name }
  }

  const response = await retryRequest(() => http.get(`/setting/reporting/get_customize_column`, {
    params: params,
  }), 3, 1000);

  if (response.status === 200) {
    return response; // Return response data
  }
  // } catch (error) {
  //   throw error;
  // }
});

export const updateCusomizeCols = catchAsync(async (values, view_name, deleteview) => {

  try {
    let params = {
      report: "reporting",
    }
    if (view_name && typeof view_name === "string") {
      params = { ...params, view_name: view_name }
    }
    if (deleteview) {
      params = { ...params, deleteview: true }
    }
    const data = deleteview ? { deleteview: true } : values
    const response = await http.post(
      "setting/reporting/update_customize_column",
      data,
      {
        params: params,
      }
    );
    if (response.status === 201) {
      const { data } = response;
      const successMessage =
        response && data.message ? data.message : "Columns Updated Successfull";
      toastSetter("success", successMessage);
      return response;
    }
  } catch (error) {
    console.log(error);
    const errorMessage =
      error && error.response?.data?.message
        ? error.response?.data?.message
        : "Failed";
    toastSetter("error", errorMessage);
    toastSetter("error", "Unable to update Columns");
    return errorMessage;
    // throw error;
  }
});



// add custom columns

export const UpdateCustomColumns = catchAsync(async (values, columnId) => {
  // try {

  let params = {
    report: "reporting",
  }
  if (columnId) {
    params = { ...params, id: columnId }
  }
  values = columnId ? values : [values]
  const response = await http.post(`/setting/reporting/update_custom_column`, values, {
    params: params,
  });

  if (response.status === 200) {
    return response; // Return response data
  }
  // } catch (error) {
  //   throw error;
  // }
});




export const fetchAdBreakdown = async (params) => {
  const response = await http.get("/reporting/ad_breakdown", {
    params: params,
  });
  return response.data;
};
