export const practiceModeLabels = {guided:'ฝึกทีละข้อ',exam:'จำลองสอบ',debug:'ฝึกแก้บั๊ก'};

export function latestPracticalResult(history,mode,suite='original') {
  return history.find(item=>item.mode===mode && item.suite===suite && item.group==='all') || null;
}
