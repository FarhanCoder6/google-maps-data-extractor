import React, { useEffect, useState } from 'react';

interface AboutProps {
  data?: any;
  restaurantName?: string;
}

const About: React.FC<AboutProps> = ({ data, restaurantName }) => {
  const [aboutdetail, setAboutdetail] = useState<any>(data || null);

  useEffect(() => {
    if (data) {
      setAboutdetail(data);
    }
  }, [data]);

  useEffect(() => {
    const syncAbout = async () => {
      if (data) return; // Prioritize props

      try {
        // First check storage
        const result = await chrome.storage.local.get(['restaurantDetail']);

        // Verify name if provided
        if (restaurantName && result.restaurantDetail?.name !== restaurantName) {
          console.log("About: Storage name mismatch, skipping cache.");
        } else if (result.restaurantDetail?.about) {
          setAboutdetail(result.restaurantDetail.about);
        }

        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true
        });

        if (tab?.id && tab.url?.includes("google.com/maps")) {
          const response = await chrome.tabs.sendMessage(tab.id, {
            action: 'aboutDetail'
          });
          if (response?.data) {
            setAboutdetail(response.data);
          }
        }
      } catch (error) {
        console.error(error);
      }
    };

    const timeoutId = setTimeout(syncAbout, 1200);

    // Storage listener for real-time updates
    const storageListener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      const newValue = changes.restaurantDetail?.newValue;
      if (newValue?.about) {
        // Verify name if provided
        if (restaurantName && newValue.name !== restaurantName) return;

        setAboutdetail(newValue.about);
      }
    };
    chrome.storage.onChanged.addListener(storageListener);

    return () => {
      clearTimeout(timeoutId);
      chrome.storage.onChanged.removeListener(storageListener);
    };
  }, []);

  return (
    <div>
      {aboutdetail?.map((about: any, index: number) => (
        <div key={index} style={{ marginBottom: '20px', marginTop: '25px' }}>
          <div style={{ fontWeight: '550', fontSize: '12px', marginBottom: '12px' }}>{about.heading}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '5px' }}>
            {about.options?.map((option: string, i: number) => (
              <span key={i} style={{ fontSize: '12px', color: '#333', display: 'inline-flex', gap: '4px' }}><i className="fa-solid fa-check" style={{ color: '#666666', fontSize: '11px', marginTop: '2px' }} ></i>{option}</span>
            ))}

          </div>
          <hr style={{ marginTop: '25px' }} />
        </div>
      ))}
    </div>
  )
}

export default About