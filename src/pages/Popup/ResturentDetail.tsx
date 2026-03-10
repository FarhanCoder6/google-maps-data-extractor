import React, { useEffect, useState, useRef } from 'react';
import Menu from './Menu';
import Reviews from './Reviews';
import About from './About';

type Restaurant = {
  name: string;
  reviews: string
  imagtag: string;
  rating: string;
  stars: string;
  price: string;
  resturentType: string;
  wheelchair: string;
  dine: string;
  dineIcon: string;
  Takeout: string;
  TakeoutIcon: string;
  delivery: string;
  deliveryIcon: string;
  address: string;
  addressIcon: string;
  timedetailIcon: string;
  timeText: string;
  timesymbal: string;
  dayFirst: string;
  timefirst: string,
  daysecand: string;
  timesecand: string,
  daythird: string;
  timethird: string,
  dayforth: string;
  timeforth: string,
  dayfive: string;
  timefive: string,
  daysix: string;
  timesix: string,
  dayseven: string;
  timeseven: string,
  phoneNumber: string;
  phoneNumberIcon: string;
  addressymbal: string;
  addressText: string;
  businessIcon: string;
  businesstext: string;
  historyText: string;
  historyIcon: string;
  label: string;
  labelIcon: string;
  suggestionIcon: string;
  suggestionText: string;
  information: string;
  informationIcon: string;
  addwebsiteIcon: string;
  addwebsite: string;
  imagephoto: string;
  imageData: string;
  highlight: string;
  seemore: string;
  addphoto: string;
  addphotoIcon: string;
  photoText: string;
  allReviews?: allReviews[];
  reviewsInfo?: allReviews[];
  peopleArray?: PeopleArray[];
  menu?: any;
  about?: any;
};

interface PeopleArray {
  peopleImg: string;
  peopleName: string;
  peopleRating: string;
  peopleStar: string;
  peopleReviews: string;
  bakeryName: string;
}


interface Service {
  price: string;
  priceText: string;
}

type allReviews = {
  reviewName: string;
  reviewLocal: string;
  reviewimgs: string;
  doticon: string;
  starTotal: string;
  timestar: string
  reviewText: string;
  services: Service[];
  reviewImages?: string[];
  likebutton: string;
  likeicon: string;
  shareicon: string;
  sharebutton: string;
};



interface RestaurantDetailProps {
  data?: Restaurant | null;
  autoSave?: boolean;
}

