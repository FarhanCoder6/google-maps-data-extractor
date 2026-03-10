type Restaurant = {
  name: string;
  rating: number;
  reviews: string;
  price: string;
  stars: string;
  resturentType: string;
  wheelchairHTML: string;
  address: string;
  timeHTML: string;
  sideImage: string;
  imageHTML: string;
  review: string;
};


function getRestaurantData(): Restaurant[] {
  const cards = document.querySelectorAll('div[role="article"]');
  const restaurants: Restaurant[] = [];

  cards.forEach((card, index) => {
    // if (index >= 15) return;
    const name =
      card
        .querySelector('[aria-label*="stars"]')
        ?.closest('div')
        ?.parentElement
        ?.parentElement
        ?.children[0]
        ?.querySelectorAll('div')[1]
        ?.textContent
        ?.trim() || "nownunk";

    const ratingText =
      card
        .querySelector('[role="img"] span[aria-hidden="true"]')
        ?.textContent
        ?.trim() || "0";

    const rating = parseFloat(ratingText) || 0;

    const reviews = card.querySelector('[aria-label*="stars"] span:last-child')?.textContent?.trim() || "unknown";

    const roundedRating = Math.round(rating * 2) / 2;
    const fullStars = Math.floor(roundedRating);
    const halfStar = roundedRating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    const stars =
      '<i class="fa-solid fa-star" style="color:#ffc107;"></i>'.repeat(fullStars) +
      (halfStar ? '<i class="fa-solid fa-star-half-stroke" style="color:#ffc107;"></i>' : '') +
      '<i class="fa-regular fa-star" style="color:#e0e0e0;"></i>'.repeat(emptyStars);

    const price = card.querySelector('[aria-label*="stars"]')?.parentElement?.nextElementSibling?.children[1]?.textContent?.trim() || "";

    const resturentType = card.querySelector('span[role="img"][aria-label*="stars"]')
      ?.closest('div')
      ?.parentElement?.nextElementSibling?.children[0]?.children[0]
      ?.textContent?.trim() || "unknown";

    const wheelchairElement = card.querySelector('span[role="img"][aria-label*="Wheelchair accessible"]');
    const wheelchairHTML = wheelchairElement
      ? '<i class="fa-solid fa-wheelchair" style="color:rgb(8, 70, 180) ;font-size:12px; margin-left:8px"></i>'
      : "";

    let address = "";
    const addressMain = card.querySelector('span[role="img"][aria-label*="stars"]')
      ?.closest('div')
      ?.parentElement?.nextElementSibling?.children[0];

    if (addressMain && addressMain.children.length > 1) {
      address = addressMain.lastElementChild?.textContent?.trim() || "";
    }

    const timeElement = card.querySelector('span[role="img"][aria-label*="stars"]')
      ?.closest('div')
      ?.parentElement?.parentElement?.children[3]?.children[1];

    let timeHTML = "";
    if (timeElement) {
      const timeText = timeElement.textContent?.trim() || "";
      if (timeText.includes('Open') && timeText.includes('24 hours')) {
        timeHTML = timeText.replace('Open 24 hours', '<span style="color:rgb(25, 134, 57); font-weight:400;">Open 24 hours</span>');
      } else if (timeText.startsWith('Open')) {
        timeHTML = timeText.replace(/^Open/, '<span style="color:rgb(25, 134, 57); font-weight:400;">Open</span>');
      } else if (timeText.includes('Closes soon')) {
        timeHTML = timeText.replace('Closes soon', '<span style="color:rgb(220, 130, 0); font-weight:400;">Closes soon</span>');
      } else if (timeText.startsWith('Closed')) {
        timeHTML = timeText.replace(/^Closed/, '<span style="color:rgb(220, 54, 46); font-weight:400;">Closed</span>');
      } else {
        timeHTML = timeText;
      }
    }


    const userImageElement = card.querySelector<HTMLImageElement>('img[src*="default_user.png"]');
    const imageHTML = userImageElement
      ? `<img src="${userImageElement.src}" style="width:13px;height:13px;border-radius:50%;vertical-align:middle;margin-right:5px;">`
      : "";
    const review = card.querySelector('.Ahnjwc.fontBodyMedium')?.textContent?.trim() || "";


    const imgEl = card.querySelector<HTMLImageElement>(
      'img[decoding="async"][aria-hidden="true"]'
    );

    const sideImage = imgEl?.src
      ? `<img src="${imgEl.src}" class="sideimage" style="width:63px;height:63px;" />`
      : "";


    restaurants.push({
      name,
      rating,
      reviews,
      price,
      stars,
      resturentType,
      wheelchairHTML,
      address,
      timeHTML,
      sideImage,
      imageHTML,
      review
    });
  });

  return restaurants;
};

