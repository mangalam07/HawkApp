import { Dimensions } from "react-native";
 
     const { width, height } = Dimensions.get("window");
     const [shortDimension, longDimension] = width < height ? [width, height] : [height, width];
 
     // Base dimensions (standard mobile screen for reference)
     const guidelineBaseWidth = 393;
     const guidelineBaseHeight = 852;
 
    // Scale sizes proportionally, adjusted for pixel density
    const scale = size => (shortDimension / guidelineBaseWidth) * size;
    const verticalScale = size => (longDimension / guidelineBaseHeight) * size;
    const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;
 
   // Use `moderateScale` for text to prevent aggressive scaling
     export const rWidth = size => scale(size);
     export const rHeight = size => verticalScale(size);
     export const rFont = size => moderateScale(size, 0.4);