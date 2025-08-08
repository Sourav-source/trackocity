import React, { useState, useEffect, useRef } from 'react';
import { removeAnimation, setIsWritting } from '../../redux/reducers/chatBotSlice';
import { useDispatch } from 'react-redux';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm'

export function TypewriterText({ text, delay = 0.75, messageId }) {
    const [displayedText, setDisplayedText] = useState(''); // Only update state for the displayed text
    const currentIndex = useRef(0); // Use ref to track current index without re-renders

    const dispatch = useDispatch()
    useEffect(() => {
        if (currentIndex.current < (text?.length - 1)) {
            const timeout = setTimeout(() => {
                setDisplayedText(prev => prev + text[currentIndex.current]);
                currentIndex.current += 1; // Update the index via ref
            }, delay);

            return () => clearTimeout(timeout);
        }
        else {
            dispatch(setIsWritting(false))
            dispatch(removeAnimation(messageId))

        }
    }, [text, delay, displayedText]);

    return <div className="markdown-container message-text" >
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {displayedText}
        </ReactMarkdown>
    </div>
    // with
    //  <pre style={{ whiteSpace: 'pre-wrap' }}> 
    //{displayedText} */}

    // {(currentIndex.current < (text?.length)) && <FaPaintBrush size={20} />} }
    // </pre>;
}