// cardDetail start----------------------------//
function getRestaurantDatadetail() {
  const panel = document.querySelector('div[jslog*="24393"]')?.children[1];

  if (!panel) return null;

  const name = document
    .querySelector('button[aria-label*="Photo of"] img')
    ?.closest('div')
    ?.parentElement?.parentElement?.children[1]?.children[0]
    ?.querySelectorAll('div')[1]
    ?.textContent?.trim() || "Not found";

  const imageElement = document.querySelector<HTMLImageElement>('button[aria-label*="Photo of"] img');
  const imagtag = imageElement ? `<img src="${imageElement.src}">` : "";

  const ratingText = document.querySelector('[jslog*="76333"] span[aria-hidden="true"]')?.textContent?.trim() || "0";
  const rating = parseFloat(ratingText) || 0;

  const reviews = document.querySelector('[role="img"][aria-label*="reviews"]')?.textContent?.trim() || "";

  const roundedRating = Math.round(rating * 2) / 2;
  const fullStars = Math.floor(roundedRating);
  const halfStar = roundedRating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  const stars =
    '<i class="fa-solid fa-star" style="color:#ffc107;"></i>'.repeat(fullStars) +
    (halfStar ? '<i class="fa-solid fa-star-half-stroke" style="color:#ffc107;"></i>' : '') +
    '<i class="fa-regular fa-star" style="color:#e0e0e0;"></i>'.repeat(emptyStars);

  const price = document.querySelector('[jslog*="76333"] [aria-label*="stars"]')?.closest('div')?.parentElement?.lastChild?.textContent?.trim() || "";


  const resturentType = document.querySelector('button[jsaction*="category"]')?.textContent?.trim() || "unknown";

  const wheelchairElement = document.querySelector('div[jslog*="24393"]')?.parentElement?.querySelector('[aria-label*="Wheelchair"]');
  const wheelchair = wheelchairElement ?
    '<i class="fa-solid fa-wheelchair" style="color:rgb(8, 70, 180) ;font-size:12px; margin-left:8px"></i>' : "";

  const dine = document.querySelector('[aria-label*="dine-in"]')?.children[2]?.textContent?.trim() || "";
  const dineIcon = dine ? '<i class="fa-solid fa-check" style="color:green; font-size:12px;"></i>' : "";

  const Takeout = document.querySelector('[aria-label*=takeout]')?.children[2]?.textContent?.trim() || "";
  const TakeoutIcon = Takeout ? '<i class="fa-solid fa-check" style="color:green; font-size:12px;"></i>' : "";

  const delivery = document.querySelector('[aria-label*="delivery"]')?.children[2]?.textContent?.trim() || "";
  const deliveryIcon = delivery ? '<i class="fa-solid fa-check" style="color:green; font-size:12px;"></i>' : "";

  const address = document.querySelector('button[data-item-id="address"]')?.children[0]?.children[1]?.textContent?.trim() || "";
  const addressIcon = address ? '<i class="fa-solid fa-location-dot" style="color: #007B8B; font-size:14px;" ></i>' : "";


  const timeIcon = document.querySelector('span[aria-label="Hours"]');
  const timedetailIcon = timeIcon ? '<i class="fa-regular fa-clock" style="color: #007B8B; font-size:14px;"></i>' : "";
  const timeText = document.querySelector('span[aria-label="Hours"]')?.closest('div')?.children[2]?.querySelector('span')?.textContent?.trim() || "";
  const timesymbal = timeIcon ? '<i class="fa-solid fa-chevron-down" style="color: #707070 ; font-size:8px;"></i>' : "";


  const dayFirst = document.querySelector('.eK4R0e')?.children[0]?.children[0]?.children[0]?.textContent?.trim() || ''
  const timefirst = document.querySelector('.eK4R0e')?.children[0]?.children[0]?.children[1]?.textContent?.trim() || ''

  const daysecand = document.querySelector('.eK4R0e')?.children[0]?.children[1]?.children[0]?.textContent?.trim() || ''
  const timesecand = document.querySelector('.eK4R0e')?.children[0]?.children[1]?.children[1]?.textContent?.trim() || ''

  const daythird = document.querySelector('.eK4R0e')?.children[0]?.children[2]?.children[0]?.textContent?.trim() || ''
  const timethird = document.querySelector('.eK4R0e')?.children[0]?.children[2]?.children[1]?.textContent?.trim() || ''

  const dayforth = document.querySelector('.eK4R0e')?.children[0]?.children[3]?.children[0]?.textContent?.trim() || ''
  const timeforth = document.querySelector('.eK4R0e')?.children[0]?.children[3]?.children[1]?.textContent?.trim() || ''

  const dayfive = document.querySelector('.eK4R0e')?.children[0]?.children[4]?.children[0]?.textContent?.trim() || ''
  const timefive = document.querySelector('.eK4R0e')?.children[0]?.children[4]?.children[1]?.textContent?.trim() || ''

  const daysix = document.querySelector('.eK4R0e')?.children[0]?.children[5]?.children[0]?.textContent?.trim() || ''
  const timesix = document.querySelector('.eK4R0e')?.children[0]?.children[5]?.children[1]?.textContent?.trim() || ''

  const dayseven = document.querySelector('.eK4R0e')?.children[0]?.children[6]?.children[0]?.textContent?.trim() || ''
  const timeseven = document.querySelector('.eK4R0e')?.children[0]?.children[6]?.children[1]?.textContent?.trim() || ''

  const phoneNumber = document.querySelector('[data-item-id*="phone:tel"]')?.children[0]?.children[1]?.textContent?.trim() || "";
  const phoneNumberIcon = phoneNumber ? '<i class="fa-solid fa-phone" style="color: #007B8B; font-size:14px;"></i>' : "";

  const addressymbal = document.querySelector('[data-item-id="oloc"]') ?
    `<div class="address-icon">
        <div class="address-icon-top">•</div>
        <div class="address-icon-middle">•&#x200A;•&#x200A;•</div>
        <div class="address-icon-bottom">•</div>
     </div>` : "";
  const addressText = document.querySelector('[data-item-id="oloc"]')?.children[0]?.children[1]?.textContent?.trim() || "";


  const businesstext = document.querySelector('a[aria-label="Claim this business"]')?.children[0]?.children[1]?.textContent?.trim() || "";
  const businessIcon = businesstext ? '<i class="bi bi-shield-check" style="color: #005A69; font-size:14px; text-shadow: 0.5px 0.5px 0.5px rgba(0,0,0,0.3);"></i>' :
    "";

  const historyText = document.querySelector('[data-item-id="history"]')?.children[0]?.children[1]?.textContent?.trim() || "";
  const historyIcon = historyText ? '<i class="fa-solid fa-clock-rotate-left" style="color: #007B8B; font-size:14px;"></i>' : '';

  const label = document.querySelector('.JpCtJf')?.textContent?.trim() || ""
  const labelIcon = label ? '<i class="fa-regular fa-bookmark" style="color: #007B8B; font-size:15px; rotate:270deg"></i>' : '';

  const suggestionText = document.querySelector<HTMLButtonElement>('button[aria-label="Suggest an edit"]')?.innerText?.split('\n')[1] || ""
  const suggestionIcon = suggestionText ? '<i class="bi bi-pencil"></i>' : "";


  const information = document.querySelector('button[aria-label="More info"]')?.parentElement?.children[0]?.textContent?.trim() || "";
  const informationIcon = document.querySelector('button[aria-label="More info"]') ? '<i class="bi bi-question-circle"></i>' : "";

  const addwebsite = document.querySelector('div[data-section-id="443"] ')?.querySelector('.JpCtJf')?.textContent?.trim() || ''
  const addwebsiteIcon = addwebsite ? '<i class="fa-solid fa-earth-europe" style="color: #007B8B; font-size:14px;"></i>' : "";


  const photoImage = document.querySelector('div[aria-label*="Photos of"]')?.children[1]?.children[1];
  let imagephoto = '';
  if (photoImage) {
    const images = photoImage.querySelectorAll('img');
    imagephoto = Array.from(images)
      .map((img, i) => `<img src="${img.src}" alt="Carousel Image ${i + 1}" >`)
      .join('');
  }
  const photoText = document.querySelector('div[aria-label*="Photos of"]')?.previousSibling?.textContent?.trim() || ""

  const highlight = document.querySelector('.etbuEf ')?.textContent?.trim() || "";
  const target = document.querySelector('button[aria-label="See more"]')
    ?.parentElement?.parentElement?.previousElementSibling?.previousElementSibling
    ?.children[1]?.children[1];

  let imageData = '';
  if (target) {
    const images = target.querySelectorAll('img');
    imageData = Array.from(images)
      .map((img, i) => `<img src="${img.src}" alt="Image ${i + 1}">`)
      .join('');
  }
  const seemore = document.querySelector('button[aria-label="See more"]')?.textContent?.trim() || '';
  const addphoto = document.querySelector<HTMLElement>('button[aria-label="Add photos & videos"]')?.innerText?.split('\n')[1] || ""
  const addphotoIcon = addphoto ? '<i class="fa-solid fa-plus"></i>' : "";


  // Review------------------------------------------
  interface Service {
    price: string;
    priceText: string;
  }

  interface Review {
    reviewName: string;
    reviewLocal: string;
    reviewimgs: string;
    doticon: string;
    starTotal: string;
    timestar: string;
    reviewText: string;
    services: Service[];
    reviewImages: string[];
    likebutton: string;
    likeicon: string;
    sharebutton: string;
    shareicon: string;

  }

  const reviewMain = document.querySelectorAll('div[jslog*="21866"]');
  const allReviews: Review[] = [];


  reviewMain.forEach((reviewContainer, reviewIndex) => {
    if (reviewIndex >= 10) return;
    const dotButton = reviewContainer.querySelector('div.zjA77');
    if (!dotButton) return;

    const reviewName = dotButton?.parentElement?.parentElement?.innerText?.split('\n')[0] || "";
    const reviewLocal = dotButton?.parentElement?.parentElement?.innerText?.split('\n')[1] || "";

    const reviewimg = reviewContainer.querySelector('button.WEBjve')?.querySelector<HTMLImageElement>('img');
    const reviewimgs = reviewimg?.src ? `<img src="${reviewimg.src}" alt="not show">` : 'unknown';

    const doticon = dotButton ? '<i class="fa-solid fa-ellipsis-vertical"></i>' : '';

    const star = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]');
    const fullStar = star?.querySelectorAll('.elGi1d').length || 0;
    const emptyStar = 5 - fullStar;
    const starTotal =
      '<i class="fa-solid fa-star" style="color:#ffc107; margin-right: 2px;"></i>'.repeat(fullStar) +
      '<i class="fa-regular fa-star" style="color:#e0e0e0; margin-right: 2px;"></i>'.repeat(emptyStar);

    const timestar = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]')?.nextSibling?.textContent?.trim() || ""


    const reviewText = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]')?.parentElement?.nextElementSibling?.children[0]?.children[0]?.textContent?.trim() || "";

    const services = [];
    for (let i = 0; i <= 7; i++) {
      const price = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]')?.parentElement?.nextElementSibling?.children[0]?.children[1]?.children[i]?.children[0]?.textContent?.trim() || "";
      const priceText = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]')?.parentElement?.nextElementSibling?.children[0]?.children[1]?.children[i]?.children[1]?.textContent?.trim() || "";
      if (price || priceText) {
        services.push({ price, priceText })
      }
    }


    const reviewImages: string[] = [];
    const reviewpics = reviewContainer.querySelectorAll('button.Tya61d');

    reviewpics.forEach((reviewpic, index) => {

      const bgImage = getComputedStyle(reviewpic).backgroundImage;
      const match = bgImage.match(/url\(["']?(.*?)["']?\)/);
      const src = match ? match[1] : "";

      const reviewall = src
        ? `<img src="${src}" alt="Profile image">`
        : '';

      // Array me push karo
      reviewImages.push(reviewall);

    });

    const likebutton = document.querySelector<HTMLElement>('div[class="GBkF3d "]')?.innerText?.split('\n')[1] || ""
    const likeicon = likebutton ? '<i class="fa-regular fa-thumbs-up"></i>' : '';

    const sharebutton = document.querySelector<HTMLElement>('div[class="GBkF3d "]')?.innerText?.split('\n')[1] || ""
    const shareicon = sharebutton ? '<i class="bi bi-share"></i>' : '';

    allReviews.push({
      reviewName,
      reviewLocal,
      reviewimgs,
      doticon,
      starTotal,
      timestar,
      reviewText,
      services,
      reviewImages,
      likebutton,
      likeicon,
      sharebutton,
      shareicon

    })

  })
  interface PeopleArray {
    peopleImg: string;
    peopleName: string;
    peopleRating: string;
    peopleStar: string;
    peopleReviews: string;
    bakeryName: string;

  }
  const peopleSearch = document.querySelectorAll('div.Ymd7jc');
  const peopleArray: PeopleArray[] = [];

  peopleSearch.forEach((el, index) => {
    const people = el.querySelector<HTMLImageElement>('.dryRY img[role="presentation"]');
    const peopleImg = people?.src
      ? `<img src="${people.src}" alt="restaurant image" />`
      : '';
    const peopleName = (el.querySelector('.dryRY img[role="presentation"]')?.parentElement?.nextElementSibling as HTMLElement)?.innerText?.split('\n')[0]?.trim() || ""


    const peopleRating = el.querySelector('.dryRY img[role="presentation"]')?.parentElement?.nextElementSibling?.querySelectorAll('span')?.[4]?.textContent?.trim() || "";


    const peopleStar = peopleRating ? '<i class="fa-solid fa-star" style="color:#ffc107;"></i>' : '';

    const peopleReviews = el.querySelector('.dryRY img[role="presentation"]')?.parentElement?.nextElementSibling?.querySelectorAll('span')?.[5]?.textContent?.trim() || "";


    const bakeryName = (el.querySelector('.dryRY img[role="presentation"]')?.parentElement?.nextElementSibling as HTMLElement)?.innerText?.split('\n')[2] || ""

    peopleArray.push({
      peopleImg,
      peopleName,
      peopleRating,
      peopleStar,
      peopleReviews,
      bakeryName,

    });
  });








  return {
    name, reviews, imagtag, rating, stars, price, resturentType, wheelchair,
    dine,
    dineIcon,
    Takeout,
    TakeoutIcon,
    delivery,
    deliveryIcon,
    address,
    addressIcon,
    timedetailIcon,
    timeText,
    timesymbal,
    dayFirst,
    timefirst,
    daysecand,
    timesecand,
    daythird,
    timethird,
    dayforth,
    timeforth,
    dayfive,
    timefive,
    daysix,
    timesix,
    dayseven,
    timeseven,
    phoneNumber,
    phoneNumberIcon,
    addressymbal,
    addressText,
    businesstext,
    businessIcon,
    historyText,
    historyIcon,
    label,
    labelIcon,
    suggestionText,
    suggestionIcon,
    information,
    informationIcon,
    addwebsite,
    addwebsiteIcon,
    imagephoto,
    imageData,
    highlight,
    seemore,
    addphoto,
    addphotoIcon,
    photoText,
    allReviews,
    peopleArray




  };
}





