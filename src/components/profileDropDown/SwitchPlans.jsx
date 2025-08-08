import { useDispatch, useSelector } from "react-redux";
import {
  selectCurrentPlan,
  updatePlan,
} from "../../redux/reducers/subscriptionSlice";
import { udateCurrentAccountAiQueries } from "../../redux/reducers/agencySlice";
import { useNavigate } from "react-router-dom";

// for changeing plan

const SwitchPlans = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentPlan = useSelector(selectCurrentPlan);

  const handlePlanSwitch = (planId) => {
    dispatch(updatePlan({ planId: planId }));
    dispatch(udateCurrentAccountAiQueries({}));
  };

  const condtionalStyle = { color: "black" };

  return (
    <>
      <hr
        style={{
          padding: "0.5rem",
          marginTop: "1rem",
        }}
      />
      <h4
        style={{
          marginTop: "1rem",
          marginBottom: "1rem",
          margin: "auto",
        }}
      >
        {" "}
        -- Switch Plan --
      </h4>

      <button
        style={currentPlan === "STARTER" ? condtionalStyle : {}}
        onClick={() => handlePlanSwitch(0)}
        className="toggle-btn-one"
      >
        Starter Plan
      </button>
      <button
        style={currentPlan === "BASIC" ? condtionalStyle : {}}
        onClick={() => handlePlanSwitch(1)}
        className="toggle-btn-three"
      >
        Basic Plan
      </button>
      <button
        style={currentPlan === "STANDARD" ? condtionalStyle : {}}
        onClick={() => handlePlanSwitch(2)}
        className="toggle-btn-three"
      >
        Standard Plan
      </button>
      <button
        style={currentPlan === "PRO" ? condtionalStyle : {}}
        onClick={() => handlePlanSwitch(3)}
        className="toggle-btn-three"
      >
        Pro Plan
      </button>
      <button
        style={currentPlan === "CUSTOM" ? condtionalStyle : {}}
        onClick={() => handlePlanSwitch(4)}
        className="toggle-btn-three"
      >
        Custom Plan
      </button>

      <hr
        style={{
          padding: "0.5rem",
          marginTop: "1rem",
        }}
      />
      <h4
        style={{
          marginTop: "1rem",
          marginBottom: "1rem",
          margin: "auto",
        }}
      >
        {" "}
        other Features
      </h4>
      <button
        onClick={() => dispatch(udateCurrentAccountAiQueries({}))}
        className="toggle-btn-one"
      >
        Reset-Ai-Queries-limit
      </button>
      <button
        onClick={() => navigate("/pricing")}
        className="toggle-btn-one"
      >
        Pricing Details
      </button>
    </>
  );
};

export default SwitchPlans;
