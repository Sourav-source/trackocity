import React, { useState } from 'react';
import './styles.css';

const GradientSlider = () => {
  const [value, setValue] = useState(1);

  const handleSliderChange = (e) => {
    setValue(Number(e.target.value));
  };

  return (
    <div className="slider-container">
      <input 
        type="range" 
        min="1" 
        max="30" 
        value={value} 
        onChange={handleSliderChange}
        className="custom-slider"
      />
      <div className="slider-value">
        ${value}M{value === 30 ? '+' : ''}
      </div>
    </div>
  );
};

export default GradientSlider;