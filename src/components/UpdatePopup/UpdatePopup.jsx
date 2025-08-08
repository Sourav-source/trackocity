import "./updatepopup.css";
import { useMutation } from "@tanstack/react-query";
import { userLogout } from "../../services/api/authApis";
import { updateLogoutStatus, slackErrorNotification } from "../../services/api/resourceApis";


const UpdatePopup = () => {

    const mutation = useMutation({
        mutationFn: updateLogoutStatus,
        onSuccess: () => {
            console.log('update status updated successfully')
        },
        onError: (error) => {
            const workSpaceId = localStorage.getItem('t_workSpaceId')
            slackErrorNotification(
                {
                    time: new Date(),
                    type: `${window?.location?.href}, workspace:-${workSpaceId} , :- on UpdatePopup - api Error`,
                    message: error?.message,
                    endpoint: '',
                    stack: error?.stack
                }
            )
        },
    });

    const signOutHandler = async () => {
        try {
            let agencyid = localStorage.getItem("t_agency_id")
            let data = { "is_logout": true }

            if (agencyid) {
                data = { ...data, agencyid }
            }
            await mutation.mutateAsync(data);
        } catch (error) {
            console.log('erorr while updating signout status', error)
        } finally {
            sessionStorage.clear();
            userLogout();
        }
    };


    return (
        <div className="update-popup-overlay">
            <div className="update-popup">
                <h2 className="update-popup-title">🔄 App Updated</h2>
                <p className="update-popup-message">
                    We’ve made some improvements to enhance your experience, including important fixes and performance updates.
                    These behind-the-scenes changes help us keep the app running reliably and smoothly.
                    {"\n\n"}
                    To ensure everything works as expected, please log out and log back in — this will refresh your session with the latest updates.
                </p>
                <button disabled={mutation.isPending} className="update-popup-button" onClick={signOutHandler}>
                    {mutation.isPending ? "Logging out..." : "Logout"}
                </button>
            </div>
        </div>
    );
};

export default UpdatePopup;
