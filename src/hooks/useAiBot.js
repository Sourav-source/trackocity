import { useRef } from "react";
import { addMessage, setIsWritting, toggleIsFetching } from "../redux/reducers/chatBotSlice";
import { getAnswer } from "../pages/chatbot/FixedAnswer.js";
// import { chatRequest2, getAssistenceResponse } from "../services/api/aiBotApis";
import { useDispatch, useSelector } from "react-redux";
import { toastSetter } from "../components/ToastContainer";
import { udateCurrentAccountAiQueries } from "../redux/reducers/agencySlice";
import { useFeatureAccess } from "./useFeatureAccess";

const useAiBot = () => {
    const dispatch = useDispatch();
    const { getFeatureLimit } = useFeatureAccess()
    const { isWritting, messages, } = useSelector((state) => state.chatBot);
    const { currentAccountAiQueries } = useSelector((state) => state.agency);
    const workSpaceId = localStorage.getItem('t_workSpaceId')

    const isProcessing = useRef(false);

    const handleSendMessage = async (message, directToGpt = false, dataToGpt) => {
        // importing it here so that chatbot keys are not visible in signin page
        const { chatRequest2, getAssistenceResponse } = await import("../services/api/aiBotApis");

        if (isWritting) {
            toastSetter("info", "Hold on! We're still processing your previous message.", "⏳");
            return;
        }

        dispatch(setIsWritting(true));

        isProcessing.current = true;

        const newMessage = {
            text: message,
            isBot: false,
            id: Date.now(),
            animate: false,
        };
        dispatch(addMessage(newMessage));


        try {

            // ==========================
            //chat message limit check
            // ==========================
            const limit = getFeatureLimit('AI_ASSISTANCE')
            if (limit === 0 || (currentAccountAiQueries?.[workSpaceId] && currentAccountAiQueries?.[workSpaceId] >= limit)) {
                let chat_limit_message = await getAnswer("user_ai_bot_chat_limit_ends_message_by_trackocity");
                if (chat_limit_message) {
                    const newMessage = {
                        text: chat_limit_message,
                        isBot: true,
                        id: Date.now(),
                        animate: true,
                    }
                    if (!isProcessing.current) return;
                    dispatch(addMessage(newMessage));
                    dispatch(toggleIsFetching({ isFetching: false }))
                    isProcessing.current = false;
                    return;
                }

            }
            const updatedQueries = {
                ...currentAccountAiQueries,
                [workSpaceId]: currentAccountAiQueries?.[workSpaceId]
                    ? currentAccountAiQueries[workSpaceId] + 1
                    : 1,
            };
            dispatch(udateCurrentAccountAiQueries(updatedQueries));
            // ==========================
            //chat message limit check ends here
            // ==========================


            // ==========================
            // Fixed Answers
            // ==========================
            // let fixedQuestion = await getAnswer(message);
            // if (fixedQuestion) {
            //     const newMessage = {
            //         text: fixedQuestion,
            //         isBot: true,
            //         id: Date.now(),
            //         animate: true,
            //     };

            //     if (!isProcessing.current) return;
            //     dispatch(addMessage(newMessage));
            //     dispatch(toggleIsFetching({ isFetching: false }))
            //     isProcessing.current = false;
            //     return;
            // }
            // ==========================
            // Fixed Answers Ends
            // ==========================
            let assistantResponse;

            if (!directToGpt) {
                localStorage.setItem('directToGpt', 'false')
                const prevQuestions = messages.filter(message => message.isBot === false).slice(-2).map((msg) => msg.text)
                const data = { question: message }
                if (prevQuestions?.length > 0) {
                    data.prevQuestions = prevQuestions
                }

                let firstResponseData = await chatRequest2(data);
                if (firstResponseData?.error) {
                    console.error('firstRespnse Retry', firstResponseData?.error)
                    firstResponseData = await chatRequest2(data);
                }

                const { data: sendQuestion, is_sequential } = firstResponseData

                if (!firstResponseData) {
                    let failedMsg =
                        "Sorry, currently I am unable to get your data for this question 😕";
                    const newMessage = {
                        text: failedMsg,
                        isBot: true,
                        id: Date.now(),
                        animate: false,
                    };

                    if (!isProcessing.current) return;
                    dispatch(addMessage(newMessage));
                    dispatch(setIsWritting(false));
                    isProcessing.current = false;
                    return;
                }

                if (firstResponseData && firstResponseData?.error) {
                    let failedMsg =
                        "Sorry, currently I am unable to get your data for this question 😕";
                    const newMessage = {
                        text: failedMsg,
                        isBot: true,
                        id: Date.now(),
                        animate: false,
                    };

                    if (!isProcessing.current) return;
                    dispatch(addMessage(newMessage));
                    dispatch(setIsWritting(false));
                    isProcessing.current = false;
                    return;
                }


                if (!Array.isArray(sendQuestion) || sendQuestion.length === 0) {
                    if (!is_sequential) {

                        let newMessage = {
                            text: "Unable To Get Your Data For This Question",
                            isBot: true,
                            id: 'error-msg',
                            animate: false,
                        };
                        if (!isProcessing.current) return;
                        dispatch(addMessage(newMessage));
                        dispatch(setIsWritting(false));
                        isProcessing.current = false;
                        return;
                    }
                }

                let firstResponse = JSON.stringify(sendQuestion);

                if (firstResponse?.length > 100000) {
                    let newMessage = {
                        text: "Data for this question is too long to process. Please request for a lesser time frame.",
                        isBot: true,
                        id: Date.now(),
                        animate: false,
                    };
                    if (!isProcessing.current) return;
                    dispatch(addMessage(newMessage));
                    dispatch(setIsWritting(false));
                    isProcessing.current = false;
                    return;
                }
                if (!is_sequential) {
                    localStorage.removeItem('chatThreadId')
                }

                try {
                    assistantResponse = await getAssistenceResponse(message, is_sequential, firstResponse, sendQuestion)
                } catch (e) {
                    console.error('assistantResponse error retry ', e)
                    assistantResponse = await getAssistenceResponse(message, is_sequential, firstResponse, sendQuestion)
                }
                // console.log(" assistantResponse  ", assistantResponse)
            } else {
                localStorage.setItem('directToGpt', 'true')
                try {
                    localStorage.removeItem('chatThreadId')
                    assistantResponse = await getAssistenceResponse(message, false, dataToGpt, null)
                } catch (e) {
                    console.error('assistantResponse error retry ', e)
                    assistantResponse = await getAssistenceResponse(message, false, dataToGpt, null)
                }
            }
            let parsedResponse = {};

            try {
                parsedResponse = JSON.parse(assistantResponse);
            } catch (error) {
                console.error("Error parsing assistant response:", error);
                parsedResponse = { explanation: assistantResponse.text };

            }
            // console.log(" parsedResponse  ", parsedResponse)


            const text = parsedResponse?.text
            let chartData = null
            if (parsedResponse?.chartData && Object.keys(parsedResponse?.chartData).length > 1) {
                chartData = parsedResponse?.chartData
            }

            let newMessage = {
                text: text,
                chartData: chartData || null,
                isBot: true,
                id: Date.now() + 1,
                animate: true,
            };

            if (!isProcessing.current) return;
            dispatch(addMessage(newMessage));
            dispatch(toggleIsFetching({ isFetching: false }))
            isProcessing.current = false;

            // Mark that the first question has been asked
            localStorage.setItem("isFirstQuestion", "false");
        } catch (error) {
            console.error(error);
            let failedMsg = "Sorry, an error occurred 😕";
            const newMessage = {
                text: failedMsg,
                isBot: true,
                id: Date.now(),
                animate: false,
            };

            if (!isProcessing.current) return;
            dispatch(addMessage(newMessage));
            dispatch(setIsWritting(false));
            isProcessing.current = false;
            return;
        }
    };

    return { handleSendMessage }
}

export default useAiBot