
function downloadBase64(b64, fname, mime = 'application/octet-stream') {
    try {
      const byteCharacters = atob(
        b64.startsWith('data:') ? b64.split(';base64,').pop() : b64
      );
      const sliceSize = 1024;
      const byteArrays = [];
  
      for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
        const slice = byteCharacters.slice(offset, offset + sliceSize);
        const byteNumbers = Array.from(slice).map(ch => ch.charCodeAt(0));
        byteArrays.push(new Uint8Array(byteNumbers));
      }
  
      const blob = new Blob(byteArrays, { type: mime });
      const url = URL.createObjectURL(blob);
  
      const a = document.createElement('a');
      a.href = url;
      a.download = fname || 'download';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error('downloadBase64() failed:', err);
      alert('Download failed – file may be corrupted or too large.');
    }
  }
  export default downloadBase64;
  