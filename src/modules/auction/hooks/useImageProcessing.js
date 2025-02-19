import { useState, useEffect } from 'react';

const useImageProcessing = (images) => {
  const [imageUrls, setImageUrls] = useState([]);

  useEffect(() => {
    if (!images?.length) {
      console.log('No images provided');
      return;
    }

    const processImages = async () => {
      try {
        const processedImages = images.map((image, index) => {
          const base64String = image.fileContent;
          // Debug the actual input
          // console.log(`Processing image ${index}, value:`, base64String);

          // Ensure base64String is actually a string
          if (typeof base64String !== 'string') {
            // console.error(`Invalid image data at index ${index}:`, base64String);
            return null;
          }

          // If it's already a complete data URL, return as is
          if (base64String.startsWith('data:image')) {
            return base64String;
          }

          // For raw base64 strings, add the appropriate prefix
          if (base64String.startsWith('iVBORw0KGgo')) {
            return `data:image/png;base64,${base64String}`;
          }
          if (base64String.startsWith('/9j/')) {
            return `data:image/jpeg;base64,${base64String}`;
          }

          return null;
        });

        const validImages = processedImages.filter(Boolean);
        //console.log('Valid processed images:', validImages.length);
        setImageUrls(validImages);
      } catch (error) {
        console.error('Error processing images:', error);
        setImageUrls([]);
      }
    };

    processImages();
  }, [images]);

  // useEffect(() => {
  //   console.log('Processed image URLs:', imageUrls); // Debug state updates
  // }, [imageUrls]);

  return imageUrls;
};

export default useImageProcessing;