// DeliveryTracker — vertical stepper showing recycling request progress.
// Smart devices: 5 steps (includes Data Wiped).
// Dumb devices: 4 steps (Data Wiped skipped).

import { Package, Truck, Archive, ShieldCheck, Award, Clock } from 'lucide-react';
import type { RecyclingStatus, BagType } from '@/types/index';

interface Step {
  id: RecyclingStatus;
  label: string;
  description: string;
  icon: React.ElementType;
  smartOnly?: boolean;
}

const ALL_STEPS: Step[] = [
  { id: 'pending',              label: 'Pickup Requested',  description: 'Your request is confirmed. We\'ll assign a driver soon.',            icon: Package    },
  { id: 'driver_assigned',      label: 'Driver Assigned',   description: 'A driver has been assigned and will contact you.',                     icon: Truck      },
  { id: 'collected',            label: 'Collected',         description: 'Your device has been picked up and is on its way to the facility.',    icon: Archive    },
  { id: 'data_wiped',           label: 'Data Wiped',        description: 'All data has been securely erased. Certificate being prepared.',        icon: ShieldCheck, smartOnly: true },
  { id: 'certificate_issued',   label: 'Certificate Issued',description: 'Recycling complete! Your rupee credit has been applied.',              icon: Award      },
];

const STATUS_ORDER: RecyclingStatus[] = [
  'pending', 'driver_assigned', 'collected', 'data_wiped', 'certificate_issued',
];

interface DeliveryTrackerProps {
  status: RecyclingStatus;
  bagType: BagType;
  scheduledAt?: string | null;
}

export default function DeliveryTracker({ status, bagType, scheduledAt }: DeliveryTrackerProps) {
  const isSmart = bagType === 'blackout';
  const steps = ALL_STEPS.filter((s) => !s.smartOnly || isSmart);
  const currentIndex = steps.findIndex((s) => s.id === status);

  return (
    <div className="flex flex-col gap-1">
      <p className="text-[11px] text-white/40 uppercase tracking-widest font-medium mb-2">Pickup status</p>
      {steps.map((step, i) => {
        const Icon = step.icon;
        const isCompleted = i < currentIndex;
        const isCurrent = i === currentIndex;
        const isLast = i === steps.length - 1;

        return (
          <div key={step.id} className="flex gap-3">
            {/* Spine */}
            <div className="flex flex-col items-center">
              <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                isCompleted ? 'bg-eco border-eco' :
                isCurrent   ? 'bg-eco/20 border-eco animate-pulse' :
                              'bg-white/5 border-white/15'
              }`}>
                <Icon className={`w-3.5 h-3.5 ${
                  isCompleted ? 'text-white' :
                  isCurrent   ? 'text-eco-light' :
                                'text-white/20'
                }`} />
              </div>
              {!isLast && (
                <div className={`w-0.5 h-8 mt-1 rounded-full ${isCompleted ? 'bg-eco/60' : 'bg-white/10'}`} />
              )}
            </div>

            {/* Content */}
            <div className="pb-6 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className={`text-sm font-semibold ${
                  isCompleted ? 'text-white' :
                  isCurrent   ? 'text-eco-light' :
                                'text-white/30'
                }`}>
                  {step.label}
                </p>
                {isCurrent && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-eco/20 text-eco-light border border-eco/30 font-semibold uppercase tracking-wide">
                    Current
                  </span>
                )}
              </div>
              {(isCompleted || isCurrent) && (
                <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{step.description}</p>
              )}
              {isCurrent && step.id === 'pending' && scheduledAt && (
                <p className="text-[11px] text-eco/70 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Scheduled: {new Date(scheduledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
