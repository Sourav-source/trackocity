import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { selectCurrentPlan, updatePlan } from "../redux/reducers/subscriptionSlice";
import { fetchResourceUsage } from "../redux/reducers/resourceUsageSlice";

const ProtectedRoute = () => {
  const navigate = useNavigate();
  const workSpaceId = localStorage.getItem("t_workSpaceId");
  const accessToken = localStorage.getItem("t_accessToken");
  const currentPlan = useSelector(selectCurrentPlan)
  const dispatch = useDispatch()

  useEffect(() => {
    localStorage.setItem("previousPath", window.location.pathname);
    if (!accessToken || !workSpaceId) {
      navigate("/sign-in");
    } else {
      if (!currentPlan) {
        dispatch(fetchResourceUsage()).unwrap().then((res) => {
          if (res.status === 200) {
            if (res?.data?.plan?.toString()) {
              dispatch(updatePlan({ planId: res.data.plan.toString() }))
            }
          }
          else {
            dispatch(updatePlan({ planId: '2' }))
          }

        })
      }
    }
  }, [accessToken, workSpaceId, navigate, window.location.pathname, currentPlan]);

  return;
};

export default ProtectedRoute;