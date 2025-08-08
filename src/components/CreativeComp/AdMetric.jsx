import AdMetricChart from "../charts/AdMetricChart";

function AdMetric({ setDummyMetricButton }) {
  return (
    <div className="ad-metric">
      {/* <div className="creative-header-section">
        <h2 className="profile-heading">Top Creatives</h2>
      </div> */}
      <AdMetricChart setDummyMetricButton={setDummyMetricButton} />
    </div>
  );
}

export default AdMetric;
