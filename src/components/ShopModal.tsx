import React, { useState } from 'react';
import { X, Train, Layers, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { GameInventory } from '../types/game';
import { formatMoney } from '../utils/geometry';

export type ShopCategory = 'all' | 'rail' | 'bus' | 'services';

interface ShopModalProps {
  money: number;
  inventory: GameInventory;
  activeLinesCount: number;
  totalTrainsCount: number;
  theme: 'dark' | 'light';
  lang: 'vi' | 'en';
  initialCategory?: ShopCategory;
  onClose: () => void;
  onBuyTrain: () => void;
  onBuyBus?: () => void;
  onBuyCarriage: () => void;
  onBuyLine: () => void;
  onBuyInterchange: () => void;
  onBuyTunnel?: () => void;
  hasTransitAdContract?: boolean;
  transitAdDaysRemaining?: number;
  onBuyTransitAdContract?: () => void;
  onBuyRailGrinder?: () => void;
  railGrinderBoostUntil?: number;
  onBuyBusLineSlot?: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  money,
  inventory,
  activeLinesCount,
  totalTrainsCount,
  theme,
  lang,
  initialCategory = 'all',
  onClose,
  onBuyTrain,
  onBuyBus,
  onBuyBusLineSlot,
  onBuyCarriage,
  onBuyLine,
  onBuyTunnel,
  hasTransitAdContract,
  transitAdDaysRemaining,
  onBuyTransitAdContract,
  onBuyRailGrinder,
  railGrinderBoostUntil
}) => {
  const isDark = theme === 'dark';
  const [selectedCategory, setSelectedCategory] = useState<ShopCategory>(initialCategory);

  const trainCost = 400 + totalTrainsCount * 100;
  const busCost = 150;
  const carriageCost = 250;
  const lineCost = 3000;
  const tunnelCost = 300;
  const currentBusQuota = inventory.availableBusLines ?? 6;
  const busSlotCost = 500 + (currentBusQuota - 4) * 150;

  const isGrinderActive = !!(railGrinderBoostUntil && railGrinderBoostUntil > Date.now());

  interface ShopItemDef {
    id: string;
    category: 'rail' | 'bus' | 'services';
    titleVi: string;
    titleEn: string;
    descVi: string;
    descEn: string;
    cost: number;
    icon: React.ReactNode;
    canBuy: boolean;
    isMax?: boolean;
    isActive?: boolean;
    action: () => void;
    currentCount: string | number;
    countLabelVi: string;
    countLabelEn: string;
    tag?: string;
  }

  const items: ShopItemDef[] = [
    // 1. Bus Items
    {
      id: 'bus_vehicle',
      category: 'bus',
      titleVi: 'Xe Buýt Đô Thị Mới',
      titleEn: 'New City Bus Vehicle',
      descVi: 'Bổ sung 1 xe buýt vào kho dự phòng ($150 flat). Phân bổ vào Tuyến Thường (6 chỗ, 0.8x tốc độ) hoặc Tuyến BRT (4 chỗ, 0.9x tốc độ).',
      descEn: 'Add 1 bus to depot ($150 flat). Deploy to Regular (6 seats, 0.8x speed) or BRT lines (4 seats, 0.9x speed). Free road bridges.',
      cost: busCost,
      icon: <span className="text-2xl leading-none">🚌</span>,
      canBuy: money >= busCost && !!onBuyBus,
      action: onBuyBus || (() => {}),
      currentCount: inventory.unassignedBuses ?? 0,
      countLabelVi: 'Kho xe',
      countLabelEn: 'Depot',
      tag: 'HOT'
    },
    {
      id: 'bus_line_slot',
      category: 'bus',
      titleVi: 'Hạn Mức Tuyến Xe Buýt Mới',
      titleEn: 'New City Bus Line Slot',
      descVi: 'Mở thêm 1 slot tuyến xe buýt đô thị hoạt động song song (hạn mức tối đa 12 tuyến buýt toàn thành phố).',
      descEn: 'Unlock 1 additional city bus route slot (max 12 bus routes across the city).',
      cost: busSlotCost,
      icon: <span className="text-2xl leading-none">🚏</span>,
      isMax: currentBusQuota >= 12,
      canBuy: money >= busSlotCost && currentBusQuota < 12 && !!onBuyBusLineSlot,
      action: onBuyBusLineSlot || (() => {}),
      currentCount: `${currentBusQuota}/12`,
      countLabelVi: 'Hạn mức',
      countLabelEn: 'Quota'
    },

    // 2. Rail Items
    {
      id: 'metro_train',
      category: 'rail',
      titleVi: 'Đoàn Tàu Metro Mới',
      titleEn: 'New Metro Train',
      descVi: 'Bổ sung 1 đoàn tàu vào kho dự phòng để điều phối lên các tuyến đường sắt đông khách.',
      descEn: 'Add 1 train to your depot to deploy onto crowded rail lines.',
      cost: trainCost,
      icon: <Train className="w-5 h-5 text-purple-400" />,
      canBuy: money >= trainCost,
      action: onBuyTrain,
      currentCount: inventory.unassignedTrains,
      countLabelVi: 'Chưa bố trí',
      countLabelEn: 'Depot'
    },
    {
      id: 'train_carriage',
      category: 'rail',
      titleVi: 'Toa Chở Khách Tiêu Chuẩn',
      titleEn: 'Standard Carriage Extension',
      descVi: 'Gắn thêm toa vào đoàn tàu thường hoặc 2 tầng (+4 chỗ tàu thường, +8 chỗ tàu 2 tầng).',
      descEn: 'Attach extra carriage to trains (+4 capacity for standard, +8 for double-decker).',
      cost: carriageCost,
      icon: <Layers className="w-5 h-5 text-indigo-400" />,
      canBuy: money >= carriageCost,
      action: onBuyCarriage,
      currentCount: inventory.carriages,
      countLabelVi: 'Có sẵn',
      countLabelEn: 'Available'
    },
    {
      id: 'metro_line_slot',
      category: 'rail',
      titleVi: 'Hạn Mức Tuyến Metro Mới',
      titleEn: 'New Metro Line Slot',
      descVi: 'Mở khóa thêm 1 tuyến đường sắt mới trong thành phố (tối đa 15 tuyến metro).',
      descEn: 'Unlock 1 additional line slot across the city (max 15 lines).',
      cost: lineCost,
      icon: <Plus className="w-5 h-5 text-emerald-400" />,
      isMax: inventory.availableLines >= 15,
      canBuy: money >= lineCost && inventory.availableLines < 15,
      action: onBuyLine,
      currentCount: `${activeLinesCount}/${inventory.availableLines}`,
      countLabelVi: 'Đang dùng',
      countLabelEn: 'Active'
    },
    {
      id: 'river_tunnel',
      category: 'rail',
      titleVi: 'Hầm Vượt Sông / Cầu Ray',
      titleEn: 'River Tunnel / Bridge Token',
      descVi: 'Bắt buộc khi đặt tuyến metro vượt qua sông hoặc vùng nước đô thị.',
      descEn: 'Required for metro tracks crossing rivers and urban waterways.',
      cost: tunnelCost,
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-cyan-400 stroke-current fill-none stroke-2">
          <path d="M 3 8 C 8 13, 16 13, 21 8" />
          <path d="M 3 16 C 8 11, 16 11, 21 16" />
          <line x1="5" y1="12" x2="7" y2="12" strokeDasharray="1 1" />
          <line x1="11" y1="12" x2="13" y2="12" strokeDasharray="1 1" />
          <line x1="17" y1="12" x2="19" y2="12" strokeDasharray="1 1" />
        </svg>
      ),
      canBuy: money >= tunnelCost && !!onBuyTunnel,
      action: onBuyTunnel || (() => {}),
      currentCount: inventory.tunnelTokens,
      countLabelVi: 'Có sẵn',
      countLabelEn: 'Available'
    },

    // 3. Services & Deals
    {
      id: 'transit_ad',
      category: 'services',
      titleVi: 'Hợp Đồng Quảng Cáo Thân Tàu (1 Tuần)',
      titleEn: 'Transit Advertising Contract (1 Week)',
      descVi: 'Hợp đồng 7 ngày. Thu nhập thụ động $200/ngày cho mỗi toa tàu (sơn dải xanh da trời nhận diện trên thân tàu).',
      descEn: '7-day deal earning $200/day passive revenue for every active train car (features sky blue livery).',
      cost: 2000,
      icon: <span className="text-xl leading-none">📰</span>,
      isActive: hasTransitAdContract,
      canBuy: money >= 2000 && !hasTransitAdContract && !!onBuyTransitAdContract,
      action: onBuyTransitAdContract || (() => {}),
      currentCount: hasTransitAdContract
        ? (lang === 'vi' ? `Còn ${transitAdDaysRemaining || 7} ngày` : `${transitAdDaysRemaining || 7} days left`)
        : (lang === 'vi' ? 'Chưa kích hoạt' : 'Inactive'),
      countLabelVi: hasTransitAdContract ? 'Thời hạn' : 'Trạng thái',
      countLabelEn: hasTransitAdContract ? 'Duration' : 'Status'
    },
    {
      id: 'rail_grinder',
      category: 'services',
      titleVi: 'Xe Cứu Hộ Bảo Trì Đường Ray (24h)',
      titleEn: 'Emergency Rail Grinder Service (24h)',
      descVi: 'Tăng +25% tốc độ toàn bộ đoàn tàu trong 24h, đồng thời xóa ngay lập tức mọi sự cố ngập lụt và kẹt ray trên toàn thành phố.',
      descEn: 'Boost +25% train speeds for 24h and instantly clear all flooded and stalled rail track incidents city-wide.',
      cost: 2000,
      icon: <span className="text-xl leading-none">🛠️</span>,
      isActive: isGrinderActive,
      canBuy: money >= 2000 && !isGrinderActive && !!onBuyRailGrinder,
      action: onBuyRailGrinder || (() => {}),
      currentCount: isGrinderActive
        ? (lang === 'vi' ? 'Đang kích hoạt (+25%)' : 'Active (+25%)')
        : (lang === 'vi' ? 'Sẵn sàng điều động' : 'Ready to deploy'),
      countLabelVi: 'Trạng thái',
      countLabelEn: 'Status'
    }
  ];

  const displayedItems = selectedCategory === 'all'
    ? items
    : items.filter(it => it.category === selectedCategory);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in duration-200">
      <div className={`w-full max-w-xl max-h-[92dvh] flex flex-col rounded-2xl border shadow-2xl relative overflow-hidden ${
        isDark ? 'bg-neutral-900 border-neutral-800 text-neutral-100' : 'bg-white border-neutral-200 text-neutral-900'
      }`}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:bg-neutral-500/20 transition cursor-pointer z-10"
          title={lang === 'vi' ? 'Đóng cửa hàng' : 'Close shop'}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-800/40 shrink-0">
          <div className="flex items-center justify-between pr-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold">
                  {lang === 'vi' ? 'Cửa Hàng Thiết Bị Giao Thông' : 'Transit Equipment Depot'}
                </h2>
                <p className="text-xs opacity-60">
                  {lang === 'vi' ? 'Đầu tư tiền vé vào trang bị & phương tiện để mở rộng thành phố' : 'Reinvest passenger fares to expand transport capacity'}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[10px] font-semibold uppercase opacity-60">
                {lang === 'vi' ? 'Số dư hiện tại' : 'Balance'}
              </div>
              <div className="font-mono font-black text-lg text-emerald-400">
                {formatMoney(money)}
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="grid grid-cols-4 gap-1.5 mt-4 p-1 rounded-xl bg-neutral-950/40 border border-neutral-800">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-neutral-800 text-white shadow-xs'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
              }`}
            >
              <span>🌟</span>
              <span className="truncate">{lang === 'vi' ? 'Tất Cả' : 'All'}</span>
            </button>

            <button
              onClick={() => setSelectedCategory('bus')}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                selectedCategory === 'bus'
                  ? 'bg-amber-500 text-neutral-950 shadow-xs'
                  : 'text-amber-400/80 hover:text-amber-300 hover:bg-amber-500/10'
              }`}
            >
              <span>🚌</span>
              <span className="truncate">{lang === 'vi' ? 'Xe Buýt' : 'Bus Net'}</span>
              <span className={`text-[9px] font-mono px-1 py-0.2 rounded-full font-bold ${selectedCategory === 'bus' ? 'bg-black/20 text-neutral-950' : 'bg-amber-500/20 text-amber-300'}`}>
                {inventory.unassignedBuses ?? 0}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('rail')}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                selectedCategory === 'rail'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-400/80 hover:text-emerald-300 hover:bg-emerald-500/10'
              }`}
            >
              <span>🚇</span>
              <span className="truncate">{lang === 'vi' ? 'Đường Sắt' : 'Metro'}</span>
              <span className={`text-[9px] font-mono px-1 py-0.2 rounded-full font-bold ${selectedCategory === 'rail' ? 'bg-black/30 text-white' : 'bg-emerald-500/20 text-emerald-300'}`}>
                {inventory.unassignedTrains}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('services')}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                selectedCategory === 'services'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-sky-400/80 hover:text-sky-300 hover:bg-sky-500/10'
              }`}
            >
              <span>⚡</span>
              <span className="truncate">{lang === 'vi' ? 'Dịch Vụ' : 'Deals'}</span>
            </button>
          </div>
        </div>

        {/* Items List (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 scrollbar-thin">
          {displayedItems.map((item) => {
            let buttonLabel = formatMoney(item.cost);
            if (item.isMax) {
              buttonLabel = lang === 'vi' ? 'Đã đạt tối đa' : 'Max Reached';
            } else if (item.isActive) {
              buttonLabel = lang === 'vi' ? 'Đang hoạt động' : 'Active';
            } else if (money < item.cost) {
              buttonLabel = `${formatMoney(item.cost)} (${lang === 'vi' ? 'Thiếu tiền' : 'Need $'}`;
            } else {
              buttonLabel = `${lang === 'vi' ? 'Mua' : 'Buy'} ${formatMoney(item.cost)}`;
            }

            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 transition ${
                  isDark ? 'bg-neutral-800/50 border-neutral-700/80 hover:border-neutral-600' : 'bg-neutral-50 border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="p-2.5 rounded-xl bg-neutral-700/30 shrink-0 mt-0.5">
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold truncate">
                        {lang === 'vi' ? item.titleVi : item.titleEn}
                      </h3>
                      {item.tag && (
                        <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500 text-neutral-950">
                          {item.tag}
                        </span>
                      )}
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-neutral-700/40 opacity-75">
                        {lang === 'vi' ? item.countLabelVi : item.countLabelEn}: {item.currentCount}
                      </span>
                    </div>
                    <p className="text-xs opacity-65 mt-1 leading-relaxed">
                      {lang === 'vi' ? item.descVi : item.descEn}
                    </p>
                  </div>
                </div>

                {/* Price & Action Button */}
                <div className="w-full sm:w-auto shrink-0 flex justify-end">
                  <button
                    onClick={item.action}
                    disabled={!item.canBuy}
                    className={`w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm ${
                      item.canBuy
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer active:scale-95'
                        : item.isActive
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 cursor-default'
                        : item.isMax
                        ? 'bg-neutral-800 text-neutral-400 border border-neutral-700 cursor-not-allowed'
                        : 'bg-neutral-800/80 text-neutral-400 border border-neutral-700/60 cursor-not-allowed opacity-60'
                    }`}
                  >
                    <span>{buttonLabel}</span>
                    {item.canBuy && <ArrowRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-neutral-800/40 text-[11px] opacity-60 text-center shrink-0">
          {lang === 'vi'
            ? '💡 Mẹo: Xe buýt có giá cố định $150/xe, qua cầu miễn phí và là giải pháp thu gom khách lý tưởng cho các ga metro.'
            : '💡 Tip: Buses are flat $150 each, cross water bridges for free, and act as perfect feeders for metro rail.'}
        </div>
      </div>
    </div>
  );
};
