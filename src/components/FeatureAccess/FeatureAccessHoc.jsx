import { useFeatureAccess } from "../../hooks/useFeatureAccess";
import NoAccess from "./NoAccess";
import Loader from "../loadingComponent/Loader";
import { useSelector } from "react-redux";

const FeatureAccessHoc = (WrappedComponent, featureName) => {
    const EnhancedComponent = (props) => {

        const { hasAccess } = useFeatureAccess();

        const { isLoading } = useSelector(state => state.resourceUsage)

        if (!hasAccess(featureName)) {
            return isLoading ? <Loader /> : <NoAccess />;
        }

        return <WrappedComponent {...props} />;
    };

    return EnhancedComponent;
};

export default FeatureAccessHoc;




