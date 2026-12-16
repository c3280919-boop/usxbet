import React, { useState, useEffect, useMemo } from 'react';
import {
  getRealisticOnlineCount,
  stepRealisticOnlineCount,
} from '../utils/onlinePlayersEngine';

interface LiveWinItem {
  user: string;
  mult: string;
  win: string;
  flag: string;
}

const PAKISTANI_PLAYERS = [
  'Ali_Raza_PK', 'Usman_786', 'Hamza_Khan', 'Bilal_Malik', 'Zain_Abbas',
  'Fahad_Chaudhry', 'Saad_Qureshi', 'Kamran_Butt', 'Tariq_Mehmood', 'Danish_Sheikh',
  'Shahzaib_Ali', 'Waqas_Ahmed', 'Arslan_Jutt', 'Mubashir_Hussain', 'Rizwan_Shah',
  'Noman_Gondal', 'Salman_Mirza', 'Junaid_Akram', 'awais_pk99', 'Adnan_Siddiqui',
  'Faisal_Rehman', 'Babar_Lhr', 'Shoaib_Khi', 'Haris_Rauf_PK', 'kashif_isl',
  'Zeeshan_Mughal', 'Yasir_Arafat', 'Imran_Niazi7', 'Taimoor_Khan', 'Sohail_Anwar',
  'Umer_Farooq', 'Adeel_Hashmi', 'Hassan_Nisar', 'Talha_Yunus', 'Sikandar_Bakht',
  'Asif_Zardari_PK', 'Nabeel_gujranwala', 'Qasim_Multan', 'Farhan_Saeed', 'Atif_Peshawar',
  'Moiz_Abbasi', 'Zubair_Sialkot', 'Huzaifa_Rana', 'abdul_hadi786', 'Subhan_Fsd',
  'Shayan_Lodhi', 'Ammar_Cheema', 'sufyan_bhatti', 'Daniyal_Gill', 'Rehan_Warraich',
  'Mustafa_Khar', 'Ahsan_Bajwa', 'waleed_khokhar', 'Ibrahim_Swat', 'Sarmad_bukhari',
];

const INDIAN_PLAYERS = [
  'Veerama_IN', 'Aarav_Sharma', 'Rohit_Verma', 'Vikram_Singh', 'Arjun_Patel',
  'Karan_Malhotra', 'Rahul_Nair', 'Siddharth_Joshi', 'Aditya_Rao', 'Pranav_Kulkarni',
  'Rishabh_Gupta', 'Manish_Tiwari', 'Deepak_Chahar', 'Gaurav_Yadav', 'Ankit_Mishra',
  'Nikhil_Agarwal', 'Varun_Dhawan_IN', 'Harsh_Vardhan', 'Rajesh_Koothrappali', 'Suresh_Raina_07',
  'Yash_Raj_Mumbai', 'Ayush_Saxena', 'Kartik_Aryan9', 'Shubham_Gill', 'Mayank_Agarwal',
  'Pankaj_Tripathi', 'Naveen_Reddy', 'Sachin_chauhan', 'chirag_shetty', 'Dev_Chatterjee',
  'Abhishek_banerjee', 'Tarun_Bajaj', 'tushar_deshpande', 'Mohit_Rathee', 'Sandeep_sharma',
  'Pratik_Gandhi', 'Rajat_Patidar', 'Dhruv_Jurel', 'nitish_rana', 'Venkatesh_Iyer',
  'ashwin_ravi', 'surya_yadav', 'Hardik_Pandya_IN', 'Tilak_Varma', 'Rinku_Singh55',
  'kuldeep_delhi', 'Mukesh_Kumar', 'Avesh_Khan_IN', 'Arshdeep_Punjab', 'Sanju_Kerala',
];

const US_AND_INTL_PLAYERS = [
  { name: 'Alex_Crypto', flag: '🇺🇸' },
  { name: 'Jason_Miller_NY', flag: '🇺🇸' },
  { name: 'Brandon_Texas', flag: '🇺🇸' },
  { name: 'Tyler_Durden_US', flag: '🇺🇸' },
  { name: 'Kevin_Hart_LA', flag: '🇺🇸' },
  { name: 'Chris_Evans_BOS', flag: '🇺🇸' },
  { name: 'Matthew_Miami', flag: '🇺🇸' },
  { name: 'Ryan_Reynolds_CA', flag: '🇨🇦' },
  { name: 'Justin_Vegas', flag: '🇺🇸' },
  { name: 'Austin_Powers_UK', flag: '🇬🇧' },
  { name: 'Connor_McDavid', flag: '🇨🇦' },
  { name: 'logan_paul_us', flag: '🇺🇸' },
  { name: 'Hunter_Biden_DC', flag: '🇺🇸' },
  { name: 'Zachary_Chicago', flag: '🇺🇸' },
  { name: 'Caleb_Dallas', flag: '🇺🇸' },
  { name: 'Nathan_Drake_US', flag: '🇺🇸' },
  { name: 'Dylan_Seattle', flag: '🇺🇸' },
  { name: 'Luke_Sky_FL', flag: '🇺🇸' },
  { name: 'Mason_Mount_UK', flag: '🇬🇧' },
  { name: 'Ethan_Hunt_USA', flag: '🇺🇸' },
  { name: 'Noah_Denver', flag: '🇺🇸' },
  { name: 'Liam_Gallagher', flag: '🇬🇧' },
  { name: 'Lucas_M_Berlin', flag: '🇩🇪' },
  { name: 'Oliver_Twist_LDN', flag: '🇬🇧' },
  { name: 'Elijah_Wood_US', flag: '🇺🇸' },
  { name: 'William_Wall_UK', flag: '🇬🇧' },
  { name: 'James_Bond_007', flag: '🇬🇧' },
  { name: 'Benjamin_Frank', flag: '🇺🇸' },
  { name: 'Sebastian_Vettel', flag: '🇩🇪' },
  { name: 'Jack_Sparrow_US', flag: '🇺🇸' },
  { name: 'Owen_Wilson_TX', flag: '🇺🇸' },
  { name: 'Gabriel_Jesus_BR', flag: '🇧🇷' },
  { name: 'Carter_Atlanta', flag: '🇺🇸' },
  { name: 'Jayden_Phoenix', flag: '🇺🇸' },
  { name: 'John_Wick_NYC', flag: '🇺🇸' },
  { name: 'Luke_Combs_TN', flag: '🇺🇸' },
  { name: 'Anthony_Davis_LA', flag: '🇺🇸' },
  { name: 'Isaac_Newton_UK', flag: '🇬🇧' },
  { name: 'Grayson_Ohio', flag: '🇺🇸' },
  { name: 'Rashid_AlMaktoum', flag: '🇦🇪' },
  { name: 'Tariq_Dubai_VIP', flag: '🇦🇪' },
  { name: 'Zayed_AbuDhabi', flag: '🇦🇪' },
  { name: 'Faisal_Riyadh', flag: '🇸🇦' },
  { name: 'Khalid_Jeddah', flag: '🇸🇦' },
  { name: 'Marcus_Sydney', flag: '🇦🇺' },
];

const WIN_TIERS = [
  { mult: '1.83x', win: '$50.00' },
  { mult: '2.31x', win: '$100.00' },
  { mult: '2.95x', win: '$150.00' },
  { mult: '3.82x', win: '$200.00' },
  { mult: '5.02x', win: '$250.00' },
  { mult: '6.66x', win: '$300.00' },
  { mult: '9.04x', win: '$500.00' },
  { mult: '12.52x', win: '$750.00' },
  { mult: '17.74x', win: '$1,000.00' },
  { mult: '25.50x', win: '$1,500.00' },
  { mult: '38.71x', win: '$2,000.00' },
];

export const MarketTickerTape: React.FC = () => {
  const [onlineUsers, setOnlineUsers] = useState<number>(() => getRealisticOnlineCount());

  useEffect(() => {
    const t = setInterval(() => {
      setOnlineUsers((prev) => stepRealisticOnlineCount(prev, 3000));
    }, 3000);
    return () => clearInterval(t);
  }, []);

  // Build 150 interleaved Pakistani, Indian, and US/International winners
  const allLiveWins: LiveWinItem[] = useMemo(() => {
    const list: LiveWinItem[] = [];
    const maxLen = Math.max(
      PAKISTANI_PLAYERS.length,
      INDIAN_PLAYERS.length,
      US_AND_INTL_PLAYERS.length
    );

    let counter = 0;
    for (let i = 0; i < maxLen; i++) {
      if (i < PAKISTANI_PLAYERS.length) {
        const tier = WIN_TIERS[counter % WIN_TIERS.length];
        list.push({
          user: PAKISTANI_PLAYERS[i],
          mult: tier.mult,
          win: tier.win,
          flag: '🇵🇰',
        });
        counter++;
      }
      if (i < INDIAN_PLAYERS.length) {
        const tier = WIN_TIERS[(counter + 3) % WIN_TIERS.length];
        list.push({
          user: INDIAN_PLAYERS[i],
          mult: tier.mult,
          win: tier.win,
          flag: '🇮🇳',
        });
        counter++;
      }
      if (i < US_AND_INTL_PLAYERS.length) {
        const tier = WIN_TIERS[(counter + 6) % WIN_TIERS.length];
        list.push({
          user: US_AND_INTL_PLAYERS[i].name,
          mult: tier.mult,
          win: tier.win,
          flag: US_AND_INTL_PLAYERS[i].flag,
        });
        counter++;
      }
    }
    return list;
  }, []);

  return (
    <div className="w-full bg-[#11141f] border-b border-[#252a3a] py-1.5 px-3 overflow-hidden relative z-30 flex items-center justify-between gap-4">
      <style>{`
        @keyframes chickenTickerScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-chicken-ticker {
          display: flex;
          width: max-content;
          animation: chickenTickerScroll 260s linear infinite;
        }
        .animate-chicken-ticker:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Left Fixed Badge: Online Count & Live Wins Label */}
      <div className="flex items-center gap-3 shrink-0 bg-[#11141f] pr-3 z-10 border-r border-[#252a3a]">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
          <span className="w-2 h-2 rounded-full bg-[#00b853] shadow-[0_0_8px_#00b853] animate-pulse" />
          <span className="text-slate-300">Online:</span>
          <span className="text-emerald-400 font-mono">{onlineUsers.toLocaleString()}</span>
        </div>
        <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 hidden sm:inline">
          Live Wins:
        </span>
      </div>

      {/* Scrolling Live Wins Stream (150+ Unique Pakistani, Indian, and US Players) */}
      <div className="flex-1 overflow-hidden relative">
        <div className="animate-chicken-ticker items-center gap-6 whitespace-nowrap">
          {[...allLiveWins, ...allLiveWins].map((item, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200"
            >
              <span>{item.flag}</span>
              <span className="text-slate-300">{item.user}</span>
              <span className="px-1.5 py-0.2 rounded bg-[#252a3a] text-amber-400 font-mono text-[10px]">
                {item.mult}
              </span>
              <span className="text-[#00b853] font-mono font-extrabold">+{item.win}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
