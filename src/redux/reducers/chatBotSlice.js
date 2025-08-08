import { createSlice } from "@reduxjs/toolkit";



let firstMessage = `👋 **Hi There! Welcome to Trackocity.**      
I'm here to assist you with any questions about Trackocity.  
How can I help you today?
`






const questions = [
    "What is the total number of clicks for each campaign in the last month and show it's graph also.",
    "How does the purchase value vary across different ad channels for the last 30 days?",
    "Give chart and analysis of CPM of last 30 days",
    "Which campaigns had the highest revenue in the last 30 days?",
    "How many fresh visitors were there for each ad set during the last month?",
    "Give Spend trend of last month in chart.",
    "Comparison on first and last click of campaign performance for last month for facebook",
    "What is the total number of canceled orders for each ad set during the current month?",
    "Give day level chart and analysis of CPC of last 30 days",
    "Give day level chart and analysis of CTR of last 30 days",
    "Give Summary for facebook ads of last month",
    "Give Summary for facebook ads of last week",
    "Which campaigns have the highest CPA in the last 7 days, and how should I optimize them?",
    "Which campaigns have the highest impression share but lowest engagement, and what creative adjustments should I make?",
    "Which ad sets are performing well but have room to scale profitably?",
    "Which ad sets should I pause, optimize, or scale based on their performance in the last 45 days?",
    "Which campaigns and ad sets should I scale based on their recent performance?",
    "Which creative angles should I test next based on recent ad performance?",
    "Review ads with the highest CTR (Click-Through Rate) to understand the messaging that drives user engagement basis on last 7 days",
    "What is the breakdown of my top-performing vs. worst-performing creatives across campaigns",
    "Are there any signs of ad fatigue, and which campaigns are affected the most?",
    "Can you show a trend graph of my account’s CPA over the last 90 days and highlight any sudden spikes or drops?",
    "Can you provide a time-series graph of my total ad impressions, highlighting any significant increases or decreases?",
    "Can you visualize my conversion rate (CR) trend over the past 60 days and highlight days where performance dropped significantly?"
];


function getRandomQuestions(questionsArray, numQuestions) {
    if (questionsArray.length < numQuestions) {
        return "Error: Not enough questions in the array.";
    }

    const shuffledArray = [...questionsArray]; // Create a copy of the original array
    for (let i = shuffledArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]]; // Swap elements
    }

    const randomQuestions = shuffledArray.slice(0, numQuestions); // Get the first 'numQuestions' elements
    return randomQuestions;
}




const initialState = {
    isBotOpen: false,
    isWritting: false,
    isFetching: false,
    hoverId: null,
    messages: [
        {
            text: firstMessage,
            isBot: true,
            id: 'chat-msg-one',
            animate: false,

        }
    ],
    suggestions: getRandomQuestions(questions, 3)
};

const chatBotSlice = createSlice({
    name: "chatBot",
    initialState,
    reducers: {
        setIsWritting: (state, action) => {
            state.isWritting = action.payload; // Replace previous userdata with new payload
            state.isFetching = action.payload
        },

        toggleBot: (state, action) => {
            if (action?.payload && action?.payload?.closeAi === false) {
                state.isBotOpen = true
                return
            }
            state.isBotOpen = !state.isBotOpen;

        },
        toggleIsFetching: (state, action) => {
            state.isFetching = action.payload.isFetching
        },
        addMessage: (state, action) => {
            if (state.isWritting) {
                state.messages = [...state.messages, action.payload]
                if (state.suggestions?.length > 0) {
                    state.suggestions = null
                }
            }
        },
        setHoverId: (state, action) => {
            state.hoverId = action.payload
        },
        removeAnimation: (state, action) => {
            let messageId = action.payload
            state.messages = state.messages.map((msg) => {
                if (msg.id === messageId) {
                    return {
                        ...msg, animate: false
                    }
                }
                return msg
            })
        },
        deleteMsgs: (state) => {
            state.messages = [
                {
                    text: firstMessage, isBot: true, id: 'chat-msg-one', animate: false
                }
            ]
            state.suggestions = getRandomQuestions(questions, 3)
        },

    },
});

// Exporting the actions
export const { toggleIsFetching, toggleBot, setIsWritting, addMessage, removeAnimation, deleteMsgs, setHoverId } = chatBotSlice.actions;

// Exporting the reducer
export default chatBotSlice.reducer;