const RestaurantDetail: React.FC<RestaurantDetailProps> = ({ data, autoSave }) => {
  const [restaurantdetail, setRestaurantdetail] = useState<Restaurant | null>(data || null);
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState<string>('');
  const [show, setShow] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const hasAutoSaved = useRef(false);
  const restaurantDetailRef = useRef(restaurantdetail);

  useEffect(() => {
    chrome.storage.local.get(['restaurantDetail', 'allDetail'], (result) => {
      // 1. Check if the current cached detail matches our restaurant
      if (result.restaurantDetail && data && result.restaurantDetail.name === data.name) {
        setRestaurantdetail((prev) => ({ ...prev, ...result.restaurantDetail }));
        setLoading(false);
        return;
      }

      // 2. Fallback: Search in historical allDetail array
      if (data && result.allDetail && Array.isArray(result.allDetail)) {
        const historyMatch = result.allDetail.find((item: any) => item.name === data.name);
        if (historyMatch) {
          console.log("Found historical detail in allDetail for:", data.name);
          setRestaurantdetail((prev) => ({ ...prev, ...historyMatch }));
          setLoading(false);
        }
      }
    });
  }, [data]);

  // menu button click 
  const handleMenuClick = async () => {
    setActiveTab('menu');
    const tabs = await chrome.tabs.query({ url: "*://*.google.com/maps*" });
    const tab = tabs.length > 0 ? tabs[0] : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
    if (tab?.id && tab.url && tab.url.includes("google.com/maps")) {
      await chrome.tabs.sendMessage(tab.id, { action: 'menuSection' });
    }
  };

  // auto menu click
  useEffect(() => {

    const listener = (message: any, sender: any, sendResponse: any) => {
      if (message.action === "MENU_ALL_Data") {
        setActiveTab('menu');
        sendResponse(true);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);



  // reviews click
  const handleReviewsClick = async () => {
    setActiveTab('reviews');
    const tabs = await chrome.tabs.query({ url: "*://*.google.com/maps*" });
    const tab = tabs.length > 0 ? tabs[0] : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
    if (tab?.id && tab.url && tab.url.includes("google.com/maps")) {
      await chrome.tabs.sendMessage(tab.id, { action: 'ReviewsSection' });
    }
  };

  // auto reviews click
  useEffect(() => {
    const listener = (message: any, sender: any, sendResponse: any) => {
      if (message.action === "ALL_REVIEWS_Data") {
        setActiveTab('reviews');
        sendResponse(true);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  // Sync with storage changes
  useEffect(() => {
    const storageListener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.restaurantDetail?.newValue) {
        const newValue = changes.restaurantDetail.newValue;
        setRestaurantdetail(prev => {
          if (!prev || prev.name === newValue.name) {
            return { ...prev, ...newValue };
          }
          return newValue;
        });
      }
    };
    chrome.storage.onChanged.addListener(storageListener);
    return () => chrome.storage.onChanged.removeListener(storageListener);
  }, []);


  // About page
  const handleAboutClick = async () => {
    setActiveTab('about');
    const tabs = await chrome.tabs.query({ url: "*://*.google.com/maps*" });
    const tab = tabs.length > 0 ? tabs[0] : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
    if (tab?.id && tab.url && tab.url.includes("google.com/maps")) {
      await chrome.tabs.sendMessage(tab.id, { action: 'AboutSection' });
    }
  };

  // About auto click code
  useEffect(() => {
    chrome.runtime.sendMessage({ action: "AboutSection", data: "About" });
    const listener = (message: any, sender: any, sendResponse: any) => {
      if (message.action === "ABOUT_Data") {
        setActiveTab('about');
        sendResponse(true);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  const handleSaveToFirebase = async (dataToSave = restaurantdetail) => {
    if (!dataToSave) return;
    setSaving(true);
    setSaveStatus("Saving...");
    try {
      // Use the background script to save to ensure it works reliably
      const response = await chrome.runtime.sendMessage({
        action: "COMMIT_DATA",
        data: dataToSave
      });

      if (response && response.success) {
        setSaveStatus("Saved successfully!");
      } else {
        setSaveStatus("Error: " + (response?.reason || response?.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Save error:", err);
      setSaveStatus("Save failed.");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  // Keep ref updated for auto-save
  useEffect(() => {
    restaurantDetailRef.current = restaurantdetail;
  }, [restaurantdetail]);

  // Auto-save logic
  useEffect(() => {
    if (autoSave && !hasAutoSaved.current) {
      const timer = setTimeout(() => {
        if (restaurantDetailRef.current) {
          console.log("Auto-saving restaurant data...", restaurantDetailRef.current);
          handleSaveToFirebase(restaurantDetailRef.current);
          hasAutoSaved.current = true;
        }
      }, 20000); // Save after 20 seconds (CardDetail waits 25s)
      return () => clearTimeout(timer);
    }
  }, [autoSave]);


  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const fetchRestaurantDetail = async () => {
      try {
        const tabs = await chrome.tabs.query({ url: "*://*.google.com/maps*" });
        const tab = tabs.length > 0 ? tabs[0] : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
        if (!tab?.id) {
          // setError('No active tab found');
          setLoading(false);
          return;
        }

        if (tab.url && tab.url.includes("google.com/maps")) {
          const response = await chrome.tabs.sendMessage(tab.id, { action: 'getRestaurantDetail' });
          const payload =
            response && typeof response === 'object' && (response as any).data !== undefined
              ? (response as any).data
              : response;

          if (payload) {
            const freshData = Array.isArray(payload) ? payload[0] : payload;
            if (freshData) {
              setRestaurantdetail(prev => {
                if (!prev || prev.name === freshData.name) {
                  return { ...prev, ...freshData };
                }
                return freshData;
              });
            }
            setLoading(false);
            setError('');
          }
        } else {
          setLoading(false);
        }
      } catch (error) {
        // Ignore errors during polling
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchRestaurantDetail();
      intervalId = setInterval(fetchRestaurantDetail, 1000);
    }, 4000);

    // Cleanup function to clear timeout if component unmounts
    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  if (loading) return <div style={{ padding: '10px' }}>Loading restaurant details...</div>;
  if (error) return <div style={{ padding: '10px', color: 'red' }}>Error: {error}</div>;

  // If we only have basic data (missing detail-specific fields like addressIcon) 
  // and we are not loading, it means the detail scrape failed or hasn't happened.
  const isPartialData = !restaurantdetail?.addressIcon && !restaurantdetail?.dineIcon;

  if (!restaurantdetail || isPartialData) {
    return (
      <div style={{
        padding: '12px 10px',
        textAlign: 'center',
        color: '#5f6368',
        backgroundColor: '#f8f9fa',
        border: '1px solid #dadce0',
        borderRadius: '8px',
        margin: '15px',
        fontSize: '14px',
        fontWeight: 500,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
      }}>

        No restaurant detail available
      </div>
    );
  }

  return (
    <div >
      {activeTab === 'overview' && (
        <>

          <div className="imagemain" dangerouslySetInnerHTML={{ __html: restaurantdetail.imagtag || "" }}></div>
          <div style={{ marginTop: '15px', fontWeight: '500', marginBottom: '10px', fontSize: '16px' }}>{restaurantdetail.name}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            <span>{restaurantdetail.rating}</span>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.stars || "" }}></span>
            <span>{restaurantdetail.reviews}</span>
            <span>{restaurantdetail.price}</span>
          </div>
          <div style={{ display: 'flex', marginBottom: '20px', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex' }}>
              <span>{restaurantdetail.resturentType}</span>
              <span dangerouslySetInnerHTML={{ __html: restaurantdetail.wheelchair || "" }}></span>
            </div>

          </div>
          {saveStatus && (
            <div style={{
              fontSize: '11px',
              color: saveStatus.includes('Error') ? 'red' : 'green',
              marginBottom: '10px',
              textAlign: 'right'
            }}>
              {saveStatus}
            </div>
          )}
        </>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '10px', cursor: 'pointer' }}>
        <span style={{ fontWeight: activeTab === 'overview' ? 'bold' : 'normal', color: activeTab === 'overview' ? 'rgb(59, 139, 149)' : '#333' }} onClick={() => setActiveTab('overview')}>Overview</span>
        <span style={{ fontWeight: activeTab === 'menu' ? 'bold' : 'normal', color: activeTab === 'menu' ? 'rgb(59, 139, 149)' : '#333' }} onClick={handleMenuClick}>Menu</span>
        <span style={{ fontWeight: activeTab === 'reviews' ? 'bold' : 'normal', color: activeTab === 'reviews' ? 'rgb(59, 139, 149)' : '#333' }} onClick={handleReviewsClick}>Reviews</span>
        <span style={{ fontWeight: activeTab === 'about' ? 'bold' : 'normal', color: activeTab === 'about' ? 'rgb(59, 139, 149)' : '#333' }} onClick={handleAboutClick}>About</span>
      </div>
      <hr />
      {activeTab === 'menu' && <Menu data={restaurantdetail.menu} restaurantName={restaurantdetail.name} />}
      {activeTab === 'reviews' && <Reviews data={restaurantdetail.reviewsInfo || restaurantdetail.allReviews} restaurantName={restaurantdetail.name} />}
      {activeTab === 'about' && <About data={restaurantdetail.about} restaurantName={restaurantdetail.name} />}

      {activeTab === 'overview' && (
        <>
          <div style={{ marginTop: '20px', marginBottom: '16px', display: 'flex', gap: '15px', fontSize: '12px' }}>
            <div style={{ display: 'flex', gap: '4px' }}>
              <span dangerouslySetInnerHTML={{ __html: restaurantdetail.dineIcon }}></span>
              <span>{restaurantdetail.dine}</span>
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              <span dangerouslySetInnerHTML={{ __html: restaurantdetail.TakeoutIcon }}></span>
              <span>{restaurantdetail.Takeout}</span>
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              <span dangerouslySetInnerHTML={{ __html: restaurantdetail.deliveryIcon }}></span>
              <span>{restaurantdetail.delivery}</span>
            </div>

          </div>
          <hr />

          <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.addressIcon }}></span>
            <span>{restaurantdetail.address}</span>
          </div>

          <div onClick={() => setShow(!show)} style={{ display: 'flex', gap: '18px', marginTop: '17px', cursor: 'pointer' }}>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.timedetailIcon }}></span>
            <span>{restaurantdetail.timeText}</span>
            <span style={{ transform: show ? 'rotate(180deg)' : 'rotate(0deg)' }} dangerouslySetInnerHTML={{ __html: restaurantdetail.timesymbal }}></span>

          </div>
          {
            show && (


              <div style={{ display: 'flex', gap: '15px', flexDirection: 'column', marginLeft: '35px', fontSize: '12px', }}>

                <div style={{ display: 'flex', marginTop: '10px', fontWeight: '550' }}>
                  <span style={{ minWidth: '70px' }}>{restaurantdetail.dayFirst}</span>
                  <span>{restaurantdetail.timefirst}</span>
                </div>
                <div style={{ display: 'flex' }}>
                  <span style={{ minWidth: '70px' }}>{restaurantdetail.daysecand}</span>
                  <span>{restaurantdetail.timesecand}</span>
                </div>
                <div style={{ display: 'flex' }}>
                  <span style={{ minWidth: '70px' }}>{restaurantdetail.daythird}</span>
                  <span>{restaurantdetail.timethird}</span>
                </div>
                <div style={{ display: 'flex' }}>
                  <span style={{ minWidth: '70px' }}>{restaurantdetail.dayforth}</span>
                  <span>{restaurantdetail.timeforth}</span>
                </div>
                <div style={{ display: 'flex' }}>
                  <span style={{ minWidth: '70px' }}>{restaurantdetail.dayfive}</span>
                  <span>{restaurantdetail.timefive}</span>
                </div>
                <div style={{ display: 'flex' }}>
                  <span style={{ minWidth: '70px' }}>{restaurantdetail.daysix}</span>
                  <span>{restaurantdetail.timesix}</span>
                </div>
                <div style={{ display: 'flex' }}>
                  <span style={{ minWidth: '70px' }}>{restaurantdetail.dayseven}</span>
                  <span>{restaurantdetail.timeseven}</span>
                </div>

              </div>
            )
          }

          <div style={{ display: 'flex', gap: '20px', marginTop: '18px', marginBottom: '18px' }}>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.phoneNumberIcon }}></span>
            <span>{restaurantdetail.phoneNumber}</span>

          </div>

          <div style={{ display: 'flex', gap: '20px', marginBottom: '10px' }} >
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.addressymbal }}></span>
            <span>{restaurantdetail.addressText}</span>
          </div>

          <div style={{ display: 'flex', gap: '20px', marginBottom: '18px', marginLeft: '1px' }} >
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.businessIcon }}></span>
            <span>{restaurantdetail.businesstext}</span>
          </div>

          <div style={{ display: 'flex', gap: '20px', marginBottom: '18px' }}>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.historyIcon }}></span>
            <span>{restaurantdetail.historyText}</span>

          </div>

          <div style={{ display: 'flex', gap: '20px', marginBottom: '18px', marginLeft: '3px' }}>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.labelIcon }}></span>
            <span style={{ marginLeft: '2px' }}>{restaurantdetail.label}</span>

          </div>


          <div className='suggestion' style={{ display: 'flex', gap: '4px', justifyContent: 'center', marginBottom: '12px' }}>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.suggestionIcon }}></span>
            <span>{restaurantdetail.suggestionText}</span>


          </div>
          <hr />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '13px', padding: '0 3px' }}>
            <span>{restaurantdetail.information}</span>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.informationIcon }}></span>
          </div>

          <div style={{ display: 'flex', gap: '20px', marginTop: '15px', marginBottom: '15px', marginLeft: '4px' }}>
            <span dangerouslySetInnerHTML={{ __html: restaurantdetail.addwebsiteIcon }}></span>
            <span>{restaurantdetail.addwebsite}</span>

          </div>


          <hr />
          <div style={{ marginBottom: '15px' }}>
            <p style={{ marginLeft: '4px', padding: '6px 0' }}>{restaurantdetail.highlight}</p>
            <div className='imagedata' >
              <span style={{ display: 'flex', gap: '5px' }} dangerouslySetInnerHTML={{ __html: restaurantdetail.imageData }}></span>
            </div>
            <span className='seemore'>{restaurantdetail.seemore}</span>
          </div>
          <hr />


          <div>
            <div style={{ margin: '10px 0 10px 4px' }}>{restaurantdetail.photoText}</div>
            <div className='imagephoto'>
              <span style={{ display: 'flex', gap: '5px' }} dangerouslySetInnerHTML={{ __html: restaurantdetail.imagephoto }}></span>
            </div>
          </div>

          <div style={{ margin: '12px 0' }}>
            <div className='addphoto-container' >

              <span dangerouslySetInnerHTML={{ __html: restaurantdetail.addphotoIcon }}></span>
              <span>{restaurantdetail.addphoto}</span>
            </div>
          </div>
          <hr style={{ marginBottom: '25px' }} />



          <div>
            {restaurantdetail.allReviews?.map((review, index) => (
              <div key={index}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '11px', marginTop: '10px' }}>
                  <div>
                    <span className='reviewimg' dangerouslySetInnerHTML={{ __html: review.reviewimgs }}></span>
                  </div>

                  <div>
                    <span style={{ display: 'block', fontSize: '13px' }}>{review.reviewName}</span>
                    <span style={{ fontSize: '12px' }}>{review.reviewLocal}</span>
                  </div>

                  <div style={{ fontSize: '12px', color: ' rgb(95, 99, 104)', marginTop: '12px', marginLeft: 'auto' }} dangerouslySetInnerHTML={{ __html: review.doticon }}></div>

                </div>

                <div style={{ display: 'flex', gap: '3px', marginTop: '10px', marginLeft: '3px' }}>
                  <span style={{ fontSize: '11px', marginTop: '2px' }} dangerouslySetInnerHTML={{ __html: review.starTotal }}></span>
                  <span>{review.timestar}</span>
                </div>


                <div style={{ marginBottom: '14px' }}>{review.reviewText}</div>

                {review.services.map((service, index) => (
                  <div key={index} style={{ display: 'flex', gap: '12px', flexDirection: 'column' }}>
                    <span style={{ display: 'block', fontSize: '13px', fontWeight: 'bold' }}>{service.price}</span>
                    <span>{service.priceText}</span>
                  </div>
                ))}



                {review.reviewImages && review.reviewImages.length > 0 && (
                  <div className='reviewimgs'>
                    {review.reviewImages.map((imgHtml, index) => (
                      <div className='reviewshow' key={index} dangerouslySetInnerHTML={{ __html: imgHtml }} ></div>
                    ))}
                  </div>
                )}




                <div style={{ display: 'flex', gap: '23px', fontSize: '13px', marginTop: '18px', marginBottom: '21px' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span dangerouslySetInnerHTML={{ __html: review.likeicon }}></span>
                    <span>{review.likebutton}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>

                    <span dangerouslySetInnerHTML={{ __html: review.shareicon }}></span>
                    <span>{review.sharebutton}</span>
                  </div>
                </div>

                <hr />

              </div>
            ))}


            <div className='peoplecontainer'>
              {restaurantdetail.peopleArray?.map((people, index) => (
                <div key={index} className='peopleMain'>
                  <div className='peopleimg' dangerouslySetInnerHTML={{ __html: people.peopleImg }}></div>
                  <div style={{ marginLeft: '8px', marginTop: '4px', fontSize: '12px' }}>
                    <div className='peoplename'>{people.peopleName}</div>
                    <div className='peoplereviews' style={{ display: 'flex', gap: '3px' }}>
                      <span>{people.peopleRating}</span>
                      <span dangerouslySetInnerHTML={{ __html: people.peopleStar }}></span>
                      <span>{people.peopleReviews}</span>
                    </div>

                    <span className='peoplereviews'>{people.bakeryName}</span>
                  </div>
                </div>
              ))}
            </div>




          </div>
        </>
      )}
    </div>
  );
};

export default RestaurantDetail;
