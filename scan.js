'use strict';

importScripts('vendor/jsQR.js?v=align23');
self.onmessage = ({data: {id, image, inversionAttempts}}) => {
  const code = jsQR(image.data, image.width, image.height, {inversionAttempts});
  self.postMessage({id, code});
};