// About section will be start 

function menuDetail() {
  const menutext = document.querySelector('h2.etbuEf')?.textContent?.trim() || ""

  const menuimgs = document
    .querySelector('h2.etbuEf')
    ?.parentElement
    ?.nextElementSibling
    ?.querySelectorAll<HTMLImageElement>('img') || [];

  let imageUrls = "";
  menuimgs.forEach((img) => {
    imageUrls += `<img src="${img.src}" >`;
  });

  const highlightText = document.querySelector('h2.kPvgOb')?.textContent?.trim() || "";


  const menuMain: any[] = [];

  const menuImages = Array.from(
    document.querySelectorAll<HTMLImageElement>('div.J0JPTd img')
  ).slice(0, 10);

  menuImages.forEach((img) => {
    const highlightImg = img.src ? `<img src="${img.src}">` : "";

    const container = img.closest('div.J0JPTd');
    const populartex =
      container?.querySelector('div.oNiyx')?.textContent?.trim() || "";
    const dishName =
      container?.querySelector('span.BpJVqb')?.textContent?.trim() || "";

    menuMain.push({
      highlightImg,
      populartex,
      dishName,
    });
  });


  const firstItem = menuMain[0] || {};


  return {
    menutext,
    imageUrls,
    menuMain,
    highlightText,

    highlightImg: firstItem.highlightImg,
    populartex: firstItem.populartex,
    dishName: firstItem.dishName


  };
}



