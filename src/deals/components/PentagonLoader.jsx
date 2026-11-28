import React from "react";
import "./PentagonLoader.css";

/**
 * PentagonLoader
 * Regular pentagon SVG loader using solid colors only (#84FF00 on dark #050505/#262B30).
 * Zero gradients, zero glow.
 *
 * @param {number} [loadedCount=0] Number of products currently loaded
 * @param {number|null} [totalCount=null] Total database count of products
 * @param {string|null} [message=null] Primary text message
 * @param {boolean} [batch=false] True when loading subsequent batches
 * @param {number|string|null} [minHeight=null] Custom minHeight (default 360px initial, 200px batch)
 * @param {string} [className=""] Additional classes
 */
export function PentagonLoader({
  loadedCount = 0,
  totalCount = null,
  message = null,
  batch = false,
  minHeight = null,
  className = ""
}) {
  const defaultMinHeight = batch ? 200 : 360;
  const heightVal = minHeight !== null && minHeight !== undefined ? minHeight : defaultMinHeight;
  const displayMinHeight = typeof heightVal === "number" ? `${heightVal}px` : heightVal;

  const titleText = message || (batch ? "Loading more deals..." : "Loading deals...");
  const hasCount = typeof totalCount === "number" && totalCount > 0;

  return (
    <div
      className={`pentagon-loader-wrap ${batch ? "is-batch" : "is-initial"} ${className}`}
      style={{ minHeight: displayMinHeight }}
      role="status"
      aria-live="polite"
    >
      <div className="pentagon-svg-container" aria-hidden="true">
        <svg
          viewBox="0 0 100 100"
          className="pentagon-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Faint track pentagon (#84FF00 at 20% opacity) */}
          <polygon
            points="50,12 86.14,38.26 72.34,80.74 27.66,80.74 13.86,38.26"
            className="pentagon-track"
          />

          {/* Bright #84FF00 stroke segment chasing around outline */}
          <polygon
            points="50,12 86.14,38.26 72.34,80.74 27.66,80.74 13.86,38.26"
            pathLength="100"
            className="pentagon-chase"
          />

          {/* Smaller inner pentagon (solid #84FF00 at 35% opacity) counter-rotating */}
          <polygon
            points="50,30 69.02,43.82 61.76,66.18 38.24,66.18 30.98,43.82"
            className="pentagon-inner-shape"
          />

          {/* Gentle scale pulse of the centre */}
          <circle
            cx="50"
            cy="50"
            r="4.5"
            className="pentagon-center-pulse"
          />
        </svg>
      </div>

      <div className="pentagon-loader-meta">
        <p className="pentagon-loader-title">{titleText}</p>
        {hasCount && (
          <p className="pentagon-loader-progress">
            Showing {loadedCount} of {totalCount} deals
          </p>
        )}
      </div>
    </div>
  );
}

export default PentagonLoader;
