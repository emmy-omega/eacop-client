import React from 'react';

const ImageDisplay = ({ imageUrl, imageName }) => {
  console.log(imageUrl);
  return
  <img src={imageUrl} alt={`Image ${imageName}`} style={{ width: '100%', height: 'auto' }} />;
};

export default ImageDisplay;
