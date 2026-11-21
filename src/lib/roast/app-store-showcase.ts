// A real App Store Roast of Cal AI (November 2026) and the first screenshots of the top 3 grossing
// Health & Fitness apps, shown on the App Store Roast page and in the course.
export const ANATOMY = [
  { label: 'Title + subtitle', you: '44 of 60 characters', peers: 'leaders use 53' },
  { label: 'Keyword in the title', you: 'Yes: “Calorie Tracker”', peers: '13 of 19 leaders do it' },
  { label: 'Ratings', you: '377K · 4.8★', peers: 'median 450K · 4.8★' },
  { label: 'Last update', you: '2 days ago', peers: 'median 2 days' },
];

const SHOT = (path: string) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/392x0w.jpg`;
export const STAGE = [
  { name: 'Cal AI', note: 'the app roasted', image: SHOT('PurpleSource221/v4/12/f9/10/12f91008-6760-b4a7-788a-c15aa265442e/1.png') },
  { name: 'MyFitnessPal', note: '#1 top grossing', image: SHOT('PurpleSource211/v4/4e/ca/6c/4eca6c37-086d-caeb-ebe3-d83f7de5bae7/MFP_iOS_US_6.5_Screen_1.jpg') },
  { name: 'LADDER', note: '#2 top grossing', image: SHOT('PurpleSource211/v4/18/84/1a/18841a05-d51e-ffbc-acbf-f077cf57215c/1st__1242_x_2688px.jpg') },
  { name: 'Flo', note: '#3 top grossing', image: SHOT('PurpleSource221/v4/88/b7/34/88b7345d-5521-5ba0-a3bf-bc96ba564333/EN_2-25_PP_9g_68-V17_1_1242x2688.jpg') },
];
