export interface CustomerReview {
  id: number;
  name: string;
  country: string;
  earned: number;
  date: string;
  rating: number;
  comment: string;
}

const REVIEWERS = [
  { name: 'Ali Raza', country: 'Pakistan' },
  { name: 'Usman Tariq', country: 'Pakistan' },
  { name: 'Bilal Ahmed', country: 'Pakistan' },
  { name: 'Hamza Khan', country: 'Pakistan' },
  { name: 'Shahzaib Malik', country: 'Pakistan' },
  { name: 'James Carter', country: 'United Kingdom' },
  { name: 'Fahad Hussain', country: 'Pakistan' },
  { name: 'Rahul Sharma', country: 'India' },
  { name: 'Kamran Sheikh', country: 'Pakistan' },
  { name: 'Oliver Smith', country: 'United States' },
  { name: 'Hassan Javed', country: 'Pakistan' },
  { name: 'Zeeshan Ali', country: 'Pakistan' },
  { name: 'Vikram Patel', country: 'India' },
  { name: 'Saad Qureshi', country: 'Pakistan' },
  { name: 'Lucas Meyer', country: 'Germany' },
  { name: 'Daniyal Butt', country: 'Pakistan' },
  { name: 'Arslan Chaudhry', country: 'Pakistan' },
  { name: 'Noah Williams', country: 'Canada' },
  { name: 'Haris Siddiqui', country: 'Pakistan' },
  { name: 'Rohan Verma', country: 'India' },
  { name: 'Muneeb Ur Rehman', country: 'Pakistan' },
  { name: 'Talha Zubair', country: 'Pakistan' },
  { name: 'Ethan Davis', country: 'Australia' },
  { name: 'Waqas Akram', country: 'Pakistan' },
  { name: 'Salman Haider', country: 'Pakistan' },
];

const EARNED_AMOUNTS = [100, 200, 300, 400, 500, 600, 800, 900, 1000];

const COMMENTS = [
  'Monkey Road Cross is hands down the best multiplier betting platform I have used. I practiced in the $10,000 demo account first and then cashed out smoothly via USDT TRC-20.',
  'Fastest withdrawals I have ever seen! Jumped 4 lanes on Hard mode, hit 2.31x and 2.95x multipliers, and received my USDT payout within minutes.',
  'The interface is super clean on mobile. Watching the roadblock drop above the monkey and cashing out right on time is so exciting and transparent.',
  'Started with a $20 deposit and built my balance steadily on Medium and Hard difficulty. Zero fees on withdrawal and 24/7 support is very helpful.',
  'I love that you can test strategies on the Demo account without any risk. Once I understood the lane multipliers, real betting became very rewarding.',
  'Very reliable Monkey Road Cross platform. The multipliers are provably fair and every single cash out reflects in the live balance immediately.',
  'Best experience so far! Easy and Hard modes give great control over risk, and USDT TRC-20 deposits and payouts work flawlessly.',
  'Recommended to all my friends. Simple 4-step betting process, smooth animations, and honest payouts every single day.',
];

export const ALL_CHICKEN_ROAD_REVIEWS: CustomerReview[] = Array.from({ length: 204 }, (_, idx) => {
  const reviewer = REVIEWERS[idx % REVIEWERS.length];
  const earned = EARNED_AMOUNTS[(idx * 3) % EARNED_AMOUNTS.length];
  const comment = COMMENTS[idx % COMMENTS.length];

  // Generate dates from Jan 2024 to Oct 2026
  const year = idx < 70 ? 2026 : idx < 145 ? 2025 : 2024;
  const month = String(((idx * 5) % 10) + 1).padStart(2, '0');
  const day = String(((idx * 7) % 27) + 1).padStart(2, '0');
  const hour = String(9 + (idx % 13)).padStart(2, '0');
  const min = String(10 + ((idx * 11) % 49)).padStart(2, '0');

  return {
    id: idx + 1,
    name: idx >= REVIEWERS.length ? `${reviewer.name}` : reviewer.name,
    country: reviewer.country,
    earned,
    date: `${year}-${month}-${day} ${hour}:${min}`,
    rating: 5,
    comment,
  };
});