function reviewsDetail() {
  const reviewMain = document.querySelectorAll('div[jslog*="21866"]');
  const allReviews: any[] = [];


  reviewMain.forEach((reviewContainer, reviewIndex) => {
    if (reviewIndex >= 10) return;
    const dotButton = reviewContainer.querySelector('div.zjA77');
    if (!dotButton) return;

    const reviewName = (dotButton?.parentElement?.parentElement as HTMLElement)?.innerText?.split('\n')[0] || "";
    const reviewLocal = (dotButton?.parentElement?.parentElement as HTMLElement)?.innerText?.split('\n')[1] || "";

    const reviewimg = reviewContainer.querySelector('button.WEBjve')?.querySelector('img') as HTMLImageElement;
    const reviewimgs = reviewimg?.src ? `<img src="${reviewimg.src}" alt="not show">` : 'unknown';

    const doticon = dotButton ? '<i class="fa-solid fa-ellipsis-vertical"></i>' : '';

    const star = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]');
    const fullStar = star?.querySelectorAll('.elGi1d').length || 0;
    const emptyStar = 5 - fullStar;
    const starTotal =
      '<i class="fa-solid fa-star" style="color:#ffc107; margin-right: 2px;"></i>'.repeat(fullStar) +
      '<i class="fa-regular fa-star" style="color:#e0e0e0; margin-right: 2px;"></i>'.repeat(emptyStar);

    const timestar = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]')?.nextSibling?.textContent?.trim() || ""


    const reviewText = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]')?.parentElement?.nextElementSibling?.children[0]?.children[0]?.textContent?.trim() || "";

    const services = [];
    for (let i = 0; i <= 7; i++) {
      const price = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]')?.parentElement?.nextElementSibling?.children[0]?.children[1]?.children[i]?.children[0]?.textContent?.trim() || "";
      const priceText = reviewContainer.querySelector('.kvMYJc[aria-label*="stars"]')?.parentElement?.nextElementSibling?.children[0]?.children[1]?.children[i]?.children[1]?.textContent?.trim() || "";
      if (price || priceText) {
        services.push({ price, priceText })
      }
    }


    const reviewImages: string[] = [];
    const reviewpics = reviewContainer.querySelectorAll('button.Tya61d');

    reviewpics.forEach((reviewpic, index) => {

      const bgImage = getComputedStyle(reviewpic).backgroundImage;
      const match = bgImage.match(/url\(["']?(.*?)["']?\)/);
      const src = match ? match[1] : "";

      const reviewall = src
        ? `<img src="${src}" alt="Profile image">`
        : '';

      // Array me push karo
      reviewImages.push(reviewall);

    });

    const likebutton = document.querySelector<HTMLElement>('div[class="GBkF3d "]')?.innerText?.split('\n')[1] || ""
    const likeicon = likebutton ? '<i class="fa-regular fa-thumbs-up"></i>' : '';

    const sharebutton = document.querySelector<HTMLElement>('div[class="GBkF3d "]')?.innerText?.split('\n')[1] || ""
    const shareicon = sharebutton ? '<i class="bi bi-share"></i>' : '';


    allReviews.push({
      reviewName,
      reviewLocal,
      reviewimgs,
      doticon,
      starTotal,
      timestar,
      reviewText,
      services,
      reviewImages,
      likebutton,
      likeicon,
      sharebutton,
      shareicon
    })
  })
  return allReviews;
}


