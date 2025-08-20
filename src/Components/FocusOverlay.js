// components/FocusOverlay.js
import React, { useState } from 'react';
import { View, StyleSheet, PanResponder } from 'react-native';
import { calculateImageDisplayDimensions, convertOverlayToImageCoordinates, debugImageDisplay } from '../Utils/ImageUtils';

const FocusOverlay = ({
    containerWidth,
    containerHeight,
    originalWidth,      // <-- pass original image width
    originalHeight,     // <-- pass original image height
    sizeRatio = 0.5,
    initialX,
    initialY,
    allowDrag = true,
    cornerColor = '#FFFFFF',
    cornerLength = 10,
    cornerThickness = 3,
    onChange = () => { },
    onTouchStart = () => { },
    onTouchEnd = () => { },
    onTouchCancel = () => { },
}) => {
    if (!containerWidth || !containerHeight || !originalWidth || !originalHeight) return null;

    const MIN_W = 60;
    const MIN_H = 60;

    // Calculate displayed image area and offsets using utility function
    const {
        displayedWidth,
        displayedHeight,
        offsetX,
        offsetY,
        containerAspect,
        imageAspect
    } = calculateImageDisplayDimensions(containerWidth, containerHeight, originalWidth, originalHeight);
    
    const IMAGE_W = displayedWidth;
    const IMAGE_H = displayedHeight;
    // Initialize overlay centered in image area
    const [rect, setRect] = useState({
        w: IMAGE_W * sizeRatio,
        h: IMAGE_H * sizeRatio,
        x: initialX != null ? initialX : (IMAGE_W - IMAGE_W * sizeRatio) / 2,
        y: initialY != null ? initialY : (IMAGE_H - IMAGE_H * sizeRatio) / 2,
    });

    const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

    // Resize handler clamped to container bounds
    const resize = (prev, dx, dy, corner) => {
        let { x, y, w, h } = prev;
        switch (corner) {
            case 'tl': x += dx; y += dy; w -= dx; h -= dy; break;
            case 'tr': y += dy; w += dx; h -= dy; break;
            case 'bl': x += dx; w -= dx; h += dy; break;
            case 'br': w += dx; h += dy; break;
        }
        // Clamp size within displayed image area
        w = clamp(w, MIN_W, IMAGE_W - x);
        h = clamp(h, MIN_H, IMAGE_H - y);
        // Clamp position within displayed image area
        x = clamp(x, 0, IMAGE_W - w);
        y = clamp(y, 0, IMAGE_H - h);
        const updated = { x, y, w, h };
        return updated;
    };

    const moveResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => allowDrag,
        onPanResponderGrant: (e, g) => {
            // Equivalent to onTouchStart
            onTouchStart();
        },
        onPanResponderRelease: (e, g) => {
            // Equivalent to onTouchEnd
            onTouchEnd();
        },
        onPanResponderTerminate: (e, g) => {
            // Equivalent to onTouchCancel
            onTouchCancel();
        },
        onPanResponderMove: (_, g) =>
            setRect((p) => {
                // Clamp movement within image area
                const x = clamp(p.x + g.dx, 0, IMAGE_W - p.w);
                const y = clamp(p.y + g.dy, 0, IMAGE_H - p.h);
                return { ...p, x, y };
            }),

        onPanResponderTerminationRequest: () => false,
    });


    const buildCornerResponder = (corner) =>
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                onTouchStart();
            },
            onPanResponderMove: (_, g) =>
                setRect((prev) => resize(prev, g.dx, g.dy, corner)),
            onPanResponderRelease: () => {
                onTouchEnd();
            },
            onPanResponderTerminate: () => {
                onTouchCancel();
            },
            onPanResponderTerminationRequest: () => false,
        });


    const tlPan = buildCornerResponder('tl');
    const trPan = buildCornerResponder('tr');
    const blPan = buildCornerResponder('bl');
    const brPan = buildCornerResponder('br');

    const { x, y, w, h } = rect;
    
    // Convert overlay coordinates using utility function
    const imageCoords = convertOverlayToImageCoordinates(
        { x, y, w, h },
        IMAGE_W,
        IMAGE_H,
        originalWidth,
        originalHeight
    );
    
    const roi = `${imageCoords.x},${imageCoords.y},${imageCoords.w},${imageCoords.h}`;
    
    // Debug logging
    React.useEffect(() => {
        debugImageDisplay(
            { width: containerWidth, height: containerHeight },
            { width: originalWidth, height: originalHeight },
            { x, y, w, h }
        );
    }, [x, y, w, h, containerWidth, containerHeight, originalWidth, originalHeight]);
    
    React.useEffect(() => {
        onChange({ 
            x: imageCoords.x, 
            y: imageCoords.y, 
            w: imageCoords.w, 
            h: imageCoords.h, 
            roi 
        });
    }, [imageCoords.x, imageCoords.y, imageCoords.w, imageCoords.h, roi]);

    return (
        <>
            {/* Top overlay (above focus box, includes top padding) */}
            <View
                style={[
                    styles.overlay,
                    {
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: offsetY + y,
                    },
                ]}
            />

            {/* Middle row: Left overlay, focus box, Right overlay */}
            <View
                style={{
                    flexDirection: 'row',
                    position: 'absolute',
                    top: offsetY + y,
                }}
            >
                {/* Left overlay (includes left padding) */}
                <View
                    style={[
                        styles.overlay,
                        { width: offsetX + x, height: h },
                    ]}
                />

                {/* Focus Box */}
                <View
                    style={{
                        width: w,
                        height: h,
                        borderColor: cornerColor,
                        borderWidth: 0.1,
                        position: 'relative',
                    }}
                    {...moveResponder.panHandlers}
                >
                    <Corner {...tlPan.panHandlers} style={styles.topLeft} color={cornerColor} len={cornerLength} thick={cornerThickness} />
                    <Corner {...trPan.panHandlers} style={styles.topRight} color={cornerColor} len={cornerLength} thick={cornerThickness} />
                    <Corner {...blPan.panHandlers} style={styles.bottomLeft} color={cornerColor} len={cornerLength} thick={cornerThickness} />
                    <Corner {...brPan.panHandlers} style={styles.bottomRight} color={cornerColor} len={cornerLength} thick={cornerThickness} />
                </View>

                {/* Right overlay */}
                <View
                    style={[
                        styles.overlay,
                        {
                            width: containerWidth - (offsetX + x + w),
                            height: h,
                        },
                    ]}
                />
            </View>

            {/* Bottom overlay (below focus box, includes bottom padding) */}
            <View
                style={[
                    styles.overlay,
                    {
                        position: 'absolute',
                        top: offsetY + y + h,
                        left: 0,
                        right: 0,
                        bottom: 0,
                    },
                ]}
            />
        </>
    );

};

