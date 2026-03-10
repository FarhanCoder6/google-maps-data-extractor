import React, { useEffect, useState } from 'react';

interface ReviewsProps {
  data?: any[];
  restaurantName?: string;
}

const Reviews: React.FC<ReviewsProps> = ({ data, restaurantName }) => {
  const [reviewsdetail, setReviewsdetail] = useState<any>(data || null);
  const [loading, setLoading] = useState<boolean>(!data);

  useEffect(() => {
    if (data) {
      setReviewsdetail(data);
      setLoading(false);
    }
  }, [data]);

  useEffect(() => {
    const fetchReviews = async () => {
      if (data) return; // Prioritize props

      try {
        // Try current cache
        const result = await chrome.storage.local.get(['restaurantDetail']);

        // Verify name if provided
        if (restaurantName && result.restaurantDetail?.name !== restaurantName) {
          console.log("Reviews: Storage name mismatch, skipping cache.");
        } else {
          // Prioritize reviewsInfo (Top 10) over initial allReviews
          const reviews = result.restaurantDetail?.reviewsInfo || result.restaurantDetail?.allReviews;
          if (reviews) {
            setReviewsdetail(reviews);
            setLoading(false);
          }
        }

        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id && tab.url?.includes("google.com/maps")) {
          const response = await chrome.tabs.sendMessage(tab.id, { action: 'reviewsDetail' });
          if (response?.data) setReviewsdetail(response.data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchReviews, 2000);

    // Listen for storage changes (real-time updates)
    const storageListener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      const newValue = changes.restaurantDetail?.newValue;
      if (newValue) {
        // Verify name if provided
        if (restaurantName && newValue.name !== restaurantName) return;

        const reviews = newValue.reviewsInfo || newValue.allReviews;
        if (reviews) setReviewsdetail(reviews);
      }
    };
    chrome.storage.onChanged.addListener(storageListener);

    return () => {
      clearTimeout(timeoutId);
      chrome.storage.onChanged.removeListener(storageListener);
    };
  }, []);

  if (loading) return <div>Loading...</div>
  return (
    <div>
      <h3>Top 10 Reviews</h3>
      {reviewsdetail?.map((review: any, index: number) => (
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

          {review.services?.map((service: any, index: number) => (
            <div key={index} style={{ display: 'flex', gap: '12px', flexDirection: 'column' }}>
              <span style={{ display: 'block', fontSize: '13px', fontWeight: 'bold' }}>{service.price}</span>
              <span>{service.priceText}</span>
            </div>
          ))}



          {review.reviewImages && review.reviewImages.length > 0 && (
            <div className='reviewimgs'>
              {review.reviewImages.map((imgHtml: string, index: number) => (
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

    </div>
  )
}

export default Reviews
