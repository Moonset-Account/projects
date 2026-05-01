'use client';

import Image from 'next/image';
import { Check, Crown, Star, PawPrint } from 'lucide-react';
import type { Package } from '@/lib/types';

interface PackageCardProps {
  pkg: Package;
  isSelected: boolean;
  onSelect: (pkg: Package) => void;
}

const badgeMap = {
  BASIC: { label: '基础', color: 'bg-memorial-200 text-memorial-700', icon: PawPrint },
  STANDARD: { label: '推荐', color: 'bg-blue-100 text-blue-700', icon: Star },
  PREMIUM: { label: '尊享', color: 'bg-amber-100 text-amber-700', icon: Crown },
};

export function PackageCard({ pkg, isSelected, onSelect }: PackageCardProps) {
  const badge = badgeMap[pkg.type];
  const BadgeIcon = badge.icon;

  return (
    <div
      onClick={() => onSelect(pkg)}
      className={`memorial-card p-0 overflow-hidden cursor-pointer transition-all duration-300 group
        ${isSelected ? 'ring-2 ring-memorial-500 shadow-lg' : 'hover:shadow-lg'}
      `}
    >
      <div className="relative h-48 bg-memorial-100">
        {pkg.imageUrl ? (
          <Image
            src={pkg.imageUrl}
            alt={pkg.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <PawPrint className="w-16 h-16 text-memorial-300" />
          </div>
        )}
        
        <div className="absolute top-3 left-3">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${badge.color}`}>
            <BadgeIcon className="w-3.5 h-3.5" />
            {badge.label}
          </span>
        </div>

        {isSelected && (
          <div className="absolute top-3 right-3 w-8 h-8 bg-memorial-600 rounded-full flex items-center justify-center">
            <Check className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-memorial-900">{pkg.name}</h3>
          <span className="text-2xl font-bold text-memorial-600">
            ¥{pkg.price}
          </span>
        </div>
        
        <p className="text-sm text-memorial-500 mb-4">{pkg.description}</p>

        <div className="space-y-2">
          {pkg.features.slice(0, 4).map((feature, index) => (
            <div key={index} className="flex items-start gap-2 text-sm text-memorial-600">
              <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
              <span>{feature}</span>
            </div>
          ))}
          {pkg.features.length > 4 && (
            <p className="text-xs text-memorial-400 pl-6">
              还有 {pkg.features.length - 4} 项更多服务...
            </p>
          )}
        </div>
      </div>

      <div className={`px-5 py-3 border-t transition-colors duration-300
        ${isSelected ? 'bg-memorial-50 border-memorial-200' : 'bg-memorial-50/50 border-memorial-100'}
      `}>
        <div className="text-center">
          <span className={`text-sm font-medium
            ${isSelected ? 'text-memorial-700' : 'text-memorial-500'}
          `}>
            {isSelected ? '✓ 已选择此套餐' : '点击选择此套餐'}
          </span>
        </div>
      </div>
    </div>
  );
}
