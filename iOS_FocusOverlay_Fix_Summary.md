# iOS FocusOverlay Coordinate Fix - Summary

## Problem
On iOS, the camera preview aspect ratio differs from the original saved image aspect ratio. When drawing overlays on the violation details screen, the coordinates were starting from the padding area instead of the actual image area, causing misalignment between the overlay position and the actual image content.

## Root Cause
1. **Aspect Ratio Mismatch**: Camera preview (e.g., 16:20) vs saved image (e.g., 3:4)
2. **Letterboxing**: React Native's `resizeMode='contain'` adds padding/letterboxing
3. **Coordinate Mapping**: Overlay coordinates were being calculated relative to the full container (including padding) instead of just the visible image area

## Solution

### 1. Enhanced FocusOverlay Component (`src/Components/FocusOverlay.js`)
- **Proper Letterbox Calculation**: Accurately calculates where the actual image is displayed within the container
- **Padding-Aware Positioning**: Overlay movement and resizing are constrained to the actual image area only
- **Correct Coordinate Mapping**: ROI coordinates are mapped from display space to original image space
- **Debug Visualization**: Red dashed border shows actual image area in dev mode

### 2. Dynamic Image Dimension Detection (`src/Screens/ViolationDetails/Details.js`)
- **Real Image Dimensions**: Uses `Image.getSize()` to get actual image dimensions instead of hardcoded values
- **Dynamic Updates**: Recalculates when switching between original and composite images
- **Proper Props**: Passes actual image dimensions to FocusOverlay

### 3. Utility Functions (`src/Utils/ImageUtils.js`)
- **Reusable Logic**: Centralized image display calculations
- **Debug Helpers**: Comprehensive logging for troubleshooting
- **Type Safety**: Well-documented function parameters

## Key Changes

### FocusOverlay.js
```javascript
// Before: Used container dimensions for everything
const x = clamp(p.x + g.dx, 0, SCREEN_W - p.w);

// After: Uses actual image dimensions
const x = clamp(p.x + g.dx, 0, IMAGE_W - p.w);
```

### Coordinate Conversion
```javascript
// Before: Simple scaling with potential offset errors
const scaleX = originalWidth / SCREEN_W;

// After: Proper scaling relative to displayed image
const scaleX = originalWidth / IMAGE_W;
```

### Overlay Positioning
```javascript
// Before: Positioned relative to container
top: y

// After: Positioned relative to image + padding
top: offsetY + y
```

## Testing Guide

### 1. Visual Verification
- **Dev Mode**: Look for red dashed border around actual image area
- **Overlay Bounds**: Overlay should not extend beyond the red border
- **Padding Lock**: Overlay should not move into gray padding areas

### 2. Coordinate Verification
- **Console Logs**: Check debug output in Metro console
- **ROI Values**: Verify ROI coordinates are within image bounds (0 to image width/height)
- **Aspect Ratios**: Confirm displayed vs original aspect ratios are correct

### 3. Cross-Platform Testing
- **iOS**: Test on different iPhone models with different screen ratios
- **Android**: Verify no regression on Android devices
- **Orientation**: Test both portrait and landscape orientations

### 4. Edge Cases
- **Small Images**: Images smaller than container
- **Large Images**: Images much larger than container
- **Square Images**: 1:1 aspect ratio images
- **Extreme Ratios**: Very wide or very tall images

## Debugging

### Console Output
The overlay now logs detailed information:
```
=== Image Display Debug ===
Container: {width: 390, height: 520}
Original Image: {width: 3072, height: 4096}
Display Calculations: {displayedWidth: 390, displayedHeight: 520, offsetX: 0, offsetY: 0}
Overlay (display coords): {x: 100, y: 150, w: 200, h: 220}
Overlay (image coords): {x: 788, y: 1183, w: 1576, h: 1734}
ROI String: "788,1183,1576,1734"
```

### Visual Debug Border
In development mode, a red dashed border shows exactly where the image is displayed within the container.

## Expected Behavior

### ✅ Correct Behavior
- Overlay stays within actual image bounds
- ROI coordinates map correctly to original image
- No overlay movement in padding/letterbox areas
- Consistent behavior across iOS and Android

### ❌ Previous Issues (Now Fixed)
- Overlay could move into padding areas
- ROI coordinates included padding offsets
- iOS-specific coordinate misalignment
- Inconsistent behavior between platforms

## Files Modified
1. `src/Components/FocusOverlay.js` - Core overlay logic
2. `src/Screens/ViolationDetails/Details.js` - Image dimension detection
3. `src/Utils/ImageUtils.js` - Utility functions (new file)

## Dependencies
No new dependencies added. Uses existing React Native APIs:
- `Image.getSize()` for dimension detection
- Standard PanResponder for gesture handling
- Built-in layout calculations
