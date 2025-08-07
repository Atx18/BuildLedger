// Status Icons and Colors mapping for applications
export const getStatusIcon = (status: string) => {
  const iconMap: Record<string, string> = {
    draft: "📝",
    submitted_online_payment: "💻",
    submitted_offline_payment: "📄",
    payment_success: "💰",
    payment_failed: "❌",
    under_review: "🔍",
    verified: "✅",
    rejected_by_REC: "🚫",
    bank_approved: "🏦",
    bank_rejected: "🏦❌",
    loan_maybe: "🤔",
    alternative_offered: "🔄",
    alternative_accepted: "✔️",
    opted_out: "👋",
    preferential_check: "⭐",
    manual_unit_allocation: "🎯",
    lottery_pool: "🎲",
    lottery_selected: "🎉",
    lottery_not_selected: "😞",
    waitlisted: "⏳",
    finalization: "🏁",
    hold_temp: "⏸️",
    quit: "🚪",
    refund_processing: "💸",
    refunded: "💳",
  };
  return iconMap[status] || "📋";
};

// Status Colors mapping
export const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    draft: "bg-gray-100 text-gray-800 border-gray-200",
    submitted_online_payment: "bg-blue-100 text-blue-800 border-blue-200",
    submitted_offline_payment: "bg-purple-100 text-purple-800 border-purple-200",
    payment_success: "bg-green-100 text-green-800 border-green-200",
    payment_failed: "bg-red-100 text-red-800 border-red-200",
    under_review: "bg-yellow-100 text-yellow-800 border-yellow-200",
    verified: "bg-emerald-100 text-emerald-800 border-emerald-200",
    rejected_by_REC: "bg-red-100 text-red-800 border-red-200",
    bank_approved: "bg-green-100 text-green-800 border-green-200",
    bank_rejected: "bg-red-100 text-red-800 border-red-200",
    loan_maybe: "bg-amber-100 text-amber-800 border-amber-200",
    alternative_offered: "bg-orange-100 text-orange-800 border-orange-200",
    alternative_accepted: "bg-lime-100 text-lime-800 border-lime-200",
    opted_out: "bg-gray-100 text-gray-800 border-gray-200",
    preferential_check: "bg-indigo-100 text-indigo-800 border-indigo-200",
    manual_unit_allocation: "bg-cyan-100 text-cyan-800 border-cyan-200",
    lottery_pool: "bg-violet-100 text-violet-800 border-violet-200",
    lottery_selected: "bg-green-100 text-green-800 border-green-200",
    lottery_not_selected: "bg-red-100 text-red-800 border-red-200",
    waitlisted: "bg-yellow-100 text-yellow-800 border-yellow-200",
    finalization: "bg-emerald-100 text-emerald-800 border-emerald-200",
    hold_temp: "bg-orange-100 text-orange-800 border-orange-200",
    quit: "bg-gray-100 text-gray-800 border-gray-200",
    refund_processing: "bg-blue-100 text-blue-800 border-blue-200",
    refunded: "bg-purple-100 text-purple-800 border-purple-200",
  };
  return colorMap[status] || "bg-gray-100 text-gray-800 border-gray-200";
};