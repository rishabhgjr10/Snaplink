import { useEffect, useRef } from 'react';
import QRCodeStyling from 'qr-code-styling';

export default function QRImage({ url, className, onDownload }) {
  const target = useRef(null);
  useEffect(() => {
    const image = new QRCodeStyling({
      width: 192, height: 192, margin: 16, data: url,
      dotsOptions: { color: '#09090B' }, backgroundOptions: { color: '#FAFAFA' },
    });
    const element = target.current;
    image.append(element);
    if (onDownload) onDownload.current = () => image.download({ extension: 'png', name: 'snaplink-qr' });
    return () => { element.replaceChildren(); };
  }, [url, onDownload]);

  return <div className={'qr-image ' + (className || '')} ref={target} role="img" aria-label={'QR code for ' + url} />;
}
