// Off the main thread: shrink a camera frame (a VideoFrame) to the motion grid and return its
// brightness, one byte per cell. motion.js sends frames here so reading pixels never blocks the page.
let cv, cx;
onmessage = ({ data: { id, frame, crop, w, h } }) => {
  let lum = null;
  try {
    if (!cv) { cv = new OffscreenCanvas(w, h); cx = cv.getContext("2d", { willReadFrequently: true }); }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cx.drawImage(frame, crop[0], crop[1], crop[2], crop[3], 0, 0, w, h);
    const px = cx.getImageData(0, 0, w, h).data, n = w * h;
    lum = new Uint8Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) lum[i] = (px[j] * 77 + px[j + 1] * 151 + px[j + 2] * 28) >> 8;
  } catch { lum = null; }
  finally { frame.close(); }
  postMessage({ id, lum }, lum ? [lum.buffer] : []);
};
