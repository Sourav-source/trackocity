const RenderMonths = ({ uniquemonths, index }) => {
  // Mapping of numbers to English words for CSS class naming
  // Used to generate dynamic class names based on the number of months
  const monthInEng = {
    1: "one",
    2: "two",
    3: "three",
    4: "four",
    5: "five",
    6: "six",
  };

  // Determine CSS class name based on number of months and component index
  // Different styling is applied for single month vs multiple months
  // Index 1 gets "wide" classes, other indices get "small" classes
  let classNa = "";
  
  if (uniquemonths.size === 1) {
    // Single month display logic
    if (index === 1) {
      classNa = `widemonthone`;
    } else {
      classNa = `smallmonthone`;
    }
  } else {
    // Multiple months display logic
    if (index === 1) {
      classNa = `four widemonth${monthInEng[uniquemonths.size]}`;
    } else {
      classNa = `four smallmonth${monthInEng[uniquemonths.size]}`;
    }
  }

  return (
    <div>
      {/* Container div with dynamically generated CSS class */}
      <div className={classNa}>
        {/* Convert Set to Array and render each month as a paragraph */}
        {Array.from(uniquemonths).map((month) => (
          <p className="months" key={month}>
            {month}
          </p>
        ))}
      </div>
    </div>
  );
};

export default RenderMonths;