const Corner = ({ style, color, len, thick, ...panHandlers }) => {
    const overshoot = 2;
    const offset = 1;

    const radiusStyle =
        style.top !== undefined && style.left !== undefined
            ? { borderTopLeftRadius: len + offset }
            : style.top !== undefined && style.right !== undefined
                ? { borderTopRightRadius: len + offset }
                : style.bottom !== undefined && style.left !== undefined
                    ? { borderBottomLeftRadius: len + offset }
                    : { borderBottomRightRadius: len + offset };

    return (
        <View
            {...panHandlers}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            style={[
                style,
                {
                    width: len + offset,
                    height: len + offset,
                    borderColor: color,
                    borderTopWidth: style.top !== undefined ? thick + overshoot : 0,
                    borderLeftWidth: style.left !== undefined ? thick + overshoot : 0,
                    borderRightWidth: style.right !== undefined ? thick + overshoot : 0,
                    borderBottomWidth: style.bottom !== undefined ? thick + overshoot : 0,

                    marginTop: style.top !== undefined ? -offset : 0,
                    marginLeft: style.left !== undefined ? -offset : 0,
                    marginRight: style.right !== undefined ? -offset : 0,
                    marginBottom: style.bottom !== undefined ? -offset : 0,

                    backgroundColor: 'transparent',
                    ...radiusStyle,
                },
            ]}
        />
    );
};

const styles = StyleSheet.create({
    overlay: {
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    topLeft: { position: 'absolute', top: 0, left: 0 },
    topRight: { position: 'absolute', top: 0, right: 0 },
    bottomLeft: { position: 'absolute', bottom: 0, left: 0 },
    bottomRight: { position: 'absolute', bottom: 0, right: 0 },
});

export default FocusOverlay;