import React, { useEffect, useState } from 'react';





interface MenuProps {
  data?: any;
  restaurantName?: string;
}

const Menu: React.FC<MenuProps> = ({ data, restaurantName }) => {
  const [menudetail, setMenudetail] = useState<any>(data || null);

  useEffect(() => {
    if (data) {
      setMenudetail(data);
    }
  }, [data]);

  useEffect(() => {
    // Debugging: Check karein k local storage me data hai ya nahi jab component load hota hai
    const syncData = async () => {
      if (data) return; // Prioritize props

      chrome.storage.local.get(['restaurantDetail', 'menuData'], (result) => {
        // Verify name if provided
        if (restaurantName && result.restaurantDetail?.name !== restaurantName) {
          console.log("Menu: Storage name mismatch, skipping cache.");
        } else if (result.restaurantDetail?.menu) {
          setMenudetail(result.restaurantDetail.menu);
        } else if (result.menuData) {
          // Note: menuData might be stale too if not tied to a name, 
          // but restaurantDetail is the primary source now
          setMenudetail(result.menuData);
        }
      });

      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id && tab.url?.includes("google.com/maps")) {
          const response = await chrome.tabs.sendMessage(tab.id, { action: 'menuDetail' });
          if (response?.data) {
            setMenudetail(response.data);
            chrome.storage.local.set({ menuData: response.data });
          }
        }
      } catch (error) {
        console.error(error);
      }
    };

    const timeoutId = setTimeout(syncData, 1500);

    // Storage listener for real-time updates
    const storageListener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      const newValue = changes.restaurantDetail?.newValue;
      if (newValue?.menu) {
        // Verify name if provided
        if (restaurantName && newValue.name !== restaurantName) return;

        setMenudetail(newValue.menu);
      }
    };
    chrome.storage.onChanged.addListener(storageListener);

    return () => {
      clearTimeout(timeoutId);
      chrome.storage.onChanged.removeListener(storageListener);
    };
  }, []);

  console.log("DEBUG: Current menudetail state:", menudetail);

  if (!menudetail) {
    return (
      <div
        style={{
          padding: '20px',
          textAlign: 'center',
          color: '#666',
          fontSize: '14px',
          fontWeight: 500
        }}
      >
        No menu page found
      </div>
    );
  }


  return (
    <div>

      <div style={{ fontWeight: '550', marginTop: '20px', marginBottom: '16px', marginLeft: '6px' }}>{menudetail?.menutext}</div>
      <div className='menudetailContainer' >
        <div className='menuimgs' dangerouslySetInnerHTML={{ __html: menudetail?.imageUrls }}></div>
      </div>
      <hr />

      <div style={{ margin: '12px 0', fontWeight: '500' }}>{menudetail?.highlightText}</div>

      <div className='highlightContainer'>
        {menudetail?.menuMain?.map((menu: any, index: number) => (

          <div key={index} style={{ position: 'relative' }}>
            <div className='highlight' dangerouslySetInnerHTML={{ __html: menu?.highlightImg }}></div>
            {menu?.populartex && (
              <div style={{ position: 'absolute', top: '10px', left: '8px', color: 'white', background: 'rgb(82, 72, 50)', padding: '3px 4px', borderRadius: '5px', fontSize: '12px' }}>{menu?.populartex}</div>
            )}
            {menu?.dishName && (

              <div style={{ position: 'absolute', bottom: '13px', left: '7px', marginRight: '6px', color: 'white', background: 'rgb(82, 72, 50)', padding: '3px', borderRadius: '5px', fontSize: '12px', display: 'inline-block' }}>{menu?.dishName}</div>
            )}
          </div>
        ))}
      </div>


    </div>
  )
}

export default Menu