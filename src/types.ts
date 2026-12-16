/**
 * CHICKEN ROAD — Official Chicken Road 2.0 Type Definitions
 */

export type BullSide = 'red' | 'black';

export type RoundStatus = 'BETTING' | 'CLASHING' | 'PAYOUT';

export type AccountMode = 'live' | 'demo';

export interface GameRound {
  id: string;
  roundNumber: number;
  status: RoundStatus;
  timeRemaining: number;
  winner?: BullSide;
  redMultiplier: number;
  blackMultiplier: number;
  redTotalBets: number;
  blackTotalBets: number;
}

export interface UserBet {
  id: string;
  roundId: string;
  side: BullSide;
  amount: number;
  potentialPayout: number;
  timestamp: number;
  status: 'PENDING' | 'WON' | 'LOST';
  payoutAmount?: number;
  isDemo?: boolean;
}

export interface CryptoOption {
  id: 'usdt_trc20' | 'btc' | 'binance_bep20' | 'ltc';
  name: string;
  symbol: string;
  network: string;
  address: string;
  recommended?: boolean;
  minDeposit: number;
  confirmations: string;
  iconColor: string;
}

export interface TransactionRecord {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAW' | 'BONUS_CLAIM' | 'BET_PAYOUT';
  amount: number;
  bonusAmount?: number;
  currency: string;
  address?: string;
  status: 'COMPLETED' | 'PROCESSING' | 'PENDING' | 'NOT_APPROVED' | 'FAILED';
  timestamp: number;
  txHash: string;
}

export interface UserProfile {
  email: string;
  isLoggedIn: boolean;
  balance: number; // Real balance
  bonusBalance: number; // Promotional bonus
  demoBalance: number; // Practice demo balance (default $10,000.00)
  accountMode: AccountMode; // 'live' | 'demo'
  totalDeposited: number;
  totalWithdrawn: number;
  totalBetsCount: number;
  totalBetsWon: number;
  nickname?: string;
  firstName?: string;
  lastName?: string;
  dob?: string;
  country?: string;
  avatarUrl?: string;
  liveRoundCount?: number;
}

export interface LiveWinnerFeedItem {
  id: string;
  username: string;
  side: BullSide;
  betAmount: number;
  payout: number;
  timeAgo: string;
}
