import React, { forwardRef, useImperativeHandle, useRef } from "react";
import useImageStatus from "./useImageStatus";
import ImageStatus from "./ImageStatus";

// No wrapper: preserve existing image selectors, dimensions, transforms and refs.
const LoadingImage = forwardRef(function LoadingImage({ src, alt = "", className = "", onLoad, onError, ...props }, forwardedRef) {
  const ref = useRef(null);
  useImperativeHandle(forwardedRef, () => ref.current);
  const image = useImageStatus(src, ref, props.loading === "lazy");
  return <>
    <img {...props} alt={alt} ref={ref} src={src} className={`${className} brand-managed-image`} data-image-state={image.status}
      onLoad={(event) => { image.onLoad(); onLoad?.(event); }} onError={(event) => { image.onError(); onError?.(event); }} />
    <ImageStatus status={image.status} />
  </>;
});
export default LoadingImage;
