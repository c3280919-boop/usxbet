import React, { useState } from 'react';
import { UserProfile } from '../types';
import monkeyBannerImg from '../assets/images/monkey_road_cross_banner_1797409745066.jpg';
import { MonkeyHeadGlyph } from './ChickenLogo';

interface ChickenRoadDashboardCardProps {
  user: UserProfile;
  onPlayDemo: () => void;
  onPlayLive: () => void;
}

export const ChickenRoadDashboardCard: React.FC<ChickenRoadDashboardCardProps> = ({
  onPlayDemo,
  onPlayLive,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="rounded-2xl bg-[#141414] border border-[#262626] p-4 sm:p-5 shadow-2xl transition-all">
        {/* Official Monkey Road Cross Banner Artwork */}
        <div
          onClick={onPlayDemo}
          className="relative w-full rounded-xl overflow-hidden cursor-pointer group bg-gradient-to-br from-[#b91c1c] via-[#d9381e] to-[#f59e0b]"
          title="Click to Play Monkey Road Cross"
        >
          {!imgFailed ? (
            <img
              src={monkeyBannerImg}
              alt="Monkey Road Cross"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-auto block object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          ) : (
            <div className="aspect-video w-full flex flex-col items-center justify-center gap-2 p-6 text-center">
              <div className="w-20 h-20">
                <MonkeyHeadGlyph />
              </div>
              <span className="font-['Outfit'] font-black italic text-2xl text-white drop-shadow">
                MONKEY ROAD CROSS
              </span>
            </div>
          )}
        </div>

        {/* Title & Subtitle */}
        <div className="mt-4">
          <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Monkey Road Cross
          </h3>
          <p className="text-sm sm:text-base text-[#8e9299] mt-1 font-medium">
            Beware of the car!
          </p>
        </div>

        {/* Action Buttons: Real Play (left) | Demo ▶ (right with yellow border) */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <button
            type="button"
            onClick={onPlayLive}
            className="py-3.5 px-4 rounded-xl bg-[#262626] hover:bg-[#323232] text-white font-semibold text-sm sm:text-base flex items-center justify-center transition-all cursor-pointer active:scale-95"
          >
            <span>Real Play</span>
          </button>

          <button
            type="button"
            onClick={onPlayDemo}
            className="py-3.5 px-4 rounded-xl bg-[#171717] hover:bg-[#222222] border border-[#d4a72c] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer active:scale-95"
          >
            <span>Demo</span>
            <span className="text-[#facc15] text-xs leading-none">▶</span>
          </button>
        </div>
      </div>
    </div>
  );
};