function aboutdetail() {
  const about = document.querySelectorAll('.iP2t7d');

  const headingsArray: {
    heading: string;
    options: string[];
  }[] = [];

  about.forEach((t1) => {
    const aboutheading =
      t1.querySelector('h2')?.textContent?.trim() || '';

    const spans = t1.querySelectorAll('span[aria-label]');
    const spanTexts = Array.from(spans).map(
      span => span.textContent?.trim() || ''
    );

    headingsArray.push({
      heading: aboutheading,
      options: spanTexts
    });
  });

  return headingsArray;
}





function autoScrollFeed(retry = 0) {
  const feed = document.querySelector('div[role="feed"]');
  if (!feed) {
    if (retry < 10) {
      console.log("Feed not found, retrying...");
      setTimeout(() => autoScrollFeed(retry + 1), 1000);
    } else {
      console.log("Feed not found");
      chrome.runtime.sendMessage({ type: 'SCROLL_COMPLETE' });
    }
    return;
  }
  console.log("Feed found, starting auto scroll test");
  let lastCount = 0;
  let stable = 0;
  const interval = setInterval(() => {
    // simulate real wheel scroll
    feed.dispatchEvent(new WheelEvent("wheel", {
      deltaY: 1200,
      bubbles: true,
      cancelable: true,
    }));
    feed.scrollTop += 900;
    const count = document.querySelectorAll('[role="article"]').length;
    console.log("🍴 Restaurants loaded:", count);
    if (count === lastCount) {
      stable++;
    }
    else {
      stable = 0;
    }
    lastCount = count;
    if (stable >= 3) {
      clearInterval(interval);
      console.log("✅ Auto scroll finished");
      chrome.runtime.sendMessage({ type: 'SCROLL_COMPLETE' });
    }
  }, 4500);
}




