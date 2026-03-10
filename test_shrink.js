
const truncateString = (value, maxChars) => {
    if (value.length <= maxChars) return value;
    return `${value.slice(0, maxChars)}...`;
};

const shrinkReview = (review) => ({
    reviewName: truncateString(String(review?.reviewName || ""), 100),
    reviewLocal: truncateString(String(review?.reviewLocal || ""), 100),
    reviewText: truncateString(String(review?.reviewText || ""), 800),
    reviewimgs: truncateString(String(review?.reviewimgs || ""), 1000),
    starTotal: truncateString(String(review?.starTotal || ""), 300),
    timestar: truncateString(String(review?.timestar || ""), 50),
    doticon: truncateString(String(review?.doticon || ""), 150),
    likeicon: truncateString(String(review?.likeicon || ""), 150),
    shareicon: truncateString(String(review?.shareicon || ""), 150),
    likebutton: truncateString(String(review?.likebutton || ""), 100),
    sharebutton: truncateString(String(review?.sharebutton || ""), 100),
    services: Array.isArray(review?.services)
        ? review.services.slice(0, 3).map((service) => ({
            price: truncateString(String(service?.price || ""), 100),
            priceText: truncateString(String(service?.priceText || ""), 200),
        }))
        : [],
    reviewImages: Array.isArray(review?.reviewImages)
        ? review.reviewImages.slice(0, 3).map((img) => truncateString(String(img || ""), 1200))
        : [],
});

const shrinkPeople = (person) => ({
    peopleName: truncateString(String(person?.peopleName || ""), 100),
    peopleRating: truncateString(String(person?.peopleRating || ""), 20),
    bakeryName: truncateString(String(person?.bakeryName || ""), 100),
    peopleImg: truncateString(String(person?.peopleImg || ""), 1000),
    peopleStar: truncateString(String(person?.peopleStar || ""), 150),
    peopleReviews: truncateString(String(person?.peopleReviews || ""), 100),
});

const shrinkPass = (input, reviewLimit, imageLimit, peopleLimit) => {
    const output = { ...input };
    if (Array.isArray(output.reviewsInfo)) output.reviewsInfo = output.reviewsInfo.slice(0, reviewLimit).map(shrinkReview);
    if (Array.isArray(output.allReviews)) output.allReviews = output.allReviews.slice(0, reviewLimit).map(shrinkReview);
    if (Array.isArray(output.peopleArray)) output.peopleArray = output.peopleArray.slice(0, peopleLimit).map(shrinkPeople);

    if (typeof output.imageData === "string") output.imageData = truncateString(output.imageData, imageLimit);
    if (typeof output.imagephoto === "string") output.imagephoto = truncateString(output.imagephoto, imageLimit);
    if (typeof output.imagtag === "string") output.imagtag = truncateString(output.imagtag, 1200);
    return output;
};

const getBytes = (value) => {
    return Buffer.from(JSON.stringify(value)).length;
};

const testData = {
    name: "Huge Restaurant",
    reviewsInfo: Array(20).fill({
        reviewName: "A".repeat(200),
        reviewText: "B".repeat(2000),
        reviewImages: Array(10).fill("C".repeat(2000))
    }),
    peopleArray: Array(20).fill({
        peopleName: "D".repeat(200),
        peopleImg: "E".repeat(2000)
    }),
    imageData: "F".repeat(100000)
};

console.log("Original Size:", getBytes(testData));

let output = shrinkPass(testData, 10, 30000, 10);
let size = getBytes(output);
console.log("Initial shrink size:", size);

if (size > 800000) {
    output = shrinkPass(output, 6, 10000, 5);
    size = getBytes(output);
    console.log("Pass 1 size:", size);
}
if (size > 900000) {
    output = shrinkPass(output, 3, 5000, 2);
    size = getBytes(output);
    console.log("Pass 2 size:", size);
}

console.log("Final Size:", size);
console.log("Satisfies Firestore limit:", size < 1048576);
