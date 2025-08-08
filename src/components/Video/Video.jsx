import { useEffect, useState } from "react";
import "./styles.css";
import { setCreativeState } from "../../redux/reducers/creativeTableDataSlice";
import { useDispatch } from "react-redux";
import { fallBackImg } from "../../assets";

function Video({ opentheVideo, setOpentheVideo, creativeInsightData }) {
  const dispatch = useDispatch();

  const openVideo = () => {
    setOpentheVideo((prev) => !prev);
    dispatch(setCreativeState(false));
  };

  useEffect(() => {
    dispatch(setCreativeState(false));
  }, []);

  function handleClick() {
    setOpentheVideo((prev) => !prev);
    dispatch(setCreativeState(true));
  }

  let imageSrc = "";

  // Always use thumbnail image regardless of ad type
  if (creativeInsightData && creativeInsightData.thumbnail) {
    imageSrc = creativeInsightData.thumbnail;
  }

  const handleImageError = (event) => {
    event.target.src = fallBackImg; // Replace with your fallback image path
  };

  return (
    <div>
      {opentheVideo && (
        <div className="video">
          <div className="cross">
            <button onClick={handleClick} className="video-btn-new">
              <img className="video-btn-img" src="/creative-video.png" />
              <p>Creative Insights</p>
            </button>
            <button className="" onClick={openVideo}>
              <img className="cross-img" src="/cross.png" />
            </button>
          </div>

          {/* 
          // Old iframe logic (commented out as per request)
          {creativeInsightData?.adtype === "VIDEO" && iframeSrc !== "" ? (
            <iframe
              id="youtube-video"
              class="video-player"
              width="250"
              height="400"
              src={iframeSrc}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <img
              src={imageSrc}
              id="youtube-video"
              class="video-player"
              width="250"
              height="400"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onError={handleImageError}
            />
          )}
          */}

          {/* Always use image */}
          <img
            src={imageSrc}
            id="youtube-video"
            className="video-player"
            width="250"
            height="400"
            onError={handleImageError}
          />
        </div>
      )}
    </div>
  );
}

export default Video;