let isClickingPaused = false;
let clickNextTimeout: any = null;
let sequentialClickIndex = 0;
let sequentialCurrentIndex = 0;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function findTabByKeywords(keywords: string[]): HTMLButtonElement | null {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('button[role="tab"]'));
  const lowered = keywords.map((k) => k.toLowerCase());
  return tabs.find((tab) => {
    const aria = (tab.getAttribute("aria-label") || "").toLowerCase();
    const text = (tab.textContent || "").trim().toLowerCase();
    return lowered.some((key) => aria.includes(key) || text.includes(key));
  }) || null;
}

function startSequentialClicking() {
  if (!isClickingPaused && clickNextTimeout) {
    return;
  }

  console.log("Starting/resuming sequential clicking");
  isClickingPaused = false;
  injectScrapingOverlay();
  const cards = document.querySelectorAll<HTMLDivElement>('div[role="article"]');

  if (cards.length === 0) {
    console.log("No cards found to click.");
    return;
  }
  if (sequentialCurrentIndex >= cards.length) {
    sequentialCurrentIndex = 0;
  }

  function clickNext() {
    if (isClickingPaused) {
      injectScrapingOverlay();
      return;
    }
    if (sequentialCurrentIndex >= cards.length) {
      sequentialCurrentIndex = 0;
      sequentialClickIndex = 0;
      clickNextTimeout = null;
      injectScrapingOverlay();
      console.log("All cards processed");
      return;
    }

    const card = cards[sequentialCurrentIndex];
    sequentialClickIndex = sequentialCurrentIndex + 1;
    injectScrapingOverlay();

    // Scroll card into view
    card.scrollIntoView({ behavior: "smooth", block: "center" });

    // Try to find the anchor tag
    const anchor = card.querySelector<HTMLAnchorElement>('a[href*="maps"]');

    if (anchor) {
      anchor.click();
    } else {
      card.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      card.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      card.click();
    }

    // Robust Overview Scrape
    setTimeout(() => {
      const overviewData = getRestaurantDatadetail();
      if (overviewData && overviewData.name !== "Not found") {
        chrome.runtime.sendMessage({ action: "AGGREGATE_DATA", data: overviewData });
      } else {
        setTimeout(() => {
          const retryData = getRestaurantDatadetail();
          if (retryData) chrome.runtime.sendMessage({ action: "AGGREGATE_DATA", data: retryData });
        }, 2000);
      }
    }, 5000);

    chrome.runtime.sendMessage({ action: "DELAYED_CLICK_MENU" });
    chrome.runtime.sendMessage({ action: "DELAYED_CLICK_REVIEWS" });
    chrome.runtime.sendMessage({ action: "DELAYED_CLICK_ABOUT" });

    // Move to next card after delay
    clickNextTimeout = setTimeout(() => {
      clickNextTimeout = null;
      chrome.runtime.sendMessage({ action: "COMMIT_DATA" }, (response) => {
        console.log("Data committed for current listing:", response);
        if (isClickingPaused) {
          return;
        }
        sequentialCurrentIndex++;
        clickNext();
      });
    }, 45000);
  }

  clickNext();
}






chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "getResturent") {

    const data = getRestaurantData();
    chrome.storage.local.set({ allRestaurants: data });
    sendResponse({ success: true, data });
    return true;
  }

  if (msg.action === "openRestaurant") {
    const cards = document.querySelectorAll<HTMLDivElement>('div[role="article"]');
    const card = cards[msg.index];
    const anchr = card?.querySelector<HTMLAnchorElement>('a[href*="maps"]');
    if (anchr) anchr.click();
    sendResponse({ success: true });
    return true;
  }



  if (msg.action === "viewDetail") {
    const payload = msg.payload as Restaurant;
    const cards = Array.from(document.querySelectorAll<HTMLDivElement>('div[role="article"]'));
    const found = cards.find(c => (c.textContent || "").includes(payload.name));
    if (found) {
      const a = found.querySelector<HTMLAnchorElement>('a[href*="maps"]');
      chrome.runtime.sendMessage({ action: "OPEN_RESTAURANT", index: cards.indexOf(found) });
      if (a) {
        a.click();
      } else {
        found.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        found.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        (found as HTMLElement).click();
      }

      const menuBtn = document.querySelector<HTMLButtonElement>('button[role="tab"][aria-label="Menu"]');
      if (menuBtn) {
        menuBtn.click();
      }

      sendResponse({ ok: true });
    } else {
      sendResponse({ ok: false });
    }
    return true;
  }


  if (msg.action === "getRestaurantDetail") {
    const panelData = getRestaurantDatadetail();
    // if (panelData) chrome.storage.local.set({ restaurantDetail: panelData }); // Removed to prevent wiping aggregated data (menu, reviews, etc.)
    sendResponse({ success: true, data: panelData });
    return true;
  }

  if (msg.action === "menuSection") {
    const menu = document.querySelector<HTMLButtonElement>('button[role="tab"][aria-label="Menu"]');
    if (menu) {
      menu.click();
    }

    sendResponse({ success: true });
    return true;
  }

  if (msg.action === "CLICK_MENU") {
    const menuBtn = document.querySelector<HTMLButtonElement>('button[role="tab"][aria-label*="Menu"]');
    if (menuBtn) {
      menuBtn.click();
      // Scrape menu detail after click wait
      setTimeout(() => {
        const menuData = menuDetail();
        chrome.runtime.sendMessage({ action: "AGGREGATE_DATA", data: { menu: menuData } });
      }, 2000)
    } else {
      const allTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('button[role="tab"]'));
      const foundTab = allTabs.find(tab => tab.textContent?.trim() === "Menu");
      if (foundTab) {
        foundTab.click();
        setTimeout(() => {
          const menuData = menuDetail();
          chrome.runtime.sendMessage({ action: "AGGREGATE_DATA", data: { menu: menuData } });
        }, 2000);
      }
    }
    // Trigger Reviews after Menu

    sendResponse({ success: true });
    return true;
  }

  if (msg.action === "menuDetail") {
    const menuData = menuDetail();
    sendResponse({ success: true, data: menuData });
    return true;
  }



  if (msg.action === "ReviewsSection") {
    (async () => {
      const reviewsTab =
        document.querySelector<HTMLButtonElement>('button[role="tab"][aria-label*="Reviews"]') ||
        findTabByKeywords(["review", "reviews", "rating", "ratings", "sami", "समी"]);

      if (!reviewsTab) {
        sendResponse({ success: false, reason: "Reviews tab not found" });
        return;
      }

      reviewsTab.click();

      let reviewData: any[] = [];
      for (let attempt = 0; attempt < 5; attempt++) {
        await wait(2200);
        reviewData = reviewsDetail();
        if (Array.isArray(reviewData) && reviewData.length > 0) break;
      }

      chrome.storage.local.set({ reviewsData: reviewData });
      chrome.runtime.sendMessage({ action: "AGGREGATE_DATA", data: { reviewsInfo: reviewData } });
      sendResponse({ success: true, count: reviewData.length });
    })();
    return true;
  }

  if (msg.action === "reviewsDetail") {
    const reviewsection = reviewsDetail();
    sendResponse({ success: true, data: reviewsection });
    return true;
  }

  if (msg.action === "AboutSection") {
    const About = document.querySelector<HTMLButtonElement>('button[aria-label^="About"]');
    if (About) {
      About.click();
      setTimeout(() => {
        const aboutData = aboutdetail();
        chrome.runtime.sendMessage({ action: "AGGREGATE_DATA", data: { about: aboutData } });
      }, 2000);
    }
    sendResponse({ success: true });
    return true;
  }

  if (msg.action === 'aboutDetail') {
    const aboutData = aboutdetail();
    sendResponse({ success: true, data: aboutData });
    return true;
  }
  if (msg.action === "START_SCROLL") {
    autoScrollFeed();
  }
  if (msg.action === "SHOW_PAGE_DATA") {
    const data = getRestaurantData();
    sendResponse({ success: true, data });
    return true;
  }

  if (msg.action === "START_CLICKING") {
    startSequentialClicking();
    sendResponse({ success: true });
    return true;
  }

  if (msg.action === "STOP_CLICKING") {
    isClickingPaused = true;
    if (clickNextTimeout) {
      clearTimeout(clickNextTimeout);
      clickNextTimeout = null;
    }
    injectScrapingOverlay();

    sendResponse({ success: true });
    return true;
  }

  return true;
});


