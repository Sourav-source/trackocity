import './Loader.css';

const Loader = ({ size = 'xl', color = '#ff7b00', text = '', className = '' }) => {
    // Size variants
    const sizeMap = {
        small: '16px',
        medium: '32px',
        large: '48px',
        xl: '100px',
    };

    // Get actual size value
    const actualSize = sizeMap[size] || size;

    return (
        <div className={`loader-container  data-container no-access-container ${className}`}>
            <div
                className="loader-spinner"
                style={{
                    width: actualSize,
                    height: actualSize,
                    borderColor: `${color}20`,
                    borderTopColor: color
                }}
            />
            {text && <div className="loader-text">{text}</div>}
        </div>
    );
};

export default Loader;