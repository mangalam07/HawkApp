// ImageUtils.js - Utility functions for image dimension calculations

/**
 * Calculate how an image is displayed within a container with resizeMode='contain'
 * @param {number} containerWidth - Width of the container
 * @param {number} containerHeight - Height of the container  
 * @param {number} imageWidth - Original width of the image
 * @param {number} imageHeight - Original height of the image
 * @returns {object} - { displayedWidth, displayedHeight, offsetX, offsetY }
 */
export const calculateImageDisplayDimensions = (containerWidth, containerHeight, imageWidth, imageHeight) => {
  const containerAspect = containerWidth / containerHeight;
  const imageAspect = imageWidth / imageHeight;
  
  let displayedWidth, displayedHeight, offsetX, offsetY;
  
  if (imageAspect > containerAspect) {
    // Image is wider - fills container width, letterbox top/bottom
    displayedWidth = containerWidth;
    displayedHeight = containerWidth / imageAspect;
    offsetX = 0;
    offsetY = (containerHeight - displayedHeight) / 2;
  } else {
    // Image is taller - fills container height, letterbox left/right
    displayedHeight = containerHeight;
    displayedWidth = containerHeight * imageAspect;
    offsetX = (containerWidth - displayedWidth) / 2;
    offsetY = 0;
  }
  
  return {
    displayedWidth,
    displayedHeight,
    offsetX,
    offsetY,
    containerAspect,
    imageAspect
  };
};

/**
 * Convert overlay coordinates from display space to original image space
 * @param {object} overlayRect - { x, y, w, h } in display coordinates
 * @param {number} displayedWidth - Width of displayed image (excluding padding)
 * @param {number} displayedHeight - Height of displayed image (excluding padding)
 * @param {number} originalWidth - Original image width
 * @param {number} originalHeight - Original image height
 * @returns {object} - { x, y, w, h } in original image coordinates
 */
export const convertOverlayToImageCoordinates = (overlayRect, displayedWidth, displayedHeight, originalWidth, originalHeight) => {
  const scaleX = originalWidth / displayedWidth;
  const scaleY = originalHeight / displayedHeight;
  
  return {
    x: Math.round(overlayRect.x * scaleX),
    y: Math.round(overlayRect.y * scaleY),
    w: Math.round(overlayRect.w * scaleX),
    h: Math.round(overlayRect.h * scaleY)
  };
};

/**
 * Debug function to log image display calculations
 */
export const debugImageDisplay = (containerDims, imageDims, overlayRect) => {
  if (__DEV__) {
    const display = calculateImageDisplayDimensions(
      containerDims.width, 
      containerDims.height, 
      imageDims.width, 
      imageDims.height
    );
    
    const converted = convertOverlayToImageCoordinates(
      overlayRect,
      display.displayedWidth,
      display.displayedHeight,
      imageDims.width,
      imageDims.height
    );
    
    // console.log('=== Image Display Debug ===');
    // console.log('Container:', containerDims);
    // console.log('Original Image:', imageDims);
    // console.log('Display Calculations:', display);
    // console.log('Overlay (display coords):', overlayRect);
    // console.log('Overlay (image coords):', converted);
    console.log('ROI String:', `${converted.x},${converted.y},${converted.w},${converted.h}`);
  }
};