function startAutoSave() {
  const feed = document.querySelector('div[role="feed"]');
  if (feed) {
    const observer = new MutationObserver(() => {
      if (chrome.runtime?.id) {
        const data = getRestaurantData();
        if (data.length > 0) {
          chrome.storage.local.set({ allRestaurants: data });
        }
      } else {
        // Extension context invalidated, stop observing
        observer.disconnect();
      }
    });
    observer.observe(feed, { childList: true, subtree: true });
  } else {
    setTimeout(startAutoSave, 1000);
  }
}

startAutoSave();





function injectScrapingOverlay() {
  const cards = document.querySelectorAll<HTMLDivElement>('div[role="feed"] div[role="article"]');
  cards.forEach((card, index) => {
    const overlays = card.querySelectorAll<HTMLDivElement>(':scope > .scraping-overlay');
    if (overlays.length > 1) {
      overlays.forEach((el, i) => {
        if (i > 0) el.remove();
      });
    }
    let overlay = card.querySelector<HTMLDivElement>(':scope > .scraping-overlay');

    if (!overlay) {
      // Ensure the card is positioned relatively for absolute children
      if (getComputedStyle(card).position === 'static') {
        card.style.position = 'relative';
      }
      overlay = document.createElement('div');
      overlay.className = 'scraping-overlay';
      card.appendChild(overlay);
    }

    const isActive = !isClickingPaused && sequentialClickIndex > 0 && index === (sequentialClickIndex - 1);

    overlay.textContent = isActive ? 'Scraping: Enabled' : 'Scraping: Disabled';
    overlay.style.cssText = `
      position: absolute;
      bottom: -6px;
      left: 50%;
      transform: translateX(-50%);
      background: ${isActive ? 'rgba(0, 123, 139, 0.9)' : 'rgba(90, 90, 90, 0.8)'};
      color: white;
      padding: 12px 10px;
      font-size: 14px;
      font-weight: 500;
      margin:auto;
      text-align: center;
      width: 70%;
      z-index: 999;
      pointer-events: none;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      border: 1px solid rgba(255,255,255,0.3);
      white-space: nowrap;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 4px;
      transition: background 0.3s ease;
    `;
  });
}

// Initial injection and periodic check for new cards
injectScrapingOverlay();
setInterval(injectScrapingOverlay, 2000);

