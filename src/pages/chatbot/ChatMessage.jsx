import { TypingAnimation } from './TypingAnimation';
import { TypewriterText } from './TypewriterText';
import { botIcon, userIcon } from "../../assets";
import ChartComponent from './ChartComponent';
import { ErrorBoundary } from 'react-error-boundary';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm'


export function ChatMessage({ message, chartData, isBot, isTyping, animate = false, id }) {
    // console.log('message ', message)

    return (
        <div className={`bot_message  ${isBot ? 'bot' : 'user'}`}>
            <div className="avatar">
                {isBot ? (
                    <img className='iconStyle' alt="" src={botIcon} />
                ) : (
                    <img className='iconStyle' alt="" src={userIcon} />
                )}
            </div>

            <div className='message-container'>
                <div className="message-content">
                    {
                        chartData && <div className='bot-chart'>

                            <ErrorBoundary
                                fallback={<ChartErrorBoundary />}
                            >

                                <ChartComponent
                                    chartSpec={chartData}
                                />

                            </ErrorBoundary>

                        </div>
                    }
                    {isTyping ? (
                        <TypingAnimation />
                    ) : (
                        <div className={`message-text ${id}`}  >
                            {animate && isBot ? (
                                <TypewriterText text={message} messageId={id} />
                            ) : (
                                <>
                                    <div className="markdown-container markdown-body" >
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{message}</ReactMarkdown>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
}




const ChartErrorBoundary = () => {
    return <div
        style={{ color: "#fff", padding: "1rem 3rem" }}
    >
        Unable To Render This Chart 😕
    </div>
}


