import React from 'react';
import { FaLock, FaArrowRight } from 'react-icons/fa';
import './NoAccess.css';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentPlan } from '../../redux/reducers/subscriptionSlice';


const NoAccess = ({ featureName = "This feature", }) => {

    const planName = useSelector(selectCurrentPlan)

    const navigate = useNavigate();



    return (
        <div className="data-container no-access-container">
            {/* <div className=" no-access-container"> */}
            <div className="no-access-card">
                {/* Colorful status bar at top */}
                <div className="status-bar"></div>

                {/* Icon and header */}
                <div className="no-access-icon-container">
                    <div className="no-access-icon">
                        <FaLock size={32} color='#ff7b00' />
                    </div>
                </div>

                <h1 className="no-access-title">
                    {featureName} isn't included in your {planName} plan
                </h1>

                <p className="no-access-description">
                    Upgrade your plan to unlock this feature and get access to our complete suite of tools.
                </p>



                {/* Action buttons */}
                <div className="no-access-buttons-container">
                    <button
                        className="btn-primary"

                    >
                        <span>Upgrade Now</span>
                        <FaArrowRight size={12} />
                    </button>

                    <div className="no-access-contact">
                        <button
                            className="btn-text"
                        >
                            Contact Support
                        </button>
                        <span className="no-access-divider">•</span>
                        <button
                            className="btn-text"
                            onClick={() => navigate(-1)}
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NoAccess